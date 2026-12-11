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
# Architectural style (MACRIS-type vocabulary) and building form (assessor-type vocabulary) are separate fields.
STYLE = {"first_period", "georgian", "federal", "greek_revival", "gothic_revival", "italianate", "second_empire",
         "queen_anne", "stick_style", "shingle_style", "romanesque_revival", "renaissance_revival", "classical_revival",
         "colonial_revival", "tudor_revival", "craftsman", "art_deco", "moderne", "international", "mid_century_modern",
         "postwar_traditional", "contemporary", "postmodern", "vernacular"}
FORM = {"cape_cod", "colonial", "conventional", "old_style", "victorian", "ranch", "raised_ranch", "split_level",
        "bungalow", "two_family", "three_family", "triple_decker", "multi_family", "townhouse", "condo",
        "apartment_low", "apartment_high", "mixed_use", "store", "office", "restaurant", "bank", "service_station",
        "garage", "warehouse", "industrial", "church", "school", "government", "hospital", "hotel", "museum",
        "lighthouse", "utility", "other"}
ADDR = re.compile(r"^(\d{1,4}[A-Z]?( 1/2)?(-\d{1,4}[A-Z]?( 1/2)?)?( REAR)?\s+\S.*|[A-Z][A-Z .'\-]+)$")  # "29 1/2 X ST", "164-178 X ST", "45 REAR X ST"
NUM = {"year_built": (1600, 2030), "stories": (0.5, 30), "height_m": (2, 120), "eave_m": (1.5, 110), "front_facing_deg": (0, 360)}
STR = {"struct_id", "address", "style", "form", "parcel_id", "historic_name", "mhc_id"}
PROV = re.compile(r"^(measured|recorded|estimated):[a-z0-9_.\-]+$")
FIELDS = set(NUM) | STR | {"roof", "wall", "use", "roof_hex", "front_edge", "party_edges", "prov"}
MULTI_FORMS = {"two_family", "three_family", "triple_decker", "multi_family", "condo", "apartment_low", "apartment_high"}
LANDMARKS = {"8112": "Seven Gables", "7021": "Corwin House", "3502": "Custom House", "5150": "Hamilton Hall", "11359": "Derby Wharf Light"}

def _shared_share(ring, e, others):
    """Share of 0.5 m samples along edge e that lie within 0.5 m of another footprint's boundary."""
    a, b = ring[e], ring[(e + 1) % len(ring)]; L = math.dist(a, b); n = max(4, int(L / 0.5)); hit = 0
    for k in range(n + 1):
        p = (a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)
        if any(_dseg(p, r[j], r[(j + 1) % len(r)]) <= 0.5 for r in others for j in range(len(r))): hit += 1
    return hit / (n + 1), L

def _norm_street(s):
    s = " " + s.upper() + " "
    for a, b in (("STREET", "ST"), ("AVENUE", "AVE"), ("ROAD", "RD"), ("PLACE", "PL"), ("COURT", "CT"), ("TERRACE", "TER"),
                 ("DRIVE", "DR"), ("LANE", "LN"), ("BOULEVARD", "BLVD"), ("SQUARE", "SQ"), ("PARKWAY", "PKWY")):
        s = s.replace(f" {a} ", f" {b} ")
    return s.strip()

def _dseg(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]; L2 = dx * dx + dy * dy
    t = 0 if L2 == 0 else max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2))
    return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)

