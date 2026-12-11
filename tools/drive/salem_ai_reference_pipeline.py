#!/usr/bin/env python3
"""Build a Salem, Massachusetts street/address reference and AI capture queue.

Uses public City of Salem ArcGIS feature services. No API key or third-party
image download is required. Outputs are designed for an AI-assisted world-map
workflow and can be regenerated when the city layers change.
"""

from __future__ import annotations

import argparse
import csv
import json
import math
import re
import sys
import time
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen


CITY_GIS_ROOT = "https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services"
ADDRESS_LAYER = f"{CITY_GIS_ROOT}/FullAddress/FeatureServer/98"
ROAD_LAYER = f"{CITY_GIS_ROOT}/SalemRoads/FeatureServer/0"
PARK_LAYER = f"{CITY_GIS_ROOT}/Salem_Parks/FeatureServer/0"
PARKING_LAYER = f"{CITY_GIS_ROOT}/City_Parking_Lots/FeatureServer/37"
NEIGHBORHOOD_LAYER = f"{CITY_GIS_ROOT}/Salem_Neighborhoods/FeatureServer/0"
TREE_LAYER = f"{CITY_GIS_ROOT}/Salem_Street_Trees/FeatureServer/0"

EXISTING_PHOTO_MODULE = {
    "id": "1TX0eXoTLY_lo0W1BkK2P-0bfDMXZvN7J",
    "url": "https://drive.google.com/file/d/1TX0eXoTLY_lo0W1BkK2P-0bfDMXZvN7J/view?usp=drivesdk",
    "folder_url": "https://drive.google.com/drive/folders/1e6VAVLZHhBVtNP9YRGmr9_fyjBJ8unPD",
    "reported_photo_count": 111,
}

OUTPUT_INDEX = "Salem_Street_Address_Index.md"
OUTPUT_QUEUE = "Salem_Street_Photo_Queue.csv"
OUTPUT_MODULE = "Salem_Street_Reference_Module.json"


def request_json(url: str, params: dict[str, Any] | None = None, attempts: int = 4) -> dict[str, Any]:
    full_url = url if not params else f"{url}?{urlencode(params)}"
    request = Request(full_url, headers={"User-Agent": "Salem-Witchcraft-Game-reference-pipeline/1.0"})
    last_error: Exception | None = None
    for attempt in range(attempts):
        try:
            with urlopen(request, timeout=45) as response:
                payload = json.loads(response.read().decode("utf-8"))
            if "error" in payload:
                raise RuntimeError(f"ArcGIS error from {url}: {payload['error']}")
            return payload
        except (HTTPError, URLError, TimeoutError, json.JSONDecodeError, RuntimeError) as exc:
            last_error = exc
            if attempt + 1 < attempts:
                time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"Could not read {full_url}: {last_error}")


def fetch_layer(layer_url: str, fields: list[str], page_size: int) -> list[dict[str, Any]]:
    """Fetch a complete layer using stable ObjectID-ordered pagination."""
    features: list[dict[str, Any]] = []
    offset = 0
    while True:
        page = request_json(
            f"{layer_url}/query",
            {
                "where": "1=1",
                "outFields": ",".join(fields),
                "returnGeometry": "true",
                "outSR": "4326",
                "orderByFields": "OBJECTID ASC",
                "resultOffset": offset,
                "resultRecordCount": page_size,
                "f": "json",
            },
        )
        batch = page.get("features", [])
        if not batch:
            break
        features.extend(batch)
        offset += len(batch)
        print(f"Fetched {len(features):,} features from {layer_url.rsplit('/', 1)[-1]}…", file=sys.stderr)
        if len(batch) < page_size and not page.get("exceededTransferLimit"):
            break
    return features


def clean_xy(point: list[float] | tuple[float, ...]) -> list[float]:
    return [float(point[0]), float(point[1])]


def clean_paths(geometry: dict[str, Any] | None) -> list[list[list[float]]]:
    if not geometry:
        return []
    paths = geometry.get("paths") or geometry.get("curvePaths") or []
    result = []
    for path in paths:
        line = [clean_xy(p) for p in path if isinstance(p, (list, tuple)) and len(p) >= 2]
        if len(line) >= 2:
            result.append(line)
    return result


def clean_rings(geometry: dict[str, Any] | None) -> list[list[list[float]]]:
    if not geometry:
        return []
    rings = geometry.get("rings") or geometry.get("curveRings") or []
    result = []
    for ring in rings:
        cleaned = [clean_xy(p) for p in ring if isinstance(p, (list, tuple)) and len(p) >= 2]
        if len(cleaned) >= 3:
            result.append(cleaned)
    return result


def clean_point(geometry: dict[str, Any] | None) -> tuple[float, float] | None:
    if not geometry or geometry.get("x") is None or geometry.get("y") is None:
        return None
    return float(geometry["x"]), float(geometry["y"])


