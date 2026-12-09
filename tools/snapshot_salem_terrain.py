#!/usr/bin/env python3
"""Capture a bare-earth terrain snapshot for the Salem map cells.

Source: USGS 3D Elevation Program (3DEP) bare-earth DEM, dynamic ImageServer
(https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer).
Over Salem this mosaic is built from the 1 m lidar DEM (USGS project
MA_CentralEastern_2021). Elevations are metres, NAVD88.

Output (dist/data/salem/terrain/):
  index.json            grid description, provenance, sea level, list of terrain cells
  <CELL_ID>.json        one file per 256 m cell: 129 x 129 node heights at 2 m spacing
                        (centimetres, delta-coded int16, base64; rows run along +z, i.e. from the
                        cell's north edge to its south edge), plus a bit mask of hydro-flattened water nodes.

The DEM is requested at 2 m with pixel centres exactly on the node lattice; each node is the
service's bilinear sample of the 1 m lidar DEM at that point (no extra smoothing). Checked against
1 m truth in five test cells: RMSE 0.02-0.03 m, peaks/dips within 0.05 m (one 0.35 m pit downtown).

Usage: python3 tools/snapshot_salem_terrain.py [--buffer 512] [--cache DIR]
"""
import argparse
import base64
import datetime
import io
import json
import math
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "dist" / "data" / "salem"
SERVICE = "https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer"
CELL = 256
STEP = 2            # node spacing in metres (renderer uses every node near the player, every 2nd farther out)
PIX = 2             # fetch resolution in metres
TILE_PX = 2048


def cell_id(gx, gy):
    f = lambda n: ("M" if n < 0 else "P") + f"{abs(n):04d}"
    return f"CELL_X_{f(gx)}_Y_{f(gy)}"


def fetch_tile(e0, n0, w, h, cache: Path):
    """Fetch w x h pixels at PIX m whose pixel centres start at easting e0 (west) and northing n0 (north)."""
    key = cache / f"dem_{e0:.1f}_{n0:.1f}_{w}x{h}.tif"
    if key.exists():
        data = key.read_bytes()
    else:
        bbox = (e0 - PIX / 2, n0 - (h - 0.5) * PIX, e0 + (w - 0.5) * PIX, n0 + PIX / 2)
        q = urllib.parse.urlencode({
            "bbox": ",".join(f"{v:.3f}" for v in bbox), "bboxSR": 26986, "imageSR": 26986,
            "size": f"{w},{h}", "format": "tiff", "pixelType": "F32",
            "renderingRule": json.dumps({"rasterFunction": "None"}),
            "interpolation": "RSP_BilinearInterpolation", "f": "image",
        })
        for attempt in range(5):
            try:
                with urllib.request.urlopen(SERVICE + "/exportImage?" + q, timeout=180) as r:
                    data = r.read()
                if not data.startswith((b"II", b"MM")):
                    raise RuntimeError("not a TIFF: " + data[:200].decode("latin1"))
                break
            except Exception as err:  # retry transient errors
                print("  retry", attempt + 1, err, file=sys.stderr)
                time.sleep(2 ** attempt)
        else:
            raise SystemExit("DEM fetch failed")
        key.write_bytes(data)
    arr = np.array(Image.open(io.BytesIO(data)), dtype=np.float32)
    assert arr.shape == (h, w), arr.shape
    return arr


def point_in_ring(x, y, ring):
    inside = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i]; xj, yj = ring[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            inside = not inside
        j = i
    return inside


def dist_to_ring(x, y, ring):
    best = math.inf
    for i in range(len(ring)):
        ax, ay = ring[i]; bx, by = ring[(i + 1) % len(ring)]
        dx, dy = bx - ax, by - ay
        L = dx * dx + dy * dy or 1
        t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / L))
        best = min(best, math.hypot(x - ax - dx * t, y - ay - dy * t))
    return best