def front_agreement(fronts, cells):
    """Share of buildings whose front_edge is within 3 m of the edge nearest the address street
    (our City road centrelines; any road if the named one is not within 60 m)."""
    segs, grid = [], collections.defaultdict(list)
    for f in cells.values():
        for ft in json.load(open(f))["features"]:
            if ft.get("kind") != "road": continue
            g = ft["geometry"]; nm = _norm_street(str(ft.get("street_name") or ""))
            for l in (g["coordinates"] if g["type"] == "MultiLineString" else [g["coordinates"]]):
                for a, b in zip(l, l[1:]):
                    i = len(segs); segs.append((a, b, nm))
                    for gx in range(int(min(a[0], b[0]) // 50), int(max(a[0], b[0]) // 50) + 1):
                        for gy in range(int(min(a[1], b[1]) // 50), int(max(a[1], b[1]) // 50) + 1): grid[(gx, gy)].append(i)
    def dist(p, name):
        best = 1e9
        for gx in range(int(p[0] // 50) - 2, int(p[0] // 50) + 3):
            for gy in range(int(p[1] // 50) - 2, int(p[1] // 50) + 3):
                for i in grid.get((gx, gy), ()):
                    if name is None or segs[i][2] == name: best = min(best, _dseg(p, segs[i][0], segs[i][1]))
        return best
    ok = tot = 0
    for cid, ring, b in fronts:
        m = re.match(r"^[\d\-A-Z/ ]*\d[A-Z]?\s+(.*)$", b.get("address", ""))
        st = _norm_street(m.group(1)) if m else None
        k = len(ring); mids = [((ring[i][0] + ring[(i + 1) % k][0]) / 2, (ring[i][1] + ring[(i + 1) % k][1]) / 2) for i in range(k)]
        long_ = [math.dist(ring[i], ring[(i + 1) % k]) > 2 for i in range(k)]
        ds = [dist(p, st) if long_[i] else 1e9 for i, p in enumerate(mids)] if st else [1e9] * k
        if min(ds) > 60: ds = [dist(p, None) if long_[i] else 1e9 for i, p in enumerate(mids)]
        if min(ds) > 60: continue
        tot += 1; ok += ds[b["front_edge"]] <= min(ds) + 3
    return ok, tot

def main(d):
    err = []; warn = []; names = collections.Counter(); seen = set(); n = 0; small = []; fronts = []
    cells = {os.path.basename(f)[:-5]: f for f in glob.glob(os.path.join(ROOT, "dist/data/salem/cells/*.json"))}
    files = sorted(f for f in glob.glob(os.path.join(d, "CELL_*.json")))
    allrings, rgrid = {}, collections.defaultdict(set)
    for f in cells.values():
        for ft in json.load(open(f))["features"]:
            if ft.get("kind") != "building": continue
            r = ft["geometry"]["coordinates"][0][:-1]; allrings[str(ft["source_id"])] = r
            for p in r: rgrid[(int(p[0] // 30), int(p[1] // 30))].add(str(ft["source_id"]))
    idx = os.path.join(d, "index.json"); known = None
    if os.path.exists(idx):
        known = set((json.load(open(idx)).get("sources") or {}).keys())
    landmarks_seen = {}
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
            if "address" in b and not ADDR.match(str(b["address"])): err.append(f"{at}: address {b['address']!r} is not 'NUM[-NUM] STREET' (keep ranges as 164-178)")
            for k, s in (("roof", ROOF), ("wall", WALL), ("use", USE), ("style", STYLE), ("form", FORM)):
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
            if b.get("use") == "residential_single" and b.get("form") in MULTI_FORMS:
                err.append(f"{at}: use residential_single contradicts form {b['form']} (multi-unit forms are residential_multi)")
            if sid in LANDMARKS: landmarks_seen[sid] = b
            pe = [e for e in b.get("party_edges", []) if isinstance(e, int) and 0 <= e < len(ring)]
            if pe and not str(b.get("prov", {}).get("party_edges", "")).startswith("measured:3dep_lidar"):
                near = set()
                for p in ring:
                    for gx in (-1, 0, 1):
                        for gy in (-1, 0, 1): near |= rgrid.get((int(p[0] // 30) + gx, int(p[1] // 30) + gy), set())
                near.discard(sid); others = [allrings[o] for o in near]
                for e in pe:
                    share, L = _shared_share(ring, e, others)
                    if share < 0.6 or share * L < 2:
                        err.append(f"{at}: party edge {e} is not shared (only {share:.0%} of it within 0.5 m of a neighbour); confirm it with lidar (no ground returns in the gap) and label prov measured:3dep_lidar, or drop it")
            prov = b.get("prov", {})
            for k in b:
                if k in ("prov", "struct_id", "parcel_id", "mhc_id"): continue
                if k not in prov: err.append(f"{at}: {k} has no prov entry")
            for k, v in prov.items():
                if k not in b: err.append(f"{at}: prov for absent field {k}")
                elif not PROV.match(str(v)): err.append(f"{at}: prov {k}={v!r} must be measured|recorded|estimated:<source>")
                elif known is not None and str(v).split(":", 1)[1] not in known: err.append(f"{at}: prov source {str(v).split(':', 1)[1]!r} is not described in index.json sources")
            if b.get("historic_name"): names[(b["historic_name"], b.get("mhc_id"))] += 1
            area = abs(sum(ring[i][0] * ring[(i + 1) % len(ring)][1] - ring[(i + 1) % len(ring)][0] * ring[i][1] for i in range(len(ring)))) / 2
            if area < 40 and b.get("stories", 0) >= 2: small.append(at)
            if b.get("use") == "outbuilding" and area >= 60:
                err.append(f"{at}: use outbuilding on a {area:.0f} m2 footprint (outbuilding is for secondary structures under 60 m2)")
            if isinstance(b.get("front_edge"), int) and 0 <= b["front_edge"] < len(ring): fronts.append((cid, ring, b))
    if len(small) > 25:
        err.append(f"{len(small)} footprints under 40 m2 carry stories >= 2 (parcel values copied onto garages/sheds?), e.g. {small[:3]}")
    if fronts:
        ok, tot = front_agreement(fronts, cells)
        print(f"front_edge faces the address street (or nearest road) within 3 m: {ok}/{tot} = {ok / max(tot, 1):.1%}")
        if tot and ok / tot < 0.85: err.append(f"front_edge agreement {ok / tot:.1%} is below 85%; pick the edge nearest the address street in our road lines")
    if files:
        for sid, nm in LANDMARKS.items():
            b = landmarks_seen.get(sid)
            if b is None: err.append(f"landmark {nm} ({sid}) missing")
            else:
                for k in ("height_m", "eave_m", "year_built", "wall", "roof_hex"):
                    if k not in b and not (k == "eave_m" and sid == "11359"): err.append(f"landmark {nm} ({sid}) has no {k}")
    for (nm, mid), c in names.items():
        if c > 1: err.append(f"historic_name {nm!r} (mhc_id {mid}) on {c} buildings: one structure per record")
    print(f"{len(files)} files, {n} buildings, {len(err)} errors")
    kinds = collections.Counter(re.sub(r"'[^']*'|[\d.]+", "#", e.split(": ", 1)[-1])[:60] for e in err)
    for k, c in kinds.most_common(): print(f"  {c:6d} x {k}")
    for e in sorted(err, key=lambda e: not e[:1].isdigit() and not e.startswith(("front_edge agreement", "landmark")))[:200]: print("ERROR", e)
    return 1 if err else 0

if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "dist/data/salem/attributes")))
