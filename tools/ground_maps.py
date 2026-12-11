# Build per-cell aerial ground maps for the 3D renderer from MassGIS 2025 orthoimagery.
#
# Input: a work dir holding padded cell rasters from aerial_cells (rgb_<cx>_<cy>.png at 0.25 m,
# cir_<cx>_<cy>.png at 0.5 m, both covering the 256 m cell plus 32 m on every side), and the
# Salem GIS cells (building footprints) under dist/data/salem/cells.
# Output: dist/3d/assets/ground/<cx>_<cy>.webp, 512 x 512 at 0.5 m, row 0 = north edge (game z min):
#   RGB = paving colour with parked cars, road paint, people and cast shadows removed (low-pass)
#   A   = paved share (0 = lawn / planting, 1 = paved), from the infrared vegetation index
# plus index.json. Source imagery: MassGIS "Massachusetts 2025 Aerial Imagery" (RGB and CIR tile
# services), 15 cm, collected 18 Mar - 23 Apr 2025; licence "No restrictions apply to these data".
#
# Usage: python3 -I tools/ground_maps.py <work dir> <out dir> [cx0 cx1 cy0 cy1] [--force] [--jobs N] [--index]
# Cells already built are skipped unless --force; index.json always lists every map in <out dir>.
import sys, os, json, glob
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

work, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
CELLS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist", "data", "salem", "cells")
ALPHA_RANGE, ALPHA_LEVELS = (0.2, 0.8), 64
PAD, S = 32, 0.25                         # padding (m) and working resolution (m/px)
N = int((256 + 2 * PAD) / S)              # 1280 px working raster

def cell_file(cx, cy):
    return os.path.join(CELLS, f"CELL_X_{'M' if cx < 0 else 'P'}{abs(cx):04d}_Y_{'M' if cy < 0 else 'P'}{abs(cy):04d}.json")

def footprints(cx, cy):
    """Building roofprints and street centrelines from this cell and its neighbours, rasterised on
    the padded grid: (buildings, streets)."""
    x0, z0 = cx * 256 - 128 - PAD, cy * 256 - 128 - PAD
    im = Image.new("L", (N, N), 0); d = ImageDraw.Draw(im)
    rim = Image.new("L", (N, N), 0); rd = ImageDraw.Draw(rim)
    P = lambda c: ((c[0] - x0) / S, (-c[1] - z0) / S)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            f = cell_file(cx + dx, cy + dy)
            if not os.path.exists(f): continue
            for ft in json.load(open(f))["features"]:
                g = ft["geometry"]
                if ft["kind"] == "building" and g["type"] == "Polygon":
                    d.polygon([P(c) for c in g["coordinates"][0]], fill=255)
                elif ft["kind"] == "road" and g["type"] in ("LineString", "MultiLineString"):
                    for ln in ([g["coordinates"]] if g["type"] == "LineString" else g["coordinates"]):
                        if len(ln) > 1: rd.line([P(c) for c in ln], fill=255, width=3)
    return np.asarray(im) > 127, np.asarray(rim) > 127

TERRAIN = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist", "data", "salem", "terrain")
def terrain_water(cx, cy):
    """Water mask from the terrain cells (2 m nodes) resampled onto the padded grid."""
    out = np.zeros((N, N), bool)
    x0, z0 = cx * 256 - 128 - PAD, cy * 256 - 128 - PAD
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            f = os.path.join(TERRAIN, os.path.basename(cell_file(cx + dx, cy + dy)))
            if not os.path.exists(f): continue
            d = json.load(open(f)); n = d["nodes"]
            b = np.frombuffer(__import__("base64").b64decode(d["water_bits_le_b64"]), np.uint8)
            w = np.unpackbits(b, bitorder="little")[:n * n].reshape(n, n).astype(bool)
            w = ndi.binary_dilation(w, iterations=1)
            ox, oz = d["origin_xz_m"]
            # node (j, i) at (ox + 2i, oz + 2j); nearest node for each working pixel
            xs = x0 + (np.arange(N) + .5) * S; zs = z0 + (np.arange(N) + .5) * S
            ii = np.rint((xs - ox) / d["step_m"]).astype(int); jj = np.rint((zs - oz) / d["step_m"]).astype(int)
            ci = (ii >= 0) & (ii < n); cj = (jj >= 0) & (jj < n)
            if not ci.any() or not cj.any(): continue
            sub = w[np.ix_(jj[cj], ii[ci])]
            out[np.ix_(np.where(cj)[0], np.where(ci)[0])] |= sub
    return out