def normalized_name(value: str | None) -> str:
    value = (value or "").strip().upper()
    value = re.sub(r"[.,]+", "", value)
    return re.sub(r"\s+", " ", value)


def expanded_street_tokens(value: str) -> tuple[str, ...]:
    aliases = {
        "MT": "MOUNT", "MNT": "MOUNT",
        "NO": "NORTH", "SO": "SOUTH", "EA": "EAST", "WE": "WEST",
        "ST": "STREET", "RD": "ROAD", "AVE": "AVENUE", "AV": "AVENUE",
        "BLVD": "BOULEVARD", "DR": "DRIVE", "LN": "LANE", "CT": "COURT",
        "PL": "PLACE", "TER": "TERRACE", "CIR": "CIRCLE", "SQ": "SQUARE",
        "PKWY": "PARKWAY", "HWY": "HIGHWAY",
    }
    tokens = re.sub(r"[.,]", "", value.upper()).split()
    return tuple(aliases.get(token, token) for token in tokens)


def parse_address_label(raw_value: str | None, road_names: Iterable[str] = ()) -> tuple[str, str, str]:
    """Parse a city label, preferring an exact suffix match to a road-layer name.

    Some source labels include half-addresses, rear/lot markers, and address ranges
    (for example `1/2 ADAMS STREET` or `1 - 3 LUSSIER STREET`). Matching the
    known street suffix first avoids turning those number fragments into street
    names in the index.
    """
    raw = raw_value or ""
    compact = re.sub(r"\s+", " ", raw.strip())
    raw_upper = compact.upper()
    road_counts = Counter(re.sub(r"\s+", " ", name.strip()) for name in road_names if name and name.strip())
    candidates = sorted(road_counts, key=lambda name: (-len(name), -road_counts[name], name.casefold()))
    for road_name in candidates:
        if raw_upper == road_name.upper():
            return "", road_name, compact
        if raw_upper.endswith(" " + road_name.upper()):
            prefix = compact[: -(len(road_name) + 1)].strip()
            if prefix:
                # Keep number/range/rear markers together in the source address.
                if re.match(r"^(?:REAR|FRONT|SIDE|LOT|UNIT|BLDG)\b", prefix, re.I):
                    number = ""
                elif re.match(r"^[\d-]", prefix):
                    number = re.sub(r"\s+", " ", prefix)
                else:
                    number = ""
            else:
                number = ""
            return number, road_name, compact
    raw_tokens = compact.split()
    expanded_raw = expanded_street_tokens(compact)
    for road_name in candidates:
        road_tokens = re.sub(r"\s+", " ", road_name.strip()).split()
        expanded_road = expanded_street_tokens(road_name)
        if len(expanded_raw) < len(expanded_road) or expanded_raw[-len(expanded_road):] != expanded_road:
            continue
        prefix = " ".join(raw_tokens[:-len(road_tokens)]).strip()
        if prefix and re.match(r"^(?:REAR|FRONT|SIDE|LOT|UNIT|BLDG)\b", prefix, re.I):
            number = ""
        elif prefix and re.match(r"^[\d-]", prefix):
            number = re.sub(r"\s+", " ", prefix)
        else:
            number = ""
        return number, road_name, compact
    # City labels use the padding between the number and street as a delimiter.
    match = re.match(r"^(.*?)[ \t]{2,}(\S.*?)\s*$", raw)
    if match:
        number = re.sub(r"\s+", " ", match.group(1).strip())
        street = re.sub(r"\s+", " ", match.group(2).strip())
        if street:
            return number, street, raw.strip()
    compact = re.sub(r"\s+", " ", raw.strip())
    match = re.match(r"^(\d+[A-Z]?(?:[-/]\d+[A-Z]?)?(?:\s+\d+[A-Z]?)?)\s+(.+)$", compact, re.I)
    if match:
        return match.group(1).strip(), match.group(2).strip(), compact
    # Rear, lot, parcel, and other non-numbered records stay visible as source labels.
    return "", compact, compact


def natural_key(value: str) -> list[Any]:
    return [int(part) if part.isdigit() else part.casefold() for part in re.split(r"(\d+)", value)]


def slug(value: str, limit: int = 28) -> str:
    value = re.sub(r"[^a-z0-9]+", "-", value.casefold()).strip("-")
    return (value[:limit].strip("-") or "unnamed")


def maps_url(lat: float | None, lon: float | None, action: str, address: str = "") -> str:
    if lat is None or lon is None:
        from urllib.parse import quote
        query = quote(f"{address}, Salem, MA")
        return f"https://www.google.com/maps/search/?api=1&query={query}"
    lat_text, lon_text = f"{lat:.7f}", f"{lon:.7f}"
    if action == "streetview":
        return f"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint={lat_text}%2C{lon_text}"
    return f"https://www.google.com/maps/@?api=1&map_action=map&center={lat_text}%2C{lon_text}&zoom=19&basemap=satellite"


