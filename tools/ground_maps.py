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
# Usage: python3 -I tools/ground_maps.py <work dir> <out dir> [cx0 cx1 cy0 cy1]
import sys, os, json, glob
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

work, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
CELLS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "dist", "data", "salem", "cells")
PAD, S = 32, 0.25                         # padding (m) and working resolution (m/px)
N = int((256 + 2 * PAD) / S)              # 1280 px working raster

def cell_file(cx, cy):
    return os.path.join(CELLS, f"CELL_X_{'M' if cx < 0 else 'P'}{abs(cx):04d}_Y_{'M' if cy < 0 else 'P'}{abs(cy):04d}.json")

def footprints(cx, cy):
    """Building roofprints from this cell and its neighbours, rasterised on the padded grid."""
    x0, z0 = cx * 256 - 128 - PAD, cy * 256 - 128 - PAD
    im = Image.new("L", (N, N), 0); d = ImageDraw.Draw(im)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            f = cell_file(cx + dx, cy + dy)
            if not os.path.exists(f): continue
            for ft in json.load(open(f))["features"]:
                g = ft["geometry"]
                if ft["kind"] != "building" or g["type"] != "Polygon": continue
                d.polygon([((e - x0) / S, (-n - z0) / S) for e, n in g["coordinates"][0]], fill=255)
    return np.asarray(im) > 127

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
    ndvi = blur((nir - red) / (nir + red + 1.0), 0.4)
    veg = np.clip((ndvi - 0.04) / 0.08, 0, 1)                              # lawn / planting share
    bld = footprints(cx, cy)
    water = (ndvi < -0.12) & (c.mean(-1) < 0.25)
    lum = c @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    paved = (1 - veg) * (~bld) * (~water)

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
    c = c * (1 + (np.clip(ratio, 1, 4) - 1) * shadow[..., None])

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
    # clean paving pixel, then a 2.25 m median removes leftover specks (pedestrians, cones, paint
    # fragments) and a light blur softens nearest-fill seams. Lawns and roofs never bleed in: the
    # shader shows grass wherever A says unpaved.
    good = (paved > 0.5) & ~outlier
    if not good.any(): return None
    _, (gj, gi) = ndi.distance_transform_edt(~good, return_indices=True)
    clean = c[gj, gi]
    clean = np.stack([ndi.median_filter(clean[..., k], size=9, mode="nearest") for k in range(3)], -1)
    clean = np.stack([blur(clean[..., k], 0.3) for k in range(3)], -1)

    # Paved share: under roofprints it is the share at the nearest open ground, so zero-setback
    # downtown blocks read as paved to the wall and houses set in lawns read as lawn.
    _, (bj, bi) = ndi.distance_transform_edt(bld, return_indices=True)
    alpha = paved[bj, bi]
    alpha = blur(alpha, 0.35)

    p0 = int(PAD / S); crop = slice(p0, p0 + int(256 / S))
    col = clean[crop, crop]; alpha = alpha[crop, crop]
    # Alpha never reaches 0: WebP drops colour under fully transparent pixels, which would bleed
    # black into paving edges under bilinear filtering. The shader treats A < 0.03 as lawn.
    img = np.dstack([np.clip(col, 0, 1) * 255, 4 + np.clip(alpha, 0, 1) * 251]).astype(np.uint8)
    im = Image.fromarray(img, "RGBA").resize((512, 512), Image.LANCZOS)
    im.save(os.path.join(out, f"{cx}_{cy}.webp"), quality=80, method=6, exact=True)   # keep RGB under alpha 0
    return {"paved": round(float(alpha.mean()), 3)}

if __name__ == "__main__":
    index_only = "--index" in sys.argv
    if index_only: sys.argv.remove("--index")
    if len(sys.argv) > 6: cx0, cx1, cy0, cy1 = map(int, sys.argv[3:7])
    else:
        ks = [tuple(map(int, os.path.basename(f)[4:-4].split("_"))) for f in glob.glob(os.path.join(work, "rgb_*.png"))]
        cx0, cx1 = min(k[0] for k in ks), max(k[0] for k in ks); cy0, cy1 = min(k[1] for k in ks), max(k[1] for k in ks)
    cells = {}
    for cx in range(cx0, cx1 + 1):
        for cy in range(cy0, cy1 + 1):
            f = os.path.join(out, f"{cx}_{cy}.webp")
            if index_only:
                r = {"paved": round(float((np.asarray(Image.open(f))[..., 3].astype(np.float32) - 4).mean() / 251), 3)} if os.path.exists(f) else None
            else: r = process(cx, cy)
            if r: cells[f"{cx}_{cy}"] = r; print(cx, cy, r, flush=True)
    json.dump({
        "schema": "salem-ground-map-1",
        "source": "MassGIS Massachusetts 2025 Aerial Imagery (RGB + CIR tile services), 15 cm, 18 Mar - 23 Apr 2025",
        "licence": "No restrictions apply to these data (MassGIS). Acknowledgement: MassGIS.",
        "cell_size_m": 256, "pixels": 512, "m_per_px": 0.5,
        "layout": "file <cx>_<cy>.webp covers game x in [cx*256-128, cx*256+128], z likewise; row 0 is the north edge (z min), column 0 the west edge",
        "channels": "RGB = paving colour with cars, paint, people and cast shadows removed (estimate); A = paved share from the infrared vegetation index",
        "cells": cells
    }, open(os.path.join(out, "index.json"), "w"), indent=1)
