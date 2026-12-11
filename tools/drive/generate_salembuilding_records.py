#!/usr/bin/env python3
"""Create one starter JSON record and working folder per building-index row."""

import argparse
import csv
import json
import re
import sys
from pathlib import Path


SAFE_COLUMNS = (
    "BuildingID", "FeatureID", "FeatureType", "SourceLayer", "SourceLayerID",
    "SourceFeatureID", "DisplayName", "StreetAddress", "ParcelID",
    "HistoricRecordID", "HistoricDesignation", "RecordedConstructionYear",
    "RecordedArchitecturalStyle", "HistoricSourceURL", "BuildingName", "FacadeReference",
    "PrimaryExteriorReferenceURL",
    "ReferenceRightsStatus", "StreetCellID", "District", "CenterLat_WGS84",
    "CenterLon_WGS84", "Latitude_WGS84", "Longitude_WGS84", "GeometryType",
    "PublicAccessStatus", "FloorplanSourceURL", "FloorplanRightsStatus",
    "ShellAssetID", "ShellAssetPath", "GameAssetID", "GameAssetPath",
    "ResearchNotes",
)


def value(row, name):
    for key, item in row.items():
        if key and key.strip().lower() == name.lower():
            return (item or "").strip()
    return ""


def safe_id(text):
    text = re.sub(r"[^A-Za-z0-9_-]+", "-", text.strip())
    text = re.sub(r"-+", "-", text).strip("-_")
    return text.upper()


def build_id(row):
    existing = value(row, "BuildingID") or value(row, "FeatureID")
    if existing:
        return safe_id(existing)
    source_id = value(row, "SourceFeatureID")
    source = value(row, "SourceLayerID") or value(row, "SourceLayer") or "GIS"
    if not source_id:
        raise ValueError("row has neither BuildingID/FeatureID nor SourceFeatureID")
    return f"SAL-BLDG-{safe_id(source)}-{safe_id(source_id)}"


def is_building(row):
    kind = value(row, "FeatureType").lower()
    return not kind or ("building" in kind and "comparison" not in kind)


def build_record(row, building_id):
    source_record = {column: value(row, column) for column in SAFE_COLUMNS if value(row, column)}
    lat = value(row, "CenterLat_WGS84") or value(row, "Latitude_WGS84")
    lon = value(row, "CenterLon_WGS84") or value(row, "Longitude_WGS84")
    source_layer = value(row, "SourceLayer")
    source_feature_id = value(row, "SourceFeatureID")
    return {
        "schema_version": "1.0",
        "building_id": building_id,
        "display_name": value(row, "DisplayName") or value(row, "BuildingName"),
        "address": value(row, "StreetAddress"),
        "status": {
            "record": "seeded_from_index",
            "footprint": "needs_geometry_snapshot_and_review",
            "exterior_model": "not_started",
            "interior_model": "not_started",
            "navigation": "not_started",
            "npc_package": "not_started",
        },
        "spatial": {
            "source_crs": "EPSG:4326",
            "game_crs": "EPSG:26986_then_local_origin",
            "scale_ratio": 1.0,
            "center_lat_wgs84": lat or None,
            "center_lon_wgs84": lon or None,
            "world_x_m": None,
            "world_y_m": None,
            "world_z_m": None,
            "footprint_geometry_ref": None,
            "cell_id": value(row, "StreetCellID"),
        },
        "source": {
            "layer": source_layer,
            "source_layer_id": value(row, "SourceLayerID"),
            "source_feature_id": source_feature_id,
            "parcel_id": value(row, "ParcelID"),
            "historic_record_id": value(row, "HistoricRecordID"),
            "historic_designation": value(row, "HistoricDesignation"),
            "recorded_construction_year": value(row, "RecordedConstructionYear"),
            "recorded_architectural_style": value(row, "RecordedArchitecturalStyle"),
            "historic_source_url": value(row, "HistoricSourceURL"),
            "floorplan_source_url": value(row, "FloorplanSourceURL"),
            "floorplan_rights_status": value(row, "FloorplanRightsStatus") or "unreviewed",
            "source_record": source_record,
        },
        "exterior": {
            "primary_reference_url": value(row, "PrimaryExteriorReferenceURL") or value(row, "FacadeReference") or None,
            "reference_rights_status": value(row, "ReferenceRightsStatus") or "unreviewed",
            "selected_shell_asset_id": value(row, "ShellAssetID") or value(row, "GameAssetID"),
            "source_blend_path": None,
            "game_glb_path": value(row, "ShellAssetPath") or value(row, "GameAssetPath") or None,
            "building_specific_model": False,
            "lod_paths": [],
        },
        "interior": {
            "status": "not_started",
            "verified_plan": False,
            "model_path": None,
            "walkable": False,
            "entrances": [],
            "room_navmesh_path": None,
        },
        "navigation": {
            "public_entry_points": [],
            "npc_waypoints": [],
            "navmesh_path": None,
            "pathwork_status": "not_started",
        },
        "npc_schedule_package": None,
        "research_notes": value(row, "ResearchNotes"),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source_csv", type=Path, help="Reviewed citywide building index CSV")
    parser.add_argument("output_dir", type=Path, help="Directory to create per-building records in")
    parser.add_argument("--overwrite", action="store_true", help="Replace existing building.json records")
    args = parser.parse_args()

    with args.source_csv.open("r", newline="", encoding="utf-8-sig") as stream:
        rows = list(csv.DictReader(stream))
    if not rows:
        print("Input CSV has no data rows.", file=sys.stderr)
        return 2

    records = []
    seen = set()
    for line_number, row in enumerate(rows, start=2):
        if not is_building(row):
            continue
        try:
            building_id = build_id(row)
        except ValueError as error:
            raise SystemExit(f"CSV row {line_number}: {error}")
        if not building_id:
            raise SystemExit(f"CSV row {line_number}: resulting BuildingID is empty")
        if building_id in seen:
            raise SystemExit(f"CSV row {line_number}: duplicate BuildingID {building_id}")
        seen.add(building_id)
        grouping = safe_id(value(row, "StreetCellID") or value(row, "District")) or "UNASSIGNED_CELL"
        records.append((building_id, grouping, build_record(row, building_id)))

    if not records:
        print("No building rows found; no files created.", file=sys.stderr)
        return 2

    args.output_dir.mkdir(parents=True, exist_ok=True)
    written = 0
    skipped = 0
    for building_id, grouping, record in records:
        building_dir = args.output_dir / grouping / building_id
        record_path = building_dir / "building.json"
        if record_path.exists() and not args.overwrite:
            skipped += 1
            continue
        building_dir.mkdir(parents=True, exist_ok=True)
        for subdir in ("references/exterior", "references/interior", "model/source", "model/export", "interior", "navigation"):
            (building_dir / subdir).mkdir(parents=True, exist_ok=True)
        temp_path = record_path.with_suffix(".json.tmp")
        temp_path.write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        temp_path.replace(record_path)
        written += 1

    print(f"Building rows: {len(records)}; records written: {written}; existing records skipped: {skipped}.")
    print(f"Output: {args.output_dir.resolve()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