def haversine_m(a: list[float], b: list[float]) -> float:
    radius = 6371008.8
    lon1, lat1, lon2, lat2 = map(math.radians, [a[0], a[1], b[0], b[1]])
    dlon, dlat = lon2 - lon1, lat2 - lat1
    h = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    return 2 * radius * math.asin(math.sqrt(h))


def interpolate(a: list[float], b: list[float], fraction: float) -> list[float]:
    return [a[0] + (b[0] - a[0]) * fraction, a[1] + (b[1] - a[1]) * fraction]


def sample_polyline(path: list[list[float]], spacing_m: float) -> list[list[float]]:
    if len(path) < 2:
        return []
    lengths = [haversine_m(path[i], path[i + 1]) for i in range(len(path) - 1)]
    total = sum(lengths)
    if total <= 0:
        return [path[0]]
    distances = [spacing_m / 2]
    while distances[-1] < total:
        distances.append(distances[-1] + spacing_m)
    if len(distances) > 1 and distances[-1] >= total:
        distances.pop()
    if not distances or (len(distances) == 1 and distances[0] >= total):
        distances = [total / 2]
    samples: list[list[float]] = []
    for target in distances:
        walked = 0.0
        for index, segment_len in enumerate(lengths):
            if walked + segment_len >= target:
                frac = 0.0 if segment_len == 0 else (target - walked) / segment_len
                samples.append(interpolate(path[index], path[index + 1], min(1.0, max(0.0, frac))))
                break
            walked += segment_len
    return samples or [interpolate(path[0], path[-1], 0.5)]


def polygon_centroid(rings: list[list[list[float]]]) -> tuple[float, float] | None:
    if not rings:
        return None
    ring = rings[0]
    area_twice = cx = cy = 0.0
    for index, current in enumerate(ring):
        nxt = ring[(index + 1) % len(ring)]
        cross = current[0] * nxt[1] - nxt[0] * current[1]
        area_twice += cross
        cx += (current[0] + nxt[0]) * cross
        cy += (current[1] + nxt[1]) * cross
    if abs(area_twice) < 1e-14:
        return sum(p[0] for p in ring) / len(ring), sum(p[1] for p in ring) / len(ring)
    return cx / (3 * area_twice), cy / (3 * area_twice)


def feature_attributes(feature: dict[str, Any]) -> dict[str, Any]:
    return feature.get("attributes", {})


def street_sort_key(value: str) -> tuple[str, str]:
    return (normalized_name(value), value.casefold())


def build_street_inventory(
    addresses: list[dict[str, Any]], roads: list[dict[str, Any]], road_names: Iterable[str]
) -> tuple[dict[str, dict[str, Any]], list[dict[str, Any]]]:
    streets: dict[str, dict[str, Any]] = {}
    address_rows: list[dict[str, Any]] = []
    for feature in addresses:
        attrs = feature_attributes(feature)
        number, street, raw = parse_address_label(attrs.get("fullstreet"), road_names)
        street = street or "[Unparsed Street]"
        key = normalized_name(street)
        entry = streets.setdefault(key, {"street_name": street, "addresses": {}, "road_segment_ids": []})
        label = number if number else f"[no number] {raw or street}"
        identity = (normalized_name(number), normalized_name(street), normalized_name(raw) if not number else "")
        entry["addresses"].setdefault(identity, {"label": label, "number": number, "raw": raw, "source_ids": []})["source_ids"].append(attrs.get("OBJECTID"))
        point = clean_point(feature.get("geometry"))
        record = {
            "source_id": attrs.get("OBJECTID"),
            "raw_label": raw,
            "number": number,
            "street_name": street,
            "latitude": point[1] if point else None,
            "longitude": point[0] if point else None,
            "display_address": f"{number} {street}, Salem, MA".strip() if number else f"{raw or street}, Salem, MA",
        }
        address_rows.append(record)
    for feature in roads:
        attrs = feature_attributes(feature)
        street = re.sub(r"\s+", " ", (attrs.get("StreetName") or "").strip())
        if not street:
            continue
        key = normalized_name(street)
        entry = streets.setdefault(key, {"street_name": street, "addresses": {}, "road_segment_ids": []})
        entry["road_segment_ids"].append(attrs.get("OBJECTID"))
    return streets, address_rows


