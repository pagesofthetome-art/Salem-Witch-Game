#!/usr/bin/env python3
"""Create a source-tracked, local-metre snapshot of Salem public GIS layers.

The script reads Salem GIS FeatureServer services and writes one JSON file per
256 m streaming cell. It requests only explicitly allowlisted public fields.
Geometry is requested in EPSG:26986, then translated to local metres around the
existing Salem Site projection anchor. The returned city layer may change;
the manifest records the capture time, source metadata, counts, and origin.
"""

from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import math
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path


TARGET_CRS = 26986
CELL_SIZE_M = 256.0
SITE_ORIGIN = {"easting": 249573.847, "northing": 918947.977}
USER_AGENT = "SalemWitchcraftGame-GIS-Snapshot/0.1 (public-data read-only)"

SOURCES = [
    {
        "key": "municipal_boundary",
        "kind": "boundary",
        "service": "https://services5.arcgis.com/MzDTvcMx2K6Svy8O/ArcGIS/rest/services/MAmunicipalities/FeatureServer",
        "layer_id": 0,
        "where": "TOWN_ID = 258",
        "fields": ["OBJECTID", "TOWN", "TOWN_ID"],
    },
    {
        "key": "buildings",
        "kind": "building",
        "service": "https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Building_Footprints/FeatureServer",
        "layer_id": 0,
        "fields": ["OBJECTID", "STRUCT_ID", "SOURCE", "SOURCETYPE", "SOURCEDATE", "AREA_SQ_FT", "LOCAL_ID", "TOWN_ID"],
    },
    {
        "key": "roads",
        "kind": "road",
        "service": "https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/SalemRoads/FeatureServer",
        "layer_id": 0,
        "fields": [
            "OBJECTID", "RoadInvent", "RoadSegmen", "StreetName", "FromStreet", "ToStreetNa",
            "AssignedLe", "NumberOfPe", "RightSidew", "LeftSidewa", "SurfaceWid",
            "Curbs", "SpeedLimit", "MedianType", "MedianWidt", "SurfaceTyp",
            "RouteType", "UrbanType", "StreetOper",
        ],
    },
    {
        "key": "street_trees",
        "kind": "tree",
        "service": "https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Salem_Street_Trees/FeatureServer",
        "layer_id": 0,
        "fields": ["OBJECTID", "St_Name", "Street_No", "Site_Type", "Tree_Name", "Sci_Name", "Wood_Cond", "Leaf_Cond", "DBH", "LastUpdate"],
    },
    {
        "key": "parks",
        "kind": "park",
        "service": "https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Salem_Parks_Details/FeatureServer",
        "layer_id": 1,
        "fields": ["OBJECTID_12", "OBJECTID", "Name", "Park_Name", "SiteName", "Type", "Acres", "PublicAccess"],
    },
]


def http_json(url: str, *, retries: int = 4) -> dict:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    delay = 0.7
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(request, timeout=45) as response:
                payload = json.loads(response.read().decode("utf-8"))
            if isinstance(payload, dict) and payload.get("error"):
                error = payload["error"]
                raise RuntimeError(f"ArcGIS error {error.get('code')}: {error.get('message')}")
            return payload
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError) as exc:
            if attempt + 1 >= retries:
                raise RuntimeError(f"Request failed after {retries} attempts: {url}\n{exc}") from exc
            time.sleep(delay)
            delay *= 2
    raise AssertionError("unreachable")


def http_json_post(url: str, params: dict, *, retries: int = 4) -> dict:
    data = urllib.parse.urlencode(params, doseq=True).encode("utf-8")
    request = urllib.request.Request(
        url,
        data=data,
        headers={"User-Agent": USER_AGENT, "Content-Type": "application/x-www-form-urlencoded"},
        method="POST",
    )
    delay = 0.7
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(request, timeout=45) as response:
                payload = json.loads(response.read().decode("utf-8"))
            if isinstance(payload, dict) and payload.get("error"):
                error = payload["error"]
                raise RuntimeError(f"ArcGIS error {error.get('code')}: {error.get('message')}")
            return payload
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError) as exc:
            if attempt + 1 >= retries:
                raise RuntimeError(f"POST query failed after {retries} attempts: {url}\n{exc}") from exc
            time.sleep(delay)
            delay *= 2
    raise AssertionError("unreachable")