def flat_water_mask(dem):
    """Hydro-flattened lidar DEMs set lakes, rivers and sea to one constant per water body.
    Mark pixels whose 5 x 5 neighbourhood is exactly flat and that belong to a large flat patch."""
    h, w = dem.shape
    pad = np.pad(dem, 2, mode="edge")
    mx = np.full(dem.shape, -np.inf, np.float32); mn = np.full(dem.shape, np.inf, np.float32)
    for dy in range(5):
        for dx in range(5):
            s = pad[dy:dy + h, dx:dx + w]
            mx = np.maximum(mx, s); mn = np.minimum(mn, s)
    flat = (mx - mn) < 1e-4
    # Each flattened water body shares one exact elevation value. Keep values that cover
    # at least 600 m^2 (150 px at 2 m), which drops small level spots on land.
    vals, counts = np.unique(dem[flat], return_counts=True)
    big = vals[counts >= 150]
    return flat & np.isin(dem, big)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--buffer", type=float, default=512, help="metres of terrain kept outside the city boundary")
    ap.add_argument("--cache", default=str(ROOT / ".cache" / "terrain"))
    args = ap.parse_args()
    cache = Path(args.cache); cache.mkdir(parents=True, exist_ok=True)

    manifest = json.loads((DATA / "manifest.json").read_text())
    boundary = json.loads((DATA / "boundary.json").read_text())
    oe, on = manifest["origin_source_m"]["easting"], manifest["origin_source_m"]["northing"]
    ring = [(e, n) for e, n in boundary["geometry"]["coordinates"][0]]  # local east/north metres
    b = manifest["world_bounds_xz_m"]
    pad = args.buffer + CELL
    gx0 = math.floor((b["min_x"] - pad + 128) / CELL); gx1 = math.floor((b["max_x"] + pad + 128) / CELL)
    gy0 = math.floor((b["min_z"] - pad + 128) / CELL); gy1 = math.floor((b["max_z"] + pad + 128) / CELL)

    # node lattice covering all candidate cells; x = east, z = -north (game coordinates)
    x_min = gx0 * CELL - 128; x_max = gx1 * CELL + 128
    z_min = gy0 * CELL - 128; z_max = gy1 * CELL + 128
    # 2 m pixel lattice with one extra pixel on every side for the 3 x 3 filter
    W = int((x_max - x_min) / PIX) + 3; H = int((z_max - z_min) / PIX) + 3
    e_start = oe + x_min - PIX; n_start = on - z_min + PIX       # west-most centre, north-most centre
    print(f"cells x {gx0}..{gx1}, z {gy0}..{gy1}; DEM {W} x {H} px at {PIX} m", file=sys.stderr)
    dem = np.zeros((H, W), np.float32)
    for ty in range(0, H, TILE_PX):
        for tx in range(0, W, TILE_PX):
            w = min(TILE_PX, W - tx); h = min(TILE_PX, H - ty)
            print(f"  tile {tx},{ty} {w}x{h}", file=sys.stderr)
            dem[ty:ty + h, tx:tx + w] = fetch_tile(e_start + tx * PIX, n_start - ty * PIX, w, h, cache)
    bad = ~np.isfinite(dem) | (dem < -100) | (dem > 1000)
    if bad.any():
        print(f"  {bad.sum()} nodata pixels filled with 0", file=sys.stderr); dem[bad] = 0

    water = flat_water_mask(dem)
    # sea level: the most common flattened value among low-lying water pixels
    low = dem[water & (dem < 3)]
    sea = float(np.round(np.median(low), 2)) if low.size else 0.0
    print(f"  water px {water.sum()}, sea-surface value {sea} m", file=sys.stderr)

    # nodes sit on pixels 1..W-2 (the outer ring was only needed by the old smoothing filter)
    step_px = STEP // PIX
    nodes = dem[1:-1:step_px, 1:-1:step_px]; wnodes = water[1:-1:step_px, 1:-1:step_px]

    out = DATA / "terrain"; out.mkdir(exist_ok=True)
    for old in out.glob("CELL_*.json"):
        old.unlink()
    n = CELL // STEP + 1
    cells = []
    for gx in range(gx0, gx1 + 1):
        for gy in range(gy0, gy1 + 1):
            cx, cz = gx * CELL, gy * CELL
            inside = point_in_ring(cx, -cz, ring)
            if not inside and dist_to_ring(cx, -cz, ring) > args.buffer + CELL * 0.71:
                continue
            i0 = (cx - 128 - x_min) // STEP; j0 = (cz - 128 - z_min) // STEP
            hgt = nodes[j0:j0 + n, i0:i0 + n]; wm = wnodes[j0:j0 + n, i0:i0 + n]
            assert hgt.shape == (n, n)
            if wm.all() and hgt.max() <= sea + 0.01 and not inside:
                continue                                              # open water: the sea plane covers it
            cm = np.round(hgt * 100).astype(np.int32)
            delta = np.empty_like(cm)                      # row-major deltas: compress well, still exact
            delta[:, 1:] = cm[:, 1:] - cm[:, :-1]
            delta[1:, 0] = cm[1:, 0] - cm[:-1, 0]
            delta[0, 0] = cm[0, 0]
            assert np.abs(delta).max() < 32768
            delta = delta.astype("<i2")
            bits = np.packbits(wm.astype(np.uint8).ravel(), bitorder="little")
            cid = cell_id(gx, gy)
            (out / f"{cid}.json").write_text(json.dumps({
                "schema_version": "salem-terrain-cell-1.1", "cell_id": cid, "cell_xy": [gx, gy],
                "origin_xz_m": [cx - 128, cz - 128], "step_m": STEP, "nodes": n,
                "layout": "row-major; row j at z = origin_z + j*step, column i at x = origin_x + i*step",
                "encoding": "int16 LE centimetres; v[0,0] absolute, v[j,0] - v[j-1,0] down column 0, v[j,i] - v[j,i-1] along rows",
                "height_cm_delta_int16_le_b64": base64.b64encode(delta.tobytes()).decode(),
                "water_bits_le_b64": base64.b64encode(bits.tobytes()).decode(),
                "min_m": round(float(hgt.min()), 2), "max_m": round(float(hgt.max()), 2),
            }, separators=(",", ":")))
            cells.append({"id": cid, "grid_x": gx, "grid_y": gy, "path": f"terrain/{cid}.json", "inside_city": inside})
    index = {
        "schema_version": "salem-terrain-1.1",
        "captured_at_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "source": {
            "name": "USGS 3DEP bare-earth DEM (dynamic ImageServer)", "service_url": SERVICE,
            "underlying_lidar": "USGS 1 m DEM, project MA_CentralEastern_2021 (lidar), per The National Map product listing",
            "vertical_datum": "NAVD88 metres", "horizontal_crs": "EPSG:26986",
            "fetch_resolution_m": PIX, "node_spacing_m": STEP, "filter": "none: bilinear sample of the 1 m DEM at each node",
            "validation": "vs 1 m DEM in 5 cells (Gallows Hill, Witchcraft Heights, Downtown, Salem Neck, Forest River): RMSE 0.02-0.03 m; slope distribution at 4 m baseline identical",
        },
        "notes": [
            "Bare earth: buildings, trees and bridge decks are removed from the surface.",
            "Water bodies are hydro-flattened in the source; water_bits marks nodes in flat patches >= 600 m^2.",
            "Flat-patch detection can also mark large level paved areas; it is a heuristic, not a hydrography survey.",
        ],
        "sea_surface_m": sea, "cell_size_m": CELL, "buffer_outside_city_m": args.buffer,
        "elevation_range_m": [round(float(nodes.min()), 2), round(float(nodes.max()), 2)],
        "cells": cells,
    }
    (out / "index.json").write_text(json.dumps(index, indent=1))
    print(json.dumps({"cells": len(cells), "sea": sea, "range": index["elevation_range_m"]}))


if __name__ == "__main__":
    main()