def public_space_records(features: list[dict[str, Any]]) -> list[dict[str, Any]]:
    records = []
    for feature in features:
        attrs = feature_attributes(feature)
        rings = clean_rings(feature.get("geometry"))
        center = polygon_centroid(rings)
        flags = {key: attrs.get(key) for key in ("Open_Fld", "Playground", "Wlk_path", "garden", "beach", "boat_ln", "gazebo", "picnic", "restroom", "stage", "water_foun", "dog_off", "Tennis", "Soccer", "Swim") if key in attrs}
        records.append({
            "source_id": attrs.get("OBJECTID"),
            "name": attrs.get("Name") or attrs.get("Name_1") or "Unnamed public open space",
            "address": attrs.get("Address") or attrs.get("Address__1"),
            "features": flags,
            "geometry": {"type": "Polygon", "coordinates": rings},
            "center": {"longitude": center[0], "latitude": center[1]} if center else None,
        })
    return records


def parking_records(features: list[dict[str, Any]]) -> list[dict[str, Any]]:
    records = []
    for feature in features:
        attrs = feature_attributes(feature)
        rings = clean_rings(feature.get("geometry"))
        center = polygon_centroid(rings)
        # Deliberately omit lot/business names; preserve only generic public-lot attributes.
        records.append({
            "source_id": attrs.get("OBJECTID"),
            "label": f"Municipal parking lot {attrs.get('OBJECTID')}",
            "rate_class": attrs.get("Type"),
            "geometry": {"type": "Polygon", "coordinates": rings},
            "center": {"longitude": center[0], "latitude": center[1]} if center else None,
        })
    return records


def neighborhood_records(features: list[dict[str, Any]]) -> list[dict[str, Any]]:
    records = []
    for feature in features:
        attrs = feature_attributes(feature)
        records.append({
            "source_id": attrs.get("OBJECTID") or attrs.get("FID"),
            "name": attrs.get("NAME") or "Unnamed neighborhood",
            "geometry": {"type": "Polygon", "coordinates": clean_rings(feature.get("geometry"))},
        })
    return records


def tree_records(features: list[dict[str, Any]]) -> list[dict[str, Any]]:
    records = []
    for feature in features:
        attrs = feature_attributes(feature)
        point = clean_point(feature.get("geometry"))
        records.append({
            "source_id": attrs.get("OBJECTID"),
            "street_name": attrs.get("St_Name"),
            "street_number": attrs.get("Street_No"),
            "common_name": attrs.get("Tree_Name"),
            "scientific_name": attrs.get("Sci_Name"),
            "diameter_breast_height_in": attrs.get("DBH"),
            "wood_condition": attrs.get("Wood_Cond"),
            "leaf_condition": attrs.get("Leaf_Cond"),
            "site_type": attrs.get("Site_Type"),
            "sidewalk_material": attrs.get("SW_Mat"),
            "longitude": point[0] if point else None,
            "latitude": point[1] if point else None,
        })
    return records


def road_records(features: list[dict[str, Any]]) -> list[dict[str, Any]]:
    records = []
    keep_fields = ("StreetName", "RoadInvent", "CRN", "StreetOper", "FacilityTy", "Functional", "NumberOfPe", "RightSidew", "LeftSidewa", "Curbs", "SurfaceTyp", "SurfaceWid", "RightOfWay", "SpeedLimit", "Jurisdicti")
    for feature in features:
        attrs = feature_attributes(feature)
        paths = clean_paths(feature.get("geometry"))
        records.append({
            "source_id": attrs.get("OBJECTID"),
            "street_name": attrs.get("StreetName") or "",
            "road_attributes": {key: attrs.get(key) for key in keep_fields if key in attrs},
            "geometry": {"type": "MultiLineString", "coordinates": paths},
        })
    return records


