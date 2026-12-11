# Fetch MassGIS 2025 aerial imagery (RGB level 19, CIR level 18) and resample onto padded game cells.
# Usage: python3 -I tools/aerial_cells.py <work dir> [cx0 cx1 cy0 cy1]   (then tools/ground_maps.py; tiles stay in the work dir, never the repo)
# With no range it fetches every cell that holds Salem GIS features (dist/data/salem/cells): the whole city.
import sys, os, re, glob, urllib.request, numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
from pyproj import Transformer
work = sys.argv[1]
CELLS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist", "data", "salem", "cells")
def city_cells():
    out = []
    for f in glob.glob(os.path.join(CELLS, "CELL_*.json")):
        m = re.search(r"X_([MP])(\d+)_Y_([MP])(\d+)", f)
        out.append((int(m[2]) * (-1 if m[1] == "M" else 1), int(m[4]) * (-1 if m[3] == "M" else 1)))
    return sorted(out)
if len(sys.argv) > 5:
    cx0, cx1, cy0, cy1 = map(int, sys.argv[2:6]); WANT = [(x, y) for x in range(cx0, cx1 + 1) for y in range(cy0, cy1 + 1)]
else: WANT = city_cells()
BASE = "https://tiles.arcgis.com/tiles/hGdibHYSPO59RG1h/arcgis/rest/services/"
SETS = {"rgb": ("Massachusetts_Aerial_Imagery_2025", 19, 0.25), "cir": ("Massachusetts_Aerial_Imagery_2025_CIR", 18, 0.5)}
E0, N0, R, PAD = 249573.847, 918947.977, 20037508.342787, 32
t = Transformer.from_crs(26986, 3857, always_xy=True)
os.makedirs(work, exist_ok=True)
def coords(cx, cy, s, level):
    x0, z0, size = cx * 256 - 128 - PAD, cy * 256 - 128 - PAD, 256 + 2 * PAD
    px = int(round(size / s)); xs = x0 + (np.arange(px) + .5) * s; zs = z0 + (np.arange(px) + .5) * s
    X, Z = np.meshgrid(xs, zs); mx, my = t.transform(X + E0, -Z + N0)
    res = 2 * R / 256 / 2 ** level
    return (mx + R) / res, (R - my) / res
def fetch(args):
    svc, level, ty, tx, d = args
    f = os.path.join(d, f"{level}_{ty}_{tx}.jpg")
    if os.path.exists(f): return
    for k in range(5):
        try: data = urllib.request.urlopen(f"{BASE}{svc}/MapServer/tile/{level}/{ty}/{tx}", timeout=40).read(); break
        except Exception:
            if k == 4: data = None
    if data: open(f, "wb").write(data)
for name, (svc, level, s) in SETS.items():
    d = os.path.join(work, "tiles_" + name); os.makedirs(d, exist_ok=True)
    jobs, grids = set(), {}
    for cx, cy in WANT:
        if os.path.exists(os.path.join(work, f"{name}_{cx}_{cy}.png")): continue
        gx, gy = coords(cx, cy, s, level); grids[(cx, cy)] = (gx, gy)
        for ty in range(int(gy.min() // 256), int(gy.max() // 256) + 1):
            for tx in range(int(gx.min() // 256), int(gx.max() // 256) + 1): jobs.add((svc, level, ty, tx, d))
    print(name, len(jobs), "tiles", flush=True)
    with ThreadPoolExecutor(16) as ex: list(ex.map(fetch, sorted(jobs)))
    for (cx, cy), (gx, gy) in grids.items():
        out = os.path.join(work, f"{name}_{cx}_{cy}.png")
        if os.path.exists(out): continue
        tx0, ty0 = int(gx.min() // 256), int(gy.min() // 256); tx1, ty1 = int(gx.max() // 256), int(gy.max() // 256)
        W, H = (tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256; mos = np.zeros((H, W, 3), np.float32)
        for ty in range(ty0, ty1 + 1):
            for tx in range(tx0, tx1 + 1):
                f = os.path.join(d, f"{level}_{ty}_{tx}.jpg")
                if os.path.exists(f):
                    try: mos[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = np.asarray(Image.open(f).convert("RGB"))
                    except Exception: pass
        u = gx - tx0 * 256 - .5; v = gy - ty0 * 256 - .5
        u0 = np.clip(np.floor(u).astype(int), 0, W - 2); v0 = np.clip(np.floor(v).astype(int), 0, H - 2)
        fu = (u - u0)[..., None]; fv = (v - v0)[..., None]
        o = mos[v0, u0] * (1 - fu) * (1 - fv) + mos[v0, u0 + 1] * fu * (1 - fv) + mos[v0 + 1, u0] * (1 - fu) * fv + mos[v0 + 1, u0 + 1] * fu * fv
        Image.fromarray(np.clip(o + .5, 0, 255).astype(np.uint8)).save(out)
    print(name, "done", flush=True)
