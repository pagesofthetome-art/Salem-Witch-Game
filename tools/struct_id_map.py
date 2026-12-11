#!/usr/bin/env python3
"""Map MassGIS STRUCT_ID building keys (as used by outside model packages) to this
repo's footprint source IDs (`FRONTAGES[sourceId]`, `BUILDERS[sourceId]`).

Input: a GeoJSON of building polygons in WGS84 lon/lat whose features carry
`properties.struct_id` (e.g. a package's `salem_all_buildings.geojson`).
Each polygon's area centroid is projected to EPSG:26986, shifted to the game
origin, and matched to the city footprint that contains it; if none contains
it, the nearest footprint centroid within 6 m is used and flagged.

Usage: python3 -I tools/struct_id_map.py <buildings.geojson> <out.json>
Reads the input as data only; it runs nothing from it.
"""
import glob, json, math, os, sys
from pyproj import Transformer

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
E0, N0 = 249573.847, 918947.977

def centroid(ring):
    a = cx = cy = 0.0
    for (x0, y0), (x1, y1) in zip(ring, ring[1:] + ring[:1]):
        c = x0 * y1 - x1 * y0; a += c; cx += (x0 + x1) * c; cy += (y0 + y1) * c
    if abs(a) < 1e-12:
        return sum(p[0] for p in ring) / len(ring), sum(p[1] for p in ring) / len(ring)
    return cx / (3 * a), cy / (3 * a)

def inside(x, y, ring):
    c = False
    for (x0, y0), (x1, y1) in zip(ring, ring[1:] + ring[:1]):
        if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0: c = not c
    return c

def main(src, out):
    ours, grid = [], {}
    for f in glob.glob(os.path.join(ROOT, "dist/data/salem/cells/*.json")):
        cell = json.load(open(f))
        for ft in cell["features"]:
            if ft.get("kind") != "building": continue
            ring = ft["geometry"]["coordinates"][0]
            c = centroid(ring); i = len(ours); ours.append((ft["source_id"], ring, c, cell["cell_id"]))
            xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
            for gx in range(int(min(xs) // 20), int(max(xs) // 20) + 1):
                for gy in range(int(min(ys) // 20), int(max(ys) // 20) + 1):
                    grid.setdefault((gx, gy), []).append(i)
    tr = Transformer.from_crs("EPSG:4326", "EPSG:26986", always_xy=True)
    g = json.load(open(src)); res = {}; n_in = n_near = n_miss = 0
    for ft in g["features"]:
        sid = ft["properties"].get("struct_id"); geom = ft["geometry"]
        ring = geom["coordinates"][0] if geom["type"] == "Polygon" else geom["coordinates"][0][0]
        pts = [tr.transform(lon, lat) for lon, lat in ring]
        x, y = centroid([(e - E0, n - N0) for e, n in pts])
        cand = grid.get((int(x // 20), int(y // 20)), [])
        hit = next((i for i in cand if inside(x, y, ours[i][1])), None)
        if hit is not None:
            res[sid] = {"source_id": ours[hit][0], "cell_id": ours[hit][3], "match": "contains"}; n_in += 1; continue
        best = None
        for gx in (-1, 0, 1):
            for gy in (-1, 0, 1):
                for i in grid.get((int(x // 20) + gx, int(y // 20) + gy), []):
                    d = math.dist((x, y), ours[i][2])
                    if d < 6 and (best is None or d < best[0]): best = (d, i)
        if best: res[sid] = {"source_id": ours[best[1]][0], "cell_id": ours[best[1]][3], "match": f"nearest {best[0]:.1f} m"}; n_near += 1
        else: res[sid] = {"source_id": None, "match": "none (outside city boundary clip or no footprint)"}; n_miss += 1
    json.dump({"schema": "salem-struct-id-map-1",
               "note": "MassGIS STRUCT_ID -> City of Salem Building_Footprints source_id (game key) and the dist/data/salem/cells file that holds it. Matched by polygon centroid in EPSG:26986.",
               "counts": {"contains": n_in, "nearest": n_near, "unmatched": n_miss},
               "map": res}, open(out, "w"), separators=(",", ":"))
    print(n_in, n_near, n_miss)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