def blur(a, sigma_m):
    return ndi.gaussian_filter(a, sigma_m / S, mode="nearest")

def nconv(col, w, sigma_m):
    """Normalised convolution: weighted Gaussian mean of col (H,W,3) with weights w (H,W)."""
    ws = blur(w, sigma_m)
    num = np.stack([blur(col[..., k] * w, sigma_m) for k in range(3)], -1)
    return num / np.maximum(ws, 1e-4)[..., None], ws

def process(cx, cy):
    rgb_f, cir_f = os.path.join(work, f"rgb_{cx}_{cy}.png"), os.path.join(work, f"cir_{cx}_{cy}.png")
    if not (os.path.exists(rgb_f) and os.path.exists(cir_f)): return None
    c = np.asarray(Image.open(rgb_f).convert("RGB")).astype(np.float32) / 255
    if c.shape[0] != N or c.mean() < 0.01: return None                       # outside imagery
    cir = np.asarray(Image.open(cir_f).convert("RGB").resize((N, N), Image.BILINEAR)).astype(np.float32)
    nir, red = cir[..., 0], cir[..., 1]
    nd = (nir - red) / (nir + red + 1.0)
    ndvi = blur(nd, 0.4)
    veg = np.clip((ndvi - 0.04) / 0.08, 0, 1)                              # lawn / planting share
    # The imagery is leaf-off (spring): bare woodland and dormant fields have a low vegetation index
    # too. Woodland shows as a large area of speckled NDVI (branches, understory, shadows) slightly
    # above the paving level; dormant grass, leaf litter and bare soil are yellow-brown (green well
    # above blue), where asphalt, concrete and brick are neutral or red.
    m = blur(nd, 1.5); sd = np.sqrt(np.maximum(blur(nd * nd, 1.5) - m * m, 0))
    woods = np.clip((blur(sd, 6.0) - 0.05) / 0.02, 0, 1) * np.clip((ndvi + 0.01) / 0.03, 0, 1)
    soil = np.clip((blur(c[..., 1] - c[..., 2], 0.5) - 0.05) / 0.04, 0, 1)
    veg = np.maximum(veg, np.maximum(woods, soil))
    bld, streets = footprints(cx, cy)
    lum = c @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    # Open water absorbs near-infrared: ponds, rivers and marsh channels read NDVI ~ -0.55, where
    # building shadows stay above -0.05. Plus the lidar terrain's hydro-flattened sea nodes. Widened
    # 1 m for the wet shore.
    water = ndi.binary_dilation(ndi.binary_opening(ndvi < -0.25, iterations=2) | terrain_water(cx, cy), iterations=4)
    # Built-up prior: paving is something people lay next to streets and buildings. Ground more than
    # 30 m from both fades to unpaved by 50 m, so salt marsh, mud flats, beaches and woodland
    # clearings with a low vegetation index stay natural ground.
    # Away from streets, only unmistakable paving survives: bright, neutral grey, no vegetation
    # (wharf and park paths; mud, marsh and sand are darker or browner).
    near = np.clip((50.0 - ndi.distance_transform_edt(~(bld | streets)) * S) / 20.0, 0, 1)
    gb, rg = blur(c[..., 1] - c[..., 2], 0.5), blur(c[..., 0] - c[..., 1], 0.5)
    clear = (ndvi > -0.12) & (ndvi < 0.06) & (gb > -0.07) & (gb < 0.03) & (np.abs(rg) < 0.05) & (blur(lum, 0.5) > 0.4)
    clear = blur(ndi.binary_opening(clear, iterations=4).astype(np.float32), 0.5)   # 2 m+ wide paths only
    paved = (1 - veg) * (~bld) * (~water) * np.maximum(near, clear)
    # Isolated specks of "paving" under 60 m2, more than 6 m from any building, are woodland or
    # field noise: real driveways, walks and lots join the street paving or sit by a building.
    lab, nlab = ndi.label(paved > 0.15)
    if nlab:
        area = ndi.sum(np.ones_like(paved), lab, np.arange(1, nlab + 1)) * S * S
        bynb = ndi.maximum(ndi.distance_transform_edt(~bld) * S < 6.0, lab, np.arange(1, nlab + 1))
        drop = np.concatenate([[False], (area < 60) & ~bynb.astype(bool)])
        paved = paved * ~drop[lab]

    # 1. Cast shadows: dark, sky-lit (bluish) paving well below the local lit level is relit by the
    #    local lit/shadow colour ratio, so building shadows baked into the photo do not double the
    #    game's own sun shadows.
    thr = np.percentile(lum[paved > .5], 40) if (paved > .5).any() else 0.0
    ref, _ = nconv(c, paved * (lum > thr), 12)
    rlum = ref @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    shadow = np.clip((0.72 - lum / np.maximum(rlum, 1e-3)) / 0.22, 0, 1) * np.clip((c[..., 2] - c[..., 0] + 0.01) / 0.04, 0, 1)
    shadow = blur(shadow, 0.3) * paved
    lit_mean, _ = nconv(c, paved * (1 - shadow), 18)
    sh_mean, shw = nconv(c, paved * shadow, 18)
    ratio = np.where(shw[..., None] > 0.02, lit_mean / np.maximum(sh_mean, 0.02), 1.0)
    c = np.clip(c * (1 + (np.clip(ratio, 1, 3) - 1) * shadow[..., None]), 0, 1)

    # 2. Parked cars, paint, people, manholes: colour outliers against a robust local paving colour
    #    are replaced by that colour (two passes), then the result is low-passed. The game draws
    #    its own markings and vehicles, and the CC0 detail maps supply the fine texture.
    w = paved.copy()
    for it in range(2):
        base, ws = nconv(c, w, 1.6 if it == 0 else 1.2)
        wide, _ = nconv(c, w, 5.0)
        base = np.where(ws[..., None] > 0.15, base, wide)
        dev = np.abs(c - base).max(-1)
        sat = c.max(-1) - c.min(-1)
        outlier = (dev > 0.075) | (sat > 0.32)
        outlier = ndi.binary_dilation(outlier, iterations=2)                 # car edges, paint halos
        w = paved * (~outlier)
    # Every pixel that is not clean paving (outliers, lawns, roofs) takes the colour of the nearest
    # clean paving pixel, then a 1.25 m median removes leftover specks (pedestrians, cones, paint
    # fragments; small enough to keep a 2 m brick sidewalk's own colour) and a light blur softens nearest-fill seams. Lawns and roofs never bleed in: the
    # shader shows grass wherever A says unpaved.
    good = (paved > 0.5) & ~outlier
    if not good.any(): return None
    _, (gj, gi) = ndi.distance_transform_edt(~good, return_indices=True)
    clean = c[gj, gi]
    clean = np.stack([ndi.median_filter(clean[..., k], size=5, mode="nearest") for k in range(3)], -1)
    clean = np.stack([blur(clean[..., k], 0.3) for k in range(3)], -1)

    # Paved share: under roofprints it is the share at the nearest open ground, so zero-setback
    # downtown blocks read as paved to the wall and houses set in lawns read as lawn.
    _, (bj, bi) = ndi.distance_transform_edt(bld, return_indices=True)
    alpha = paved[bj, bi]
    alpha = blur(alpha, 0.35)

    p0 = int(PAD / S); crop = slice(p0, p0 + int(256 / S))
    col = clean[crop, crop]; alpha = alpha[crop, crop]
    # Alpha never reaches 0: WebP drops colour under fully transparent pixels, which would bleed
    # black into paving edges under bilinear filtering. Alpha stores only the paved-share range the
    # renderer can see (ALPHA_RANGE; the shader's thresholds and grass break-up saturate outside it)
    # in ALPHA_LEVELS steps, which renders the same and compresses far better than full precision.
    im = Image.fromarray(np.dstack([np.clip(col, 0, 1) * 255, np.clip(alpha, 0, 1) * 255]).astype(np.uint8), "RGBA").resize((512, 512), Image.LANCZOS)
    a8 = np.asarray(im).copy(); t = np.clip((a8[..., 3] / 255.0 - ALPHA_RANGE[0]) / (ALPHA_RANGE[1] - ALPHA_RANGE[0]), 0, 1)
    a8[..., 3] = np.rint(4 + np.rint(t * ALPHA_LEVELS) / ALPHA_LEVELS * 251).astype(np.uint8)
    im = Image.fromarray(a8, "RGBA")
    im.save(os.path.join(out, f"{cx}_{cy}.webp"), quality=80, method=6, exact=True)   # keep RGB under alpha 0
    return stats(os.path.join(out, f"{cx}_{cy}.webp"))