def build_photo_tasks(
    address_rows: list[dict[str, Any]],
    road_data: list[dict[str, Any]],
    parks: list[dict[str, Any]],
    parking: list[dict[str, Any]],
    street_sample_m: float,
    address_batch_size: int,
) -> list[dict[str, Any]]:
    tasks: list[dict[str, Any]] = []
    counters: dict[tuple[str, str], int] = defaultdict(int)
    address_order = sorted(address_rows, key=lambda r: (street_sort_key(r["street_name"]), natural_key(r["number"] or r["raw_label"]), int(r["source_id"] or 0)))
    for row in address_order:
        street = row["street_name"]
        group = slug(street)
        counters[("address", group)] += 1
        batch_num = math.ceil(counters[("address", group)] / address_batch_size)
        lat, lon = row["latitude"], row["longitude"]
        tasks.append({
            "task_id": f"addr-{row['source_id']}",
            "task_type": "address-frontage",
            "street": street,
            "address": row["display_address"],
            "source_feature_id": row["source_id"],
            "latitude": lat,
            "longitude": lon,
            "map_link": maps_url(lat, lon, "map", row["display_address"]),
            "street_view_link": maps_url(lat, lon, "streetview", row["display_address"]),
            "aerial_link": maps_url(lat, lon, "aerial", row["display_address"]),
            "batch_id": f"ADDR-{group}-{batch_num:03d}",
            "review_status": "planned",
            "photo_drive_id": "",
            "labels_json": "",
            "notes": "Use panorama as nearest-viewpoint evidence; check the visible address and frontage before labeling.",
        })

    road_counts: dict[str, int] = defaultdict(int)
    for road in road_data:
        paths = road["geometry"]["coordinates"]
        for part_no, path in enumerate(paths, start=1):
            for sample_no, point in enumerate(sample_polyline(path, street_sample_m), start=1):
                street = road["street_name"] or "Unlabeled road segment"
                group = slug(street)
                road_counts[group] += 1
                lat, lon = point[1], point[0]
                tasks.append({
                    "task_id": f"road-{road['source_id']}-{part_no}-{sample_no}",
                    "task_type": "road-segment",
                    "street": street,
                    "address": "",
                    "source_feature_id": road["source_id"],
                    "latitude": lat,
                    "longitude": lon,
                    "map_link": maps_url(lat, lon, "map"),
                    "street_view_link": maps_url(lat, lon, "streetview"),
                    "aerial_link": maps_url(lat, lon, "aerial"),
                    "batch_id": f"ROAD-{group}-{road_counts[group]:03d}",
                    "review_status": "planned",
                    "photo_drive_id": "",
                    "labels_json": "",
                    "notes": f"Road centerline sample; approximate spacing {street_sample_m:.0f} m. Inspect pavement, curb, sidewalk, drainage, poles, and public-facing clutter.",
                })

    for park in parks:
        center = park.get("center") or {}
        lat, lon = center.get("latitude"), center.get("longitude")
        label = park.get("name") or "Unnamed public open space"
        tasks.append({
            "task_id": f"park-{park['source_id']}",
            "task_type": "public-space",
            "street": label,
            "address": park.get("address") or "",
            "source_feature_id": park["source_id"],
            "latitude": lat,
            "longitude": lon,
            "map_link": maps_url(lat, lon, "map", label),
            "street_view_link": maps_url(lat, lon, "streetview", label),
            "aerial_link": maps_url(lat, lon, "aerial", label),
            "batch_id": f"SPACE-PARK-{int(park['source_id'] or 0):03d}",
            "review_status": "planned",
            "photo_drive_id": "",
            "labels_json": "",
            "notes": "Review paths, lawns, trees, fences, seating, playground/sport fixtures, signs, entrances, lighting, and edges against the polygon.",
        })
    for lot in parking:
        center = lot.get("center") or {}
        lat, lon = center.get("latitude"), center.get("longitude")
        tasks.append({
            "task_id": f"parking-{lot['source_id']}",
            "task_type": "public-parking",
            "street": lot["label"],
            "address": "",
            "source_feature_id": lot["source_id"],
            "latitude": lat,
            "longitude": lon,
            "map_link": maps_url(lat, lon, "map", lot["label"]),
            "street_view_link": maps_url(lat, lon, "streetview", lot["label"]),
            "aerial_link": maps_url(lat, lon, "aerial", lot["label"]),
            "batch_id": f"SPACE-LOT-{int(lot['source_id'] or 0):03d}",
            "review_status": "planned",
            "photo_drive_id": "",
            "labels_json": "",
            "notes": "Record lot outline, pavement, stalls, entrances, lights, payment/sign structures, edges, vegetation, and pedestrian links; do not transcribe business names.",
        })
    return tasks


