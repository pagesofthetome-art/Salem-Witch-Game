#!/usr/bin/env python3
"""Check dist/data/salem/attributes/*.json against the building-attributes contract
(docs/briefs/v8/BUILDING_ATTRIBUTES_CONTRACT.md). Exit code 1 on any error.

Usage: python3 -I tools/check_attributes.py [attributes_dir]
"""
import collections, glob, json, math, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ROOF = {"flat", "gable", "hip", "gambrel", "mansard", "shed", "complex"}
WALL = {"clapboard", "shingle", "brick", "stone", "stucco", "vinyl", "metal", "glass", "concrete", "mixed"}
USE = {"residential_single", "residential_multi", "mixed_use", "commercial", "civic", "religious", "school",
       "industrial", "outbuilding", "museum", "other"}
NUM = {"year_built": (1600, 2030), "stories": (0.5, 30), "height_m": (2, 120), "eave_m": (1.5, 110), "front_facing_deg": (0, 360)}
STR = {"struct_id", "address", "style", "parcel_id", "historic_name", "mhc_id"}
PROV = re.compile(r"^(measured|recorded|estimated):[a-z0-9_.\-]+$")
FIELDS = set(NUM) | STR | {"roof", "wall", "use", "roof_hex", "front_edge", "party_edges", "prov"}

def main(d):
    err = []; warn = []; names = collections.Counter(); seen = set(); n = 0
    cells = {os.path.basename(f)[:-5]: f for f in glob.glob(os.path.join(ROOT, "dist/data/salem/cells/*.json"))}
    files = sorted(f for f in glob.glob(os.path.join(d, "CELL_*.json")))
    if not files: err.append(f"no CELL_*.json files in {d}")
    for f in files:
        cid = os.path.basename(f)[:-5]; a = json.load(open(f))
        if a.get("schema") != "salem-building-attributes-1": err.append(f"{cid}: schema must be salem-building-attributes-1")
        if a.get("cell_id") != cid: err.append(f"{cid}: cell_id field does not match the file name")
        if cid not in cells: err.append(f"{cid}: no such cell in dist/data/salem/cells"); continue
        rings = {str(ft["source_id"]): ft["geometry"]["coordinates"][0][:-1] for ft in json.load(open(cells[cid]))["features"]
                 if ft.get("kind") == "building"}
        for sid, b in (a.get("buildings") or {}).items():
            n += 1; at = f"{cid}/{sid}"
            if sid not in rings: err.append(f"{at}: source_id not in this cell's footprints"); continue
            if sid in seen: err.append(f"{at}: source_id listed in two cells")
            seen.add(sid); ring = rings[sid]
            for k in b:
                if k not in FIELDS: err.append(f"{at}: unknown field {k}")
            for k, (lo, hi) in NUM.items():
                if k in b and not (isinstance(b[k], (int, float)) and lo <= b[k] <= hi): err.append(f"{at}: {k}={b[k]!r} out of range {lo}..{hi}")
            for k, s in (("roof", ROOF), ("wall", WALL), ("use", USE)):
                if k in b and b[k] not in s: err.append(f"{at}: {k}={b[k]!r} not in {sorted(s)}")
            if "roof_hex" in b and not re.fullmatch(r"#[0-9a-f]{6}", str(b["roof_hex"])): err.append(f"{at}: roof_hex must be #rrggbb lowercase")
            if "eave_m" in b and "height_m" in b and b["eave_m"] > b["height_m"]: err.append(f"{at}: eave_m above height_m")
            edges = ([b["front_edge"]] if "front_edge" in b else []) + list(b.get("party_edges", []))
            for e in edges:
                if not (isinstance(e, int) and 0 <= e < len(ring)): err.append(f"{at}: edge index {e!r} outside 0..{len(ring) - 1}")
            if isinstance(b.get("front_edge"), int) and 0 <= b["front_edge"] < len(ring) and "front_facing_deg" in b:
                ar = sum(ring[i][0] * ring[(i + 1) % len(ring)][1] - ring[(i + 1) % len(ring)][0] * ring[i][1] for i in range(len(ring)))
                (x0, y0), (x1, y1) = ring[b["front_edge"]], ring[(b["front_edge"] + 1) % len(ring)]
                ex, ey = x1 - x0, y1 - y0
                nx, ny = (ey, -ex) if ar > 0 else (-ey, ex)       # outward normal in [east, north]
                brg = math.degrees(math.atan2(nx, ny)) % 360
                dd = abs((brg - b["front_facing_deg"] + 180) % 360 - 180)
                if dd > 25: err.append(f"{at}: front_facing_deg {b['front_facing_deg']} is {dd:.0f} deg off front_edge's outward normal {brg:.0f}")
            if b.get("front_edge") in b.get("party_edges", []): err.append(f"{at}: front_edge is also a party edge")
            prov = b.get("prov", {})
            for k in b:
                if k in ("prov", "struct_id", "parcel_id", "mhc_id"): continue
                if k not in prov: err.append(f"{at}: {k} has no prov entry")
            for k, v in prov.items():
                if k not in b: err.append(f"{at}: prov for absent field {k}")
                elif not PROV.match(str(v)): err.append(f"{at}: prov {k}={v!r} must be measured|recorded|estimated:<source>")
            if b.get("historic_name"): names[(b["historic_name"], b.get("mhc_id"))] += 1
    for (nm, mid), c in names.items():
        if c > 1: err.append(f"historic_name {nm!r} (mhc_id {mid}) on {c} buildings: one structure per record")
    print(f"{len(files)} files, {n} buildings, {len(err)} errors")
    for e in err[:200]: print("ERROR", e)
    return 1 if err else 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "dist/data/salem/attributes")))
