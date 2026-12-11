# Read USGS 3DEP lidar points (public domain) for a box in game-local coordinates, from the public
# Entwine Point Tile copy on AWS (s3-us-west-2.amazonaws.com/usgs-lidar-public, project MA_CentralEastern_1_2021,
# which covers all of Salem). No account or key needed. Needs: pip install laspy lazrs pyproj numpy.
#
# Usage:  python3 -I tools/lidar_ept.py <work dir> <source_id> [...]
#   prints, per footprint: ground (our terrain is the game's ground; here the median class-2 return within 25 m),
#   ridge = 98th percentile of class-6 (building) returns inside the footprint, a rough eave (15th percentile),
#   and the return count. Downloaded tiles are cached in <work dir>; never put them in the repo.
# As a module:  points_local(x0, y0, x1, y1, work) -> array of [east, north, z, classification, return_number]
#   in game-local metres (EPSG:26986 minus the game origin). z is the dataset's orthometric height in metres.
#
# Caveat found in review (2026-12-11): footprints and lidar are not perfectly co-registered (building returns
# regularly reach past street-facing edges), so register each footprint to its class-6 returns before any test
# that looks just outside an edge (party walls). Heights from returns inside the footprint are not affected much.
import io, json, os, sys, glob, math, urllib.request
import numpy as np, laspy
from pyproj import Transformer

BASE = "https://s3-us-west-2.amazonaws.com/usgs-lidar-public/MA_CentralEastern_1_2021/"
E0, N0 = 249573.847, 918947.977
_to3857 = Transformer.from_crs(26986, 3857, always_xy=True)
_to26986 = Transformer.from_crs(3857, 26986, always_xy=True)

def _get(path, work):
    f = os.path.join(work, path.replace("/", "_"))
    if not os.path.exists(f):
        for k in range(4):
            try:
                data = urllib.request.urlopen(urllib.request.Request(BASE + path, headers={"User-Agent": "salem-game-tools"}), timeout=60).read(); break
            except Exception:
                if k == 3: raise
        open(f, "wb").write(data)
    return open(f, "rb").read()

def points_local(x0, y0, x1, y1, work):
    os.makedirs(work, exist_ok=True)
    (a0, b0), (a1, b1) = _to3857.transform(x0 + E0, y0 + N0), _to3857.transform(x1 + E0, y1 + N0)
    qx0, qx1, qy0, qy1 = min(a0, a1), max(a0, a1), min(b0, b1), max(b0, b1)
    root = json.loads(_get("ept.json", work))["bounds"]
    H = json.loads(_get("ept-hierarchy/0-0-0-0.json", work)); out = []
    def visit(d, x, y, z, b):
        key = f"{d}-{x}-{y}-{z}"
        if key not in H or b[3] < qx0 or b[0] > qx1 or b[4] < qy0 or b[1] > qy1: return
        if H[key] == -1: H.update(json.loads(_get(f"ept-hierarchy/{key}.json", work)))
        if H.get(key, 0) > 0:
            las = laspy.read(io.BytesIO(_get(f"ept-data/{key}.laz", work)))
            X, Y = np.asarray(las.x), np.asarray(las.y); m = (X >= qx0) & (X <= qx1) & (Y >= qy0) & (Y <= qy1)
            if m.any(): out.append(np.c_[X[m], Y[m], np.asarray(las.z)[m], np.asarray(las.classification)[m], np.asarray(las.return_number)[m]])
        mx, my, mz = (b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2
        for i in range(8):
            cb = [mx if i & 1 else b[0], my if i & 2 else b[1], mz if i & 4 else b[2],
                  b[3] if i & 1 else mx, b[4] if i & 2 else my, b[5] if i & 4 else mz]
            visit(d + 1, 2 * x + (i & 1), 2 * y + ((i >> 1) & 1), 2 * z + ((i >> 2) & 1), cb)
    visit(0, 0, 0, 0, root)
    if not out: return np.zeros((0, 5))
    P = np.concatenate(out); e, n = _to26986.transform(P[:, 0], P[:, 1])
    P[:, 0], P[:, 1] = e - E0, n - N0
    return P

def _inside(px, py, ring):
    c = np.zeros(len(px), bool); k = len(ring)
    for i in range(k):
        (x1, y1), (x2, y2) = ring[i], ring[(i + 1) % k]
        m = (y1 > py) != (y2 > py)
        c ^= m & (px < (x2 - x1) * (py - y1) / np.where(y2 - y1 == 0, 1e-9, y2 - y1) + x1)
    return c

if __name__ == "__main__":
    work, ids = sys.argv[1], set(sys.argv[2:])
    cells = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist", "data", "salem", "cells")
    for f in glob.glob(os.path.join(cells, "CELL_*.json")):
        for ft in json.load(open(f))["features"]:
            if ft.get("kind") != "building" or str(ft["source_id"]) not in ids: continue
            ring = ft["geometry"]["coordinates"][0][:-1]; xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
            P = points_local(min(xs) - 25, min(ys) - 25, max(xs) + 25, max(ys) + 25, work)
            cx, cy = sum(xs) / len(xs), sum(ys) / len(ys); g = P[P[:, 3] == 2]
            ground = float(np.median(g[np.hypot(g[:, 0] - cx, g[:, 1] - cy) < 25, 2]))
            roof = P[(P[:, 3] == 6) & _inside(P[:, 0], P[:, 1], ring)]
            if len(roof) < 20: print(ft["source_id"], "too few building returns", len(roof)); continue
            print(ft["source_id"], f"ground {ground:.2f} m  ridge {np.percentile(roof[:, 2], 98) - ground:.1f} m  "
                  f"eave~ {np.percentile(roof[:, 2], 15) - ground:.1f} m  returns {len(roof)}")
