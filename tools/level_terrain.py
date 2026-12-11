# Level the lidar ground next to paving so walks are not lined with grass humps.
#
# The bare-earth DEM (dist/data/salem/terrain/, 2 m nodes) sits 0.5-1.5 m above the street in many
# yards and around buildings, where interpolated ground under removed buildings, stoops and small
# terraces show up as mounds rising straight off the sidewalk edge. This pass, an ESTIMATE layered on
# the measured lidar, changes only nodes OFF the road/sidewalk corridors:
#   - paved frontage (aerial ground map says paved, inside its coverage): flush with the sidewalk top;
#   - everything else within 30 m: clamped to sidewalk top + 0.05 m + 0.30 m per metre beyond the
#     first metre (a 1:3 rise), and no lower than sidewalk top - 0.10 m - 0.35 m per metre;
#   - water nodes, and nodes more than 1.2 m from their lidar value, are left alone / capped.
# Road and sidewalk nodes keep their lidar heights, so street grades are unchanged.
# `ground_adjustment` in each file records the parameters and `lidar_rev`, a git revision holding the
# untouched lidar snapshot; re-runs always start from that revision, so the pass never compounds.
#
# Usage: python3 -I tools/level_terrain.py [--ground dist/3d/assets/ground] [--lidar-rev <git rev>]
import sys, os, json, glob, base64, subprocess
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist")
TER, CELLS = os.path.join(ROOT, "data", "salem", "terrain"), os.path.join(ROOT, "data", "salem", "cells")
GROUND = sys.argv[sys.argv.index("--ground") + 1] if "--ground" in sys.argv else os.path.join(ROOT, "3d", "assets", "ground")
FT, ROAD_Y, WALK_Y, STEP = 0.3048, 0.24, 0.38, 2.0
PARAMS = {"version": 1, "reach_m": 30, "flat_m": 1.0, "rise_per_m": 0.30, "drop_per_m": 0.35, "max_change_m": 1.2}

def decode(d):
    n = d["nodes"]
    v = np.frombuffer(base64.b64decode(d["height_cm_delta_int16_le_b64"]), "<i2").astype(np.int64).reshape(n, n)
    v[:, 0] = np.cumsum(v[:, 0]); v = np.cumsum(v, axis=1)
    return v                                      # centimetres
def encode(v):
    d = v.copy(); d[:, 1:] = v[:, 1:] - v[:, :-1]; d[1:, 0] = v[1:, 0] - v[:-1, 0]
    assert np.abs(d).max() < 32767
    return base64.b64encode(d.astype("<i2").tobytes()).decode()
def bits(d, n):
    b = np.frombuffer(base64.b64decode(d["water_bits_le_b64"]), np.uint8)
    return np.unpackbits(b, bitorder="little")[:n * n].reshape(n, n).astype(bool)

files = sorted(glob.glob(os.path.join(TER, "CELL_*.json")))
cells = {f: json.load(open(f)) for f in files}
REPO = os.path.join(ROOT, "..")
lidar_rev = sys.argv[sys.argv.index("--lidar-rev") + 1] if "--lidar-rev" in sys.argv else None
if lidar_rev is None:
    prev = next((d["ground_adjustment"].get("lidar_rev") for d in cells.values() if "ground_adjustment" in d), None)
    lidar_rev = prev or subprocess.check_output(["git", "-C", REPO, "rev-parse", "--short", "HEAD"], text=True).strip()
def lidar(f):
    rel = os.path.relpath(f, REPO).replace(os.sep, "/")
    return json.loads(subprocess.check_output(["git", "-C", REPO, "show", f"{lidar_rev}:{rel}"]))
src = {f: (lidar(f) if "ground_adjustment" in d else d) for f, d in cells.items()}
print("lidar from", lidar_rev, flush=True)
ox = min(d["origin_xz_m"][0] for d in cells.values()); oz = min(d["origin_xz_m"][1] for d in cells.values())
mx = max(d["origin_xz_m"][0] for d in cells.values()) + 256; mz = max(d["origin_xz_m"][1] for d in cells.values()) + 256
W, H = int((mx - ox) / STEP) + 1, int((mz - oz) / STEP) + 1
h = np.full((H, W), np.nan); wat = np.zeros((H, W), bool)
for f, d in cells.items():
    n = d["nodes"]; i0 = int((d["origin_xz_m"][0] - ox) / STEP); j0 = int((d["origin_xz_m"][1] - oz) / STEP)
    h[j0:j0 + n, i0:i0 + n] = decode(src[f]) / 100.0
    wat[j0:j0 + n, i0:i0 + n] |= bits(d, n)
print("mosaic", W, H, flush=True)