def render_address_index(
    streets: dict[str, dict[str, Any]],
    address_rows: list[dict[str, Any]],
    road_data: list[dict[str, Any]],
    parks: list[dict[str, Any]],
    parking: list[dict[str, Any]],
    neighborhoods: list[dict[str, Any]],
    trees: list[dict[str, Any]],
) -> str:
    generated = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    unique_addresses = sum(len(value["addresses"]) for value in streets.values())
    road_only = [value["street_name"] for value in streets.values() if value["road_segment_ids"] and not value["addresses"]]
    address_only = [value["street_name"] for value in streets.values() if value["addresses"] and not value["road_segment_ids"]]
    lines = [
        "# Salem, Massachusetts — Street and Address Index",
        "",
        f"Generated from Salem public GIS services on **{generated}**.",
        "",
        "This is a generated, address-by-address source index for the Salem Witchcraft Game’s walkable Salem map. It keeps real street names as source labels for now. The `game_alias` field in the JSON module is left unset so street renaming can be decided later. No business names are included.",
        "",
        "## Coverage snapshot",
        "",
        f"- **Address point records:** {len(address_rows):,}",
        f"- **Unique address labels:** {unique_addresses:,}",
        f"- **Named streets and road labels in combined index:** {len(streets):,}",
        f"- **City road centerline segments:** {len(road_data):,}",
        f"- **Public park/open-space polygons:** {len(parks):,}",
        f"- **Municipal parking-lot polygons:** {len(parking):,}",
        f"- **Neighborhood polygons:** {len(neighborhoods):,}",
        f"- **Street-tree point records:** {len(trees):,}",
        "",
        "Counts are current responses from the cited services at generation time. The address service’s single `fullstreet` field is preserved as the raw source label in the JSON and CSV; address parsing is for grouping only.",
        "",
        "## Sources and scope",
        "",
        f"- City of Salem address points: [{ADDRESS_LAYER}](<{ADDRESS_LAYER}>) — address point source IDs, source labels, and point coordinates.",
        f"- City of Salem road inventory: [{ROAD_LAYER}](<{ROAD_LAYER}>) — road centerlines and available roadway/sidewalk attributes. Its layer metadata reports a 2021 edit timestamp, so validate edge changes against the current City GIS map and the newer [MassGIS Roads dataset](https://www.mass.gov/info-details/massgis-data-massgis-roads).",
        f"- City parks/open space: [{PARK_LAYER}](<{PARK_LAYER}>); municipal parking lots: [{PARKING_LAYER}](<{PARKING_LAYER}>).",
        f"- Salem neighborhoods: [{NEIGHBORHOOD_LAYER}](<{NEIGHBORHOOD_LAYER}>); street trees: [{TREE_LAYER}](<{TREE_LAYER}>).",
        "- Salem GIS & Maps: [city GIS page](https://www.salemma.gov/gis-and-maps) and its interactive GIS map / Street Index Map.",
        "- MassGIS Basic Address Points: [state dataset notes](https://www.mass.gov/info-details/massgis-data-master-address-data-basic-address-points). MassGIS documents that these address point products are updated continually and that point geometry often represents building centroids, with other points at assessor parcel centroids.",
        "- MassGIS address products are useful for a second-pass cross-check: [Basic Address List](https://www.mass.gov/info-details/massgis-data-master-address-data-basic-address-list) and [Master Address Data overview](https://www.mass.gov/info-details/massgis-data-master-address-data).",
        "",
        "The City address layer is used as the current point-level inventory. The road list is unioned with address street labels so road segments with no civic-address points remain in the inventory. Separate public-space layers cover parks and municipal lots; trees are supplemental placement references.",
        "",
        f"The earlier photo module remains separate and unchanged: [111-photo Salem Street Photo Reference Module](<{EXISTING_PHOTO_MODULE['url']}>). Its Drive IDs remain the asset keys when later photo labels are merged.",
        "",
        "## Street overview",
        "",
        "| Street / source label | Road segments | Address point rows | Unique address labels |",
        "|---|---:|---:|---:|",
    ]
    for key, entry in sorted(streets.items(), key=lambda item: street_sort_key(item[1]["street_name"])):
        lines.append(f"| {entry['street_name'].replace('|', '\\|')} | {len(entry['road_segment_ids']):,} | {sum(len(x['source_ids']) for x in entry['addresses'].values()):,} | {len(entry['addresses']):,} |")
    lines += ["", "## Address list by street", "", "Numbers and labels below come from the city’s address service. A label in square brackets means the source row has no civic number in its source field. Duplicate point records share one displayed address label; every source record and coordinate remains in the module JSON and photo queue.", ""]
    for key, entry in sorted(streets.items(), key=lambda item: street_sort_key(item[1]["street_name"])):
        if not entry["addresses"]:
            lines.append(f"### {entry['street_name']} — no address points in this source")
            lines.append("")
            continue
        lines.append(f"### {entry['street_name']} — {len(entry['addresses']):,} address labels; {len(entry['road_segment_ids']):,} road segments")
        values = sorted((item["label"] for item in entry["addresses"].values()), key=natural_key)
        for start in range(0, len(values), 50):
            lines.append(", ".join(f"`{value.replace('`', '')}`" for value in values[start:start + 50]))
        lines.append("")
    lines += [
        "## Public spaces and municipal parking",
        "",
        "### Parks and open spaces",
        "",
    ]
    for park in sorted(parks, key=lambda p: (p.get("name") or "").casefold()):
        lines.append(f"- **{park['name']}**" + (f" — {park['address']}" if park.get("address") else "") + f" (source feature `{park['source_id']}`)")
    lines += ["", "### Municipal parking lots", ""]
    for lot in sorted(parking, key=lambda p: int(p.get("source_id") or 0)):
        lines.append(f"- Municipal parking lot `{lot['source_id']}` (source polygon; label intentionally generic)")
    lines += ["", "## Address-only labels and road-only labels", ""]
    lines.append("Road-only labels: " + (", ".join(sorted(road_only, key=street_sort_key)) if road_only else "none"))
    lines.append("")
    lines.append("Address-only labels: " + (", ".join(sorted(address_only, key=street_sort_key)) if address_only else "none"))
    lines += [
        "",
        "## Map capture status",
        "",
        f"The companion `{OUTPUT_QUEUE}` contains one review task for every address point, road-centerline samples at the configured spacing, each park/open-space polygon, and each municipal parking lot. Every spatial task has a Google Maps Street View panorama link and a satellite-map link. These open the nearest available imagery for human/AI review; they do not certify imagery coverage or date.",
        "",
        "## Accuracy notes",
        "",
        "- The index is an inventory, not an assessor, ownership, or occupancy dataset. Owner names and business names are not requested or exported.",
        "- A City address point can sit at a building or parcel center rather than the sidewalk. Use the nearest panorama only to review the frontage, then verify that the visible scene matches the address.",
        "- City road centerlines provide street shape, not a complete game-ready pedestrian graph. Keep sidewalks, crossings, stairs, plazas, dead ends, access gates, and private paths as separate map features when verified.",
        "- Aerial and Street View imagery can differ in capture date. Preserve each image’s own timestamp when one is visible; do not infer current conditions from imagery alone.",
        "- Capture and label public-facing exteriors and public spaces. Do not add business names, logos, resident names, or private interior details to the playable world.",
        "",
    ]
    return "\n".join(lines)


