#!/usr/bin/env python3
"""Prepare compact, safe-field, metric cell data for the Salem Site game."""
import argparse
import json
import math
import re
import shutil
from pathlib import Path

SITE_ORIGIN = {"easting": 249573.847, "northing": 918947.977}

def cell_parts(name):
    match = re.fullmatch(r"CELL_X_([+-]\d+)_Y_([+-]\d+)", name)
    if not match:
        raise ValueError(f"Unexpected cell id: {name}")
    return int(match.group(1)), int(match.group(2))


def safe_cell_id(cx, cy):
    x = f"P{cx:04d}" if cx >= 0 else f"M{abs(cx):04d}"
    y = f"P{cy:04d}" if cy >= 0 else f"M{abs(cy):04d}"
    return f"CELL_X_{x}_Y_{y}"


def feature_points(feature):
    geometry = feature["geometry"]
    kind = geometry["type"]
    if kind == "Point":
        yield geometry["coordinates"]
    elif kind == "Polygon":
        for ring in geometry["coordinates"]:
            yield from ring
    elif kind == "LineString":
        yield from geometry["coordinates"]
    elif kind == "MultiLineString":
        for path in geometry["coordinates"]:
            yield from path
    elif kind == "MultiPolygon":
        for polygon in geometry["coordinates"]:
            for ring in polygon:
                yield from ring


def shift_geometry(geometry, dx, dy):
    def shift(value):
        if isinstance(value, list) and value and isinstance(value[0], (int, float)):
            return [round(value[0] + dx, 2), round(value[1] + dy, 2)]
        if isinstance(value, list):
            return [shift(item) for item in value]
        return value
    return {"type": geometry["type"], "coordinates": shift(geometry["coordinates"])}


def inside_ring(x, y, ring):
    inside = False
    for i, a in enumerate(ring):
        b = ring[i - 1]
        if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / ((b[1] - a[1]) or 1e-12) + a[0]:
            inside = not inside
    return inside


def inside_boundary(x, y, rings):
    inside = False
    for ring in rings:
        if inside_ring(x, y, ring):
            inside = not inside
    return inside


def feature_center(feature):
    points = list(feature_points(feature))
    if not points:
        return None
    return sum(p[0] for p in points) / len(points), sum(p[1] for p in points) / len(points)