# Road corridors rasterised at 1 m (carriageway and carriageway + sidewalks), sampled at nodes.
R = 1.0; RW, RH = int((mx - ox) / R) + 1, int((mz - oz) / R) + 1
car = Image.new("L", (RW, RH), 0); full = Image.new("L", (RW, RH), 0)
dc, df = ImageDraw.Draw(car), ImageDraw.Draw(full)
seen = set()
for f in glob.glob(os.path.join(CELLS, "*.json")):
    for ft in json.load(open(f))["features"]:
        if ft["kind"] != "road": continue
        g = ft["geometry"]; lines = g["coordinates"] if g["type"] == "MultiLineString" else [g["coordinates"]]
        key = (ft["id"], json.dumps(lines)[:200])
        if key in seen: continue
        seen.add(key)
        w = float(ft.get("surface_width_source_value") or 0); width = w * FT if w > 6 else 7.3
        sl = float(ft.get("left_sidewalk_source_value") or 0); sr = float(ft.get("right_sidewalk_source_value") or 0)
        sL = min(12, sl) * FT if sl > 0 else 0; sR = min(12, sr) * FT if sr > 0 else 0
        for line in lines:
            pts = [((e - ox) / R, (-n - oz) / R) for e, n in line]
            for (ax, az), (bx, bz) in zip(pts, pts[1:]):
                L = np.hypot(bx - ax, bz - az)
                if L < 1e-6: continue
                nx, nz = -(bz - az) / L, (bx - ax) / L          # + side carries sideR (meshes.js RoadIndex)
                def quad(dr, dl): return [(ax + nx * dr, az + nz * dr), (bx + nx * dr, bz + nz * dr), (bx - nx * dl, bz - nz * dl), (ax - nx * dl, az - nz * dl)]
                dc.polygon(quad(width / 2 / R, width / 2 / R), fill=255)
                df.polygon(quad((width / 2 + sR) / R, (width / 2 + sL) / R), fill=255)
            for (px, pz) in pts:
                r1 = width / 2 / R; r2 = (width / 2 + max(sL, sR)) / R
                dc.ellipse([px - r1, pz - r1, px + r1, pz + r1], fill=255); df.ellipse([px - r2, pz - r2, px + r2, pz + r2], fill=255)
car, full = np.asarray(car) > 127, np.asarray(full) > 127
jj, ii = np.mgrid[0:H, 0:W]
sx = np.clip(np.round(ii * STEP / R).astype(int), 0, RW - 1); sz = np.clip(np.round(jj * STEP / R).astype(int), 0, RH - 1)
on_car, on_full = car[sz, sx], full[sz, sx]
print("road nodes", int(on_full.sum()), flush=True)

# Aerial paved share at nodes (inside the ground-map coverage only).
apaved = np.full((H, W), np.nan)
gi = os.path.join(GROUND, "index.json")
if os.path.exists(gi):
    gidx = json.load(open(gi)); lo, hi = gidx.get("alpha_range", [0.0, 1.0])
    for k in gidx["cells"]:
        cx, cy = map(int, k.split("_"))
        a = np.asarray(Image.open(os.path.join(GROUND, k + ".webp")).convert("RGBA"))[..., 3].astype(np.float32)
        a = lo + (hi - lo) * np.clip((a - 4) / 251, 0, 1)                 # paved share (see ground README)
        x0, z0 = cx * 256 - 128, cy * 256 - 128
        i0, j0 = int((x0 - ox) / STEP), int((z0 - oz) / STEP)
        sub = ndi.uniform_filter(a, 4)[2::4, 2::4][:128, :128]   # 0.5 m px -> 2 m nodes
        apaved[j0:j0 + 128, i0:i0 + 128] = sub
print("aerial nodes", int(np.isfinite(apaved).sum()), flush=True)

valid = np.isfinite(h)
paved_nodes = on_full & valid
dist, (pj, pi) = ndi.distance_transform_edt(~paved_nodes, return_indices=True)
dist = dist * STEP
p = h[pj, pi]                                            # lidar height of the nearest paved node
# nearest node may be carriageway with no sidewalk (lift 0.24) or a sidewalk node (0.38)
lift = np.where(on_car[pj, pi], ROAD_Y, WALK_Y)
top = p + lift
d1 = np.maximum(0, dist - PARAMS["flat_m"])
hi = top + 0.05 + PARAMS["rise_per_m"] * d1
lo = top - 0.10 - PARAMS["drop_per_m"] * d1
new = np.clip(h, lo, hi)
frontage = np.nan_to_num(apaved, nan=0.0) > 0.6
new = np.where(frontage & (dist < 14), top - 0.02, new)       # flush paved frontage
change = np.clip(new - h, -PARAMS["max_change_m"], PARAMS["max_change_m"])
keep = ~valid | paved_nodes | wat | (dist > PARAMS["reach_m"]) | ndi.binary_dilation(wat, iterations=2)
change[keep] = 0
change = ndi.gaussian_filter(change, 0.7)                     # soften node-to-node steps
change[keep] = 0
out = np.where(valid, h + change, h)
print("changed nodes", int((np.abs(change) > 0.03).sum()), "mean |change| m", float(np.abs(change[np.abs(change) > 0.03]).mean()), flush=True)

for f, d in cells.items():
    n = d["nodes"]; i0 = int((d["origin_xz_m"][0] - ox) / STEP); j0 = int((d["origin_xz_m"][1] - oz) / STEP)
    v = np.round(out[j0:j0 + n, i0:i0 + n] * 100).astype(np.int64)
    d["height_cm_delta_int16_le_b64"] = encode(v)
    d["min_m"] = round(float(v.min()) / 100, 2); d["max_m"] = round(float(v.max()) / 100, 2)
    d["ground_adjustment"] = dict(PARAMS, lidar_rev=lidar_rev, note="Estimate: ground off the road/sidewalk corridors levelled toward the sidewalk top by tools/level_terrain.py; the untouched lidar is at git revision lidar_rev.", aerial_frontage="MassGIS 2025 aerial ground maps where present")
    json.dump(d, open(f, "w"), separators=(",", ":"))
print("wrote", len(cells), "terrain cells")