def write_csv(path: Path, tasks: list[dict[str, Any]]) -> None:
    fields = ["task_id", "task_type", "street", "address", "source_feature_id", "latitude", "longitude", "map_link", "street_view_link", "aerial_link", "batch_id", "review_status", "photo_drive_id", "labels_json", "notes"]
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(tasks)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=Path("."), help="directory for generated module, Markdown, and CSV")
    parser.add_argument("--page-size", type=int, default=1000, help="ArcGIS page size; actual layer max-record limits still apply")
    parser.add_argument("--street-sample-m", type=float, default=60.0, help="approximate spacing between road panorama review points")
    parser.add_argument("--address-batch-size", type=int, default=25, help="address tasks per street batch")
    args = parser.parse_args()
    args.output_dir.mkdir(parents=True, exist_ok=True)

    requests = {
        "addresses": (ADDRESS_LAYER, ["OBJECTID", "fullstreet"]),
        "roads": (ROAD_LAYER, ["OBJECTID", "StreetName", "RoadInvent", "CRN", "StreetOper", "FacilityTy", "Functional", "NumberOfPe", "RightSidew", "LeftSidewa", "Curbs", "SurfaceTyp", "SurfaceWid", "RightOfWay", "SpeedLimit", "Jurisdicti"]),
        "parks": (PARK_LAYER, ["OBJECTID", "Name", "Name_1", "Address", "Address__1", "Open_Fld", "Playground", "Wlk_path", "garden", "beach", "boat_ln", "gazebo", "picnic", "restroom", "stage", "water_foun", "dog_off", "Tennis", "Soccer", "Swim"]),
        "parking": (PARKING_LAYER, ["OBJECTID", "Type"]),
        "neighborhoods": (NEIGHBORHOOD_LAYER, ["OBJECTID", "FID", "NAME"]),
        "trees": (TREE_LAYER, ["OBJECTID", "St_Name", "Street_No", "Tree_Name", "Sci_Name", "DBH", "Wood_Cond", "Leaf_Cond", "Site_Type", "SW_Mat", "LastUpdate"]),
    }
    raw: dict[str, list[dict[str, Any]]] = {}
    for name, (layer, fields) in requests.items():
        print(f"Reading {name}…", file=sys.stderr)
        raw[name] = fetch_layer(layer, fields, max(1, min(args.page_size, 2000)))

    road_names = [
        re.sub(r"\s+", " ", (feature_attributes(feature).get("StreetName") or "").strip())
        for feature in raw["roads"]
        if feature_attributes(feature).get("StreetName")
    ]
    address_rows = []
    for feature in raw["addresses"]:
        attrs = feature_attributes(feature)
        number, street, raw_label = parse_address_label(attrs.get("fullstreet"), road_names)
        point = clean_point(feature.get("geometry"))
        address_rows.append({
            "source_id": attrs.get("OBJECTID"),
            "raw_label": raw_label,
            "number": number,
            "street_name": street or "[Unparsed Street]",
            "latitude": point[1] if point else None,
            "longitude": point[0] if point else None,
            "display_address": f"{number} {street}, Salem, MA".strip() if number else f"{raw_label or street}, Salem, MA",
        })

    roads = road_records(raw["roads"])
    parks = public_space_records(raw["parks"])
    parking = parking_records(raw["parking"])
    neighborhoods = neighborhood_records(raw["neighborhoods"])
    trees = tree_records(raw["trees"])
    streets, _ = build_street_inventory(raw["addresses"], raw["roads"], road_names)
    tasks = build_photo_tasks(address_rows, roads, parks, parking, args.street_sample_m, args.address_batch_size)

    generated = datetime.now(timezone.utc).isoformat(timespec="seconds")
    unique_address_labels = sum(len(entry["addresses"]) for entry in streets.values())
    module = {
        "module_id": "salem_walkable_street_reference_v1",
        "module_type": "ai_assisted_visual_reference_and_address_index",
        "project": "Salem Witchcraft Game",
        "generated_at_utc": generated,
        "geography": {"city": "Salem", "state": "Massachusetts", "country": "United States"},
        "naming_policy": {"source_street_names": "preserved", "game_alias_field": "unset; decide later", "business_names": "excluded", "public_space_names": "retained where the source identifies a public space"},
        "sources": {
            "addresses": {"layer_url": ADDRESS_LAYER, "count": len(address_rows), "fields": ["OBJECTID", "fullstreet", "geometry"]},
            "roads": {"layer_url": ROAD_LAYER, "count": len(roads), "city_copyright": "City of Salem Engineering and GIS", "note": "City road inventory metadata reports a 2021 edit timestamp; verify changes against the live City GIS and MassGIS Roads."},
            "parks": {"layer_url": PARK_LAYER, "count": len(parks)},
            "municipal_parking": {"layer_url": PARKING_LAYER, "count": len(parking), "business_names": "omitted"},
            "neighborhoods": {"layer_url": NEIGHBORHOOD_LAYER, "count": len(neighborhoods)},
            "street_trees": {"layer_url": TREE_LAYER, "count": len(trees), "included_fields": "species, size, condition, sidewalk/site type, coordinates"},
            "existing_photo_module": {**EXISTING_PHOTO_MODULE, "merge_rule": "preserve every existing Drive ID and record; join additional labels by street/address and add source IDs as evidence"},
        },
        "coverage": {
            "address_point_records": len(address_rows),
            "unique_address_labels": unique_address_labels,
            "combined_street_labels": len(streets),
            "road_segments": len(roads),
            "public_space_polygons": len(parks),
            "municipal_parking_lots": len(parking),
            "neighborhoods": len(neighborhoods),
            "street_tree_records": len(trees),
            "photo_review_tasks": len(tasks),
        },
        "join_keys": ["source_id", "street_name", "address", "task_id", "existing photo asset_key/Drive ID"],
        "street_index": [
            {
                "street_name": entry["street_name"],
                "game_alias": None,
                "address_point_rows": sum(len(item["source_ids"]) for item in entry["addresses"].values()),
                "unique_address_labels": [item["label"] for item in sorted(entry["addresses"].values(), key=lambda item: natural_key(item["label"]))],
                "road_segment_ids": entry["road_segment_ids"],
            }
            for _, entry in sorted(streets.items(), key=lambda item: street_sort_key(item[1]["street_name"]))
        ],
        "addresses": address_rows,
        "road_segments": roads,
        "public_spaces": parks,
        "municipal_parking_lots": parking,
        "neighborhoods": neighborhoods,
        "street_trees": trees,
        "photo_tasks": tasks,
        "ai_label_schema": {
            "scene_class": ["residential", "mixed_use", "retail_frontage", "civic", "religious", "school", "industrial", "vacant_or_under_construction", "public_space", "parking", "roadway"],
            "visual_fields": ["facade_materials", "facade_condition", "stories_and_roofline", "doors_windows_stoops", "sidewalk_width_and_surface", "curb_and_crossings", "road_surface_and_patches", "parking_layout", "trees_and_planting", "poles_wires_lights", "signage_shape_color_type_without_business_name", "street_furniture", "clutter_and_detritus", "confidence", "capture_date_if_visible"],
            "rules": ["Do not invent hidden details", "Do not add business names or logos to the game", "Keep source uncertainty and imagery date", "Use a human check for point-to-frontage mismatches"],
        },
    }

    index_path = args.output_dir / OUTPUT_INDEX
    queue_path = args.output_dir / OUTPUT_QUEUE
    module_path = args.output_dir / OUTPUT_MODULE
    index_path.write_text(render_address_index(streets, address_rows, roads, parks, parking, neighborhoods, trees), encoding="utf-8")
    write_csv(queue_path, tasks)
    module_path.write_text(json.dumps(module, ensure_ascii=False, indent=2), encoding="utf-8")

    print(json.dumps({"generated_at_utc": generated, "outputs": [str(index_path), str(queue_path), str(module_path)], "coverage": module["coverage"]}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