def compact_feature(f):
    p = f.get("properties", {})
    kind = f["kind"]
    out = {"id": f["id"], "kind": kind, "source_id": f["source_feature_id"], "geometry": f["geometry"]}
    if kind == "building":
        out["area_sq_ft"] = p.get("AREA_SQ_FT")
        out["roofprint_source"] = p.get("SOURCETYPE")
        out["local_id"] = p.get("LOCAL_ID")
        out["town_id_source_value"] = p.get("TOWN_ID")
    elif kind == "road":
        out["street_name"] = p.get("StreetName")
        out["from_street"] = p.get("FromStreet")
        out["to_street"] = p.get("ToStreetNa")
        out["assigned_length"] = p.get("AssignedLe")
        out["lanes_source_value"] = p.get("NumberOfPe")
        out["left_sidewalk_source_value"] = p.get("LeftSidewa")
        out["right_sidewalk_source_value"] = p.get("RightSidew")
        out["surface_width_source_value"] = p.get("SurfaceWid")
        out["curb_source_value"] = p.get("Curbs")
        out["speed_limit_source_value"] = p.get("SpeedLimit")
    elif kind == "tree":
        out["common_name"] = p.get("Tree_Name")
        out["scientific_name"] = p.get("Sci_Name")
        out["street_name"] = p.get("St_Name")
        out["street_number"] = p.get("Street_No")
        out["site_type"] = p.get("Site_Type")
    elif kind == "park":
        out["name"] = p.get("Name") or p.get("Park_Name") or p.get("SiteName")
        out["type"] = p.get("Type")
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--snapshot", type=Path, required=True)
    ap.add_argument("--output", type=Path, required=True)
    args = ap.parse_args()
    src_manifest = json.loads((args.snapshot / "manifest.json").read_text(encoding="utf-8"))
    boundary_path = args.snapshot / src_manifest.get("municipal_boundary_path", "municipal_boundary.json")
    if not boundary_path.exists():
        raise FileNotFoundError("The official Salem municipal boundary is required; refresh the snapshot source first.")
    boundary_record = json.loads(boundary_path.read_text(encoding="utf-8"))
    origin = SITE_ORIGIN
    old_origin = src_manifest["origin_source_m"]
    shift_e = old_origin["easting"] - origin["easting"]
    shift_n = old_origin["northing"] - origin["northing"]
    boundary_origin = boundary_record["origin_source_m"]
    boundary_geometry = shift_geometry(
        boundary_record["geometry"],
        boundary_origin["easting"] - origin["easting"],
        boundary_origin["northing"] - origin["northing"],
    )
    if boundary_geometry["type"] != "Polygon":
        raise ValueError("Expected the Salem municipal boundary to be a Polygon.")
    boundary_rings = boundary_geometry["coordinates"]
    all_boundary_points = [p for ring in boundary_rings for p in ring]
    boundary_bounds = [min(p[0] for p in all_boundary_points), min(p[1] for p in all_boundary_points),
                       max(p[0] for p in all_boundary_points), max(p[1] for p in all_boundary_points)]
    out = args.output
    cells_out = out / "cells"
    cells_out.mkdir(parents=True, exist_ok=True)
    for old in cells_out.glob("*.json"):
        old.unlink()

    source_counts = {"building": 0, "road": 0, "tree": 0, "park": 0}
    source_record_counts = {s["kind"]: s["record_count_received"] for s in src_manifest["sources"]}
    excluded_buildings = 0
    grouped = {}
    all_cells = []
    road_lines = []
    buildings = []
    for relative in src_manifest["cell_files"]:
        source_cell = json.loads((args.snapshot / relative).read_text(encoding="utf-8"))
        for raw in source_cell["features"]:
            f = compact_feature(raw)
            f["geometry"] = shift_geometry(f["geometry"], shift_e, shift_n)
            center = feature_center(f)
            if center is None:
                continue
            if f["kind"] in ("building", "tree", "park") and not inside_boundary(center[0], center[1], boundary_rings):
                if f["kind"] == "building":
                    excluded_buildings += 1
                continue
            cx = math.floor((center[0] + src_manifest["cell_size_m"] / 2) / src_manifest["cell_size_m"])
            cy = math.floor((-center[1] + src_manifest["cell_size_m"] / 2) / src_manifest["cell_size_m"])
            cell_id = safe_cell_id(cx, cy)
            grouped.setdefault(cell_id, []).append(f)
            source_counts[f["kind"]] += 1
            if f["kind"] == "road":
                g = f["geometry"]
                lines = [g["coordinates"]] if g["type"] == "LineString" else g.get("coordinates", [])
                road_lines.extend(lines)
            elif f["kind"] == "building":
                geom = f["geometry"]
                if geom["type"] == "Polygon" and geom["coordinates"]:
                    buildings.append(geom["coordinates"][0])
    for cell_id, features in sorted(grouped.items()):
        parts = cell_id.replace("CELL_X_", "").replace("_Y_", ",").split(",")
        cx = int(parts[0][1:]) * (-1 if parts[0].startswith("M") else 1)
        cy = int(parts[1][1:]) * (-1 if parts[1].startswith("M") else 1)
        payload = {
            "schema_version": "salem-cell-1.0",
            "cell_id": cell_id,
            "cell_xy": [cx, cy],
            "cell_size_m": src_manifest["cell_size_m"],
            "coordinate_system": "local metre coordinates [east, north]; game uses x=east, z=-north",
            "features": features,
        }
        (cells_out / f"{cell_id}.json").write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
        all_cells.append({"id": cell_id, "grid_x": cx, "grid_y": cy, "path": f"cells/{cell_id}.json"})

    best = None
    for line in road_lines:
        for a, b in zip(line, line[1:]):
            ax, az = a[0], -a[1]
            bx, bz = b[0], -b[1]
            dx, dz = bx - ax, bz - az
            den = dx * dx + dz * dz
            t = 0 if den == 0 else max(0, min(1, -(ax * dx + az * dz) / den))
            px, pz = ax + t * dx, az + t * dz
            d2 = px * px + pz * pz
            if best is None or d2 < best[0]:
                best = (d2, px, pz, dx, dz)
    spawn = [0.0, 0.0]
    if best:
        _, px, pz, dx, dz = best
        length = math.hypot(dx, dz) or 1.0
        offsets = [(dz / length * sign * 4.0, -dx / length * sign * 4.0) for sign in (1, -1)]
        for ox, oz in offsets:
            if inside_boundary(px + ox, -(pz + oz), boundary_rings) and not any(inside_boundary(px + ox, -(pz + oz), [poly]) for poly in buildings):
                spawn = [round(px + ox, 2), round(pz + oz, 2)]
                break
        else:
            spawn = [round(px, 2), round(pz, 2)]

    out_manifest = {
        "schema_version": "salem-site-world-1.0",
        "city": "Salem, Massachusetts, USA",
        "snapshot_captured_at_utc": src_manifest["captured_at_utc"],
        "game_scale": "1 world unit = 1 metre",
        "source_crs": src_manifest["source_output_crs"],
            "origin_source_m": origin,
        "cell_size_m": src_manifest["cell_size_m"],
            "cell_grid_origin_policy": "256 m cell centers align with the Site renderer tileIndex(x) = floor((x + 128 m) / 256 m), for both game X and Z.",
            "world_bounds_xz_m": {"min_x": round(boundary_bounds[0], 2), "min_z": round(-boundary_bounds[3], 2), "max_x": round(boundary_bounds[2], 2), "max_z": round(-boundary_bounds[1], 2)},
        "recommended_spawn_xz_m": spawn,
        "default_walk_speed_m_s": 1.35,
        "default_jog_speed_m_s": 2.7,
        "default_day_cycle_real_minutes": 60,
        "counts": source_counts,
        "feature_count": sum(source_counts.values()),
        "cells": all_cells,
            "municipal_boundary_path": "boundary.json",
            "municipal_boundary_name": "Salem",
            "municipal_boundary_town_id": 258,
            "municipal_boundary_source": boundary_record["source"],
            "source_record_counts": source_record_counts,
            "building_roofprints_excluded_outside_boundary": excluded_buildings,
            "sources": list({s["key"]: s for s in [*src_manifest["sources"], boundary_record["source"]]}.values()),
        "known_limits": src_manifest["known_limits"],
            "attribution": ["City of Salem GIS", "MassGIS", "OpenStreetMap contributors (interactive tiles and optional viewport tags only)"],
            "coverage_review": "Building, street-tree and park features are filtered by centroid against the official MassGIS Salem municipal polygon (TOWN_ID=258). The city building source TOWN_ID value is retained because it is inconsistent on some records. Roads are from the Salem municipal road service; the boundary controls the player walk area.",
    }
    boundary_output = {
        "schema_version": "salem-municipal-boundary-1.0",
        "city": "Salem, Massachusetts, USA",
        "source_crs": "EPSG:26986",
        "origin_source_m": origin,
        "source": boundary_record["source"],
        "attributes": boundary_record.get("attributes", {"TOWN": "SALEM", "TOWN_ID": 258}),
        "geometry": boundary_geometry,
    }
    (out / "boundary.json").write_text(json.dumps(boundary_output, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    (out / "manifest.json").write_text(json.dumps(out_manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps({"output": str(out.resolve()), "counts": source_counts, "cells": len(all_cells), "spawn_xz_m": spawn, "bounds_xz_m": out_manifest["world_bounds_xz_m"]}, indent=2))


if __name__ == "__main__":
    main()