def job(k):
    cx, cy = k
    return k, process(cx, cy)

def stats(f):
    a = np.clip((np.asarray(Image.open(f))[..., 3].astype(np.float32) - 4) / 251, 0, 1)
    return {"paved": round(float((a > 0.5).mean()), 3)}                     # share of cell drawn paved

if __name__ == "__main__":
    args = [a for a in sys.argv[1:]]
    index_only, force = "--index" in args, "--force" in args
    jobs = int(args[args.index("--jobs") + 1]) if "--jobs" in args else max(1, (os.cpu_count() or 2) - 1)
    pos = [a for i, a in enumerate(args) if not a.startswith("--") and (i == 0 or args[i - 1] != "--jobs")]
    ks = sorted(tuple(map(int, os.path.basename(f)[4:-4].split("_"))) for f in glob.glob(os.path.join(work, "rgb_*.png")))
    if len(pos) >= 6:
        cx0, cx1, cy0, cy1 = map(int, pos[2:6]); ks = [k for k in ks if cx0 <= k[0] <= cx1 and cy0 <= k[1] <= cy1]
    if not index_only:
        todo = [k for k in ks if force or not os.path.exists(os.path.join(out, f"{k[0]}_{k[1]}.webp"))]
        print(len(todo), "cells to build", flush=True)
        with Pool(jobs) as pool:
            for (cx, cy), r in pool.imap_unordered(job, todo):
                print(cx, cy, r, flush=True)
    cells = {}
    for f in sorted(glob.glob(os.path.join(out, "*_*.webp"))):
        cells[os.path.basename(f)[:-5]] = stats(f)
    json.dump({
        "schema": "salem-ground-map-2",
        "alpha_range": list(ALPHA_RANGE), "alpha_levels": ALPHA_LEVELS,
        "alpha_decode": "paved = alpha_range[0] + (alpha_range[1] - alpha_range[0]) * clamp((A8 - 4) / 251, 0, 1)",
        "source": "MassGIS Massachusetts 2025 Aerial Imagery (RGB + CIR tile services), 15 cm, 18 Mar - 23 Apr 2025",
        "licence": "No restrictions apply to these data (MassGIS). Acknowledgement: MassGIS.",
        "cell_size_m": 256, "pixels": 512, "m_per_px": 0.5,
        "layout": "file <cx>_<cy>.webp covers game x in [cx*256-128, cx*256+128], z likewise; row 0 is the north edge (z min), column 0 the west edge",
        "channels": "RGB = paving colour with cars, paint, people and cast shadows removed (estimate); A = paved share from the infrared vegetation index, leaf-off woodland and dormant-soil tests",
        "cells": cells
    }, open(os.path.join(out, "index.json"), "w"), indent=1)
    print("index", len(cells), "cells", flush=True)