def arcgis_url(base: str, params: dict) -> str:
    return base + "?" + urllib.parse.urlencode(params, doseq=True)


def get_source_features(source: dict, batch_size: int) -> tuple[list[dict], dict]:
    layer_url = f"{source['service']}/{source['layer_id']}"
    service_meta = http_json(source["service"] + "?f=pjson")
    layer_meta = http_json(layer_url + "?f=pjson")
    available = {field["name"].lower(): field["name"] for field in layer_meta.get("fields", [])}
    oid = layer_meta.get("objectIdField") or layer_meta.get("objectIdFieldName")
    if not oid:
        oid = next((field["name"] for field in layer_meta.get("fields", []) if field.get("type") == "esriFieldTypeOID"), None)
    if not oid:
        raise RuntimeError(f"No object ID field in {layer_url}")
    selected = [available[name.lower()] for name in source["fields"] if name.lower() in available]
    if oid.lower() not in {field.lower() for field in selected}:
        selected.insert(0, oid)

    ids_result = http_json(arcgis_url(layer_url + "/query", {
        "where": source.get("where", "1=1"), "returnIdsOnly": "true", "f": "json"
    }))
    ids = ids_result.get("objectIds") or []
    ids.sort()
    features: list[dict] = []
    batches = [ids[i:i + batch_size] for i in range(0, len(ids), batch_size)]
    for batch_number, batch in enumerate(batches, start=1):
        result = http_json_post(layer_url + "/query", {
            "objectIds": ",".join(map(str, batch)),
            "outFields": ",".join(selected),
            "returnGeometry": "true",
            "outSR": str(TARGET_CRS),
            "f": "json",
        })
        features.extend(result.get("features", []))
        print(f"{source['key']}: batch {batch_number}/{len(batches)} — {len(features)}/{len(ids)}", flush=True)
        time.sleep(0.08)

    metadata = {
        "key": source["key"],
        "kind": source["kind"],
        "service_url": source["service"],
        "layer_id": source["layer_id"],
        "layer_name": layer_meta.get("name"),
        "service_description": service_meta.get("serviceDescription") or layer_meta.get("description"),
        "copyright_text": layer_meta.get("copyrightText") or service_meta.get("copyrightText"),
        "source_spatial_reference": (layer_meta.get("extent") or {}).get("spatialReference"),
        "requested_output_crs": f"EPSG:{TARGET_CRS}",
        "object_id_field": oid,
        "selected_fields": selected,
        "record_count_reported": len(ids),
        "record_count_received": len(features),
        "capture_time_utc": dt.datetime.now(dt.timezone.utc).isoformat(),
    }
    if len(features) != len(ids):
        metadata["coverage_warning"] = "Returned feature count differs from object ID count; inspect service limits or missing geometries."
    return features, metadata


def coordinate_pairs(geometry: dict):
    if "x" in geometry and "y" in geometry:
        yield geometry["x"], geometry["y"]
    for group_name in ("rings", "paths"):
        for path in geometry.get(group_name, []):
            for coordinate in path:
                if len(coordinate) >= 2:
                    yield coordinate[0], coordinate[1]


def transformed_geometry(geometry: dict, origin_x: float, origin_y: float) -> dict:
    if "x" in geometry and "y" in geometry:
        return {"type": "Point", "coordinates": [round(geometry["x"] - origin_x, 2), round(geometry["y"] - origin_y, 2)]}
    if "rings" in geometry:
        return {
            "type": "Polygon",
            "coordinates": [[[round(p[0] - origin_x, 2), round(p[1] - origin_y, 2)] for p in ring] for ring in geometry["rings"]],
        }
    if "paths" in geometry:
        coordinates = [[[round(p[0] - origin_x, 2), round(p[1] - origin_y, 2)] for p in path] for path in geometry["paths"]]
        if len(coordinates) == 1:
            return {"type": "LineString", "coordinates": coordinates[0]}
        return {"type": "MultiLineString", "coordinates": coordinates}
    return {"type": "Unknown", "coordinates": []}


def feature_center(geometry: dict, origin_x: float, origin_y: float) -> tuple[float, float]:
    points = list(coordinate_pairs(geometry))
    if not points:
        return 0.0, 0.0
    return (sum(p[0] for p in points) / len(points) - origin_x,
            sum(p[1] for p in points) / len(points) - origin_y)


def inside_ring(x: float, y: float, ring: list[list[float]]) -> bool:
    inside = False
    for i, a in enumerate(ring):
        b = ring[i - 1]
        if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / ((b[1] - a[1]) or 1e-12) + a[0]:
            inside = not inside
    return inside


def inside_boundary(x: float, y: float, rings: list[list[list[float]]]) -> bool:
    inside = False
    for ring in rings:
        if inside_ring(x, y, ring):
            inside = not inside
    return inside


def cell_id(x: float, y: float, size_m: float) -> str:
    cx = math.floor(x / size_m)
    cy = math.floor(y / size_m)
    return f"CELL_X_{cx:+05d}_Y_{cy:+05d}"


def stable_key(kind: str, source_id: object) -> str:
    prefixes = {"building": "SAL-BLDG-CITYFP", "road": "SAL-ROAD-CITY", "tree": "SAL-TREE-CITY", "park": "SAL-PARK-CITY"}
    return f"{prefixes[kind]}-{source_id}"


def safe_attributes(attributes: dict, source: dict) -> dict:
    allowed = {name.lower() for name in source["fields"]}
    return {key: value for key, value in attributes.items() if key.lower() in allowed and value is not None}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("Salem_Witchcraft_Game/data/snapshot_2026-12-09"))
    parser.add_argument("--cell-size", type=float, default=CELL_SIZE_M)
    parser.add_argument("--batch-size", type=int, default=400)
    args = parser.parse_args()
    if args.batch_size < 1 or args.batch_size > 500:
        parser.error("--batch-size must be between 1 and 500")
    if args.cell_size < 32:
        parser.error("--cell-size must be at least 32 metres")

    captured = dt.datetime.now(dt.timezone.utc).isoformat()
    source_data = []
    for source in SOURCES:
        features, metadata = get_source_features(source, args.batch_size)
        source_data.append((source, features, metadata))

    boundary_features = next((features for source, features, _ in source_data if source["kind"] == "boundary"), [])
    if len(boundary_features) != 1:
        raise RuntimeError(f"Expected one Salem municipal boundary feature, received {len(boundary_features)}.")
    boundary_geometry = boundary_features[0].get("geometry") or {}
    boundary_rings = boundary_geometry.get("rings") or []
    extents = [coordinate for coordinate in coordinate_pairs(boundary_geometry)]
    if not extents:
        raise RuntimeError("The official Salem municipal boundary returned no polygon coordinates.")
    min_x, max_x = min(p[0] for p in extents), max(p[0] for p in extents)
    min_y, max_y = min(p[1] for p in extents), max(p[1] for p in extents)
    origin_x, origin_y = SITE_ORIGIN["easting"], SITE_ORIGIN["northing"]

    grouped: dict[str, list[dict]] = {}
    source_record_counts = {source["kind"]: len(features) for source, features, _ in source_data}
    counts = {"building": 0, "road": 0, "tree": 0, "park": 0}
    boundary_source = next(metadata for source, _, metadata in source_data if source["kind"] == "boundary")
    boundary_record = {
        "schema_version": "salem-municipal-boundary-1.0",
        "city": "Salem, Massachusetts, USA",
        "source_crs": f"EPSG:{TARGET_CRS}",
        "origin_source_m": {"easting": round(origin_x, 3), "northing": round(origin_y, 3)},
        "source": boundary_source,
        "attributes": boundary_features[0].get("attributes", {}),
        "geometry": transformed_geometry(boundary_geometry, origin_x, origin_y),
    }
    for source, features, metadata in source_data:
        if source["kind"] == "boundary":
            continue
        for feature in features:
            geometry = feature.get("geometry") or {}
            attrs = safe_attributes(feature.get("attributes") or {}, source)
            source_id = attrs.get(metadata["object_id_field"])
            if source_id is None:
                source_id = feature.get("attributes", {}).get(metadata["object_id_field"])
            if source_id is None or not geometry:
                continue
            center_x, center_y = feature_center(geometry, origin_x, origin_y)
            if source["kind"] == "building" and not inside_boundary(center_x + origin_x, center_y + origin_y, boundary_rings):
                continue
            record = {
                "id": stable_key(source["kind"], source_id),
                "kind": source["kind"],
                "source_layer": source["key"],
                "source_feature_id": source_id,
                "properties": attrs,
                "geometry": transformed_geometry(geometry, origin_x, origin_y),
                "center_local_m": [round(center_x, 2), round(center_y, 2)],
                "cell_id": cell_id(center_x, center_y, args.cell_size),
                "confidence": "source_geometry; vertical/detail attributes vary by layer",
            }
            grouped.setdefault(record["cell_id"], []).append(record)
            counts[source["kind"]] += 1

    args.output.mkdir(parents=True, exist_ok=True)
    (args.output / "municipal_boundary.json").write_text(json.dumps(boundary_record, separators=(",", ":")) + "\n", encoding="utf-8")
    cells_dir = args.output / "cells"
    cells_dir.mkdir(parents=True, exist_ok=True)
    for old in cells_dir.glob("*.json"):
        old.unlink()
    for name, cell_features in grouped.items():
        cell_features.sort(key=lambda feature: (feature["kind"], feature["id"]))
        payload = {
            "schema_version": "salem-cell-1.0",
            "cell_id": name,
            "cell_size_m": args.cell_size,
            "coordinate_system": "local metres; game X=east, Z=-north",
            "features": cell_features,
        }
        (cells_dir / f"{name}.json").write_text(json.dumps(payload, separators=(",", ":")) + "\n", encoding="utf-8")

    source_metadata = [metadata for _, _, metadata in source_data]
    manifest = {
        "schema_version": "salem-world-snapshot-1.0",
        "city": "Salem, Massachusetts, USA",
        "captured_at_utc": captured,
        "game_scale": "1 world unit = 1 metre",
        "source_output_crs": f"EPSG:{TARGET_CRS}",
        "world_coordinate_convention": "local_x=easting-origin_easting; local_z=-(northing-origin_northing)",
        "origin_source_m": {"easting": round(origin_x, 3), "northing": round(origin_y, 3)},
        "origin_policy": "frozen origin matching the Site renderer's Salem downtown projection anchor; retain for all future city data",
        "cell_size_m": args.cell_size,
        "municipal_boundary_path": "municipal_boundary.json",
        "municipal_boundary_source": boundary_source,
        "city_footprint_bbox_source_m": {"min_x": round(min_x, 3), "min_y": round(min_y, 3), "max_x": round(max_x, 3), "max_y": round(max_y, 3)},
        "cell_count": len(grouped),
        "feature_counts": counts,
        "source_record_counts": source_record_counts,
        "features_clipped_outside_municipal_boundary": source_record_counts.get("building", 0) - counts.get("building", 0),
        "feature_count_written": sum(map(len, grouped.values())),
        "cell_files": sorted(f"cells/{name}.json" for name in grouped),
        "sources": source_metadata,
        "known_limits": [
            "Building polygons are roofprints; the source does not give a verified ground-contact outline or height for every building.",
            "Building roofprint centroids are clipped to the official MassGIS Salem municipal boundary; source TOWN_ID values are retained because some records are inconsistent.",
            "The generalized municipal boundary is suitable as a city extent reference, not a property line or a detailed tidal/intertidal survey.",
            "Road centerlines and coded road attributes do not alone provide exact curb, pavement, sidewalk, or painted-marking geometry.",
            "Street-tree inventory coverage and maintenance dates need review.",
            "Interior layouts and per-building façade details require separate evidence and rights review.",
            "This snapshot is a dated source extract; refresh counts and geometry before a production release.",
        ],
    }
    encoded = json.dumps(manifest, indent=2, ensure_ascii=False) + "\n"
    (args.output / "manifest.json").write_text(encoded, encoding="utf-8")
    digest = hashlib.sha256(encoded.encode("utf-8")).hexdigest()
    (args.output / "manifest.sha256").write_text(f"{digest}  manifest.json\n", encoding="ascii")
    print(f"Snapshot written: {args.output.resolve()}")
    print(f"Features: {counts}; cells: {len(grouped)}; written: {manifest['feature_count_written']}")
    print(f"Origin EPSG:{TARGET_CRS}: E={origin_x:.3f}, N={origin_y:.3f}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
