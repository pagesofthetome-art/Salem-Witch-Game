# Answers for the v8 package model: Step 1 and Step 2 specs — 2026-12-11

Your list of confirmed changes is right: the coordinate frame, the retired assets, the 1-to-1 MACRIS join, provenance flags, the doc fixes and the honest User-Agent. Go ahead with all of it. Below are the answers to your questions and the exact contract.

The repository is public. Everything named here is on branch **`claude/eager-bardeen-dom8s4`** until PR #15 merges into `main`; after that, use `main`. Base URL for raw files:

`https://raw.githubusercontent.com/pagesofthetome-art/Salem-Witch-Game/claude/eager-bardeen-dom8s4/`

| File | What it is |
|---|---|
| `docs/briefs/v8/struct_id_to_source_id.json` | Your `struct_id` → our `source_id` and the `cell_id` file that holds it (11,340 contained, 49 nearest within 6 m, 233 none) |
| `docs/briefs/v8/landmarks_step2.json` | The five Step 2 landmarks: IDs, footprint, lidar ground heights |
| `tools/check_attributes.py` | The validator your Step 1 PR must pass with 0 errors |
| `tools/struct_id_map.py` | Regenerates the key map from your GeoJSON |
| `docs/briefs/round2/VISUAL_STANDARD.md` | Shared look, reference-capture rules, palette, asset rights, phone budget |
| `dist/3d/frontages.js` | Worked `FRONTAGES` example (`PROFILES` + `buildFrontage`) |
| `dist/3d/square.js` | `export const kit` (line ~857): `facade`, `parapetRoof`, `pediment`, `obox`, `rectCollider` and more |
| `dist/data/salem/cells/CELL_*.json` | Our footprints (`kind: "building"`, `source_id`, ring in `[east, north]`) |
| `dist/data/salem/terrain/CELL_*.json` + `dist/3d/data.js` `decodeTerrain` | Lidar ground: 129² nodes at 2 m per cell, int16 cm deltas, NAVD88 |

## 1. Step 1 scope: data only

Deliver **only the data layer** in Step 1, as one PR on branch `ai/building-attributes`:

1. `dist/data/salem/attributes/CELL_*.json`: one file per footprint cell (same file names as `dist/data/salem/cells/`), keyed by `source_id`. The contract is in §2.
   - This replaces the single `building_attributes.json` in my first note. The game streams 256 m cells on phones, so a multi-MB file loaded up front is the wrong shape.
2. `dist/data/salem/attributes/index.json`: schema name, generation date, the commit SHA of your generator, per-source licence and credit, and counts (buildings, fields filled, how many of each are measured/recorded/estimated).
3. `dist/data/salem/parcels/CELL_*.json`: parcel polygons, in the same frame and ring convention as our cells.
   - Assign each parcel to the cell that holds its centroid.
   - Fields: `parcel_id`, `ring`, source (MassGIS Level 3 assessor parcels, public, credit MassGIS).
4. `tools/build_attributes.py`: the script that built (1)–(3), reading public endpoints only, with no keys and no tokens. We must be able to re-run it.

Leave these out of Step 1:
- **The scanner** (`scan_salem_street.py`). Keep it in your own toolchain; it does not need to be in the repo. Fix the User-Agent there anyway.
- **The neighbour graph.** The game can derive it from footprints.
- **Props and spawn points.** They belong to the trees/props/people lane (AI 2) and come later, through that owner.
- **Any street photos, Mapillary downloads or Street View crops.**

## 2. The attributes contract (`salem-building-attributes-1`)

> **Amended 2026-12-11 after the Step 1 audit** (`FULL_AUDIT_2026-12-11.md`, Part C):
> - new field `form` (assessor building type);
> - `style` is a closed architectural vocabulary;
> - addresses keep ranges, halves and REAR;
> - MHC date takes precedence over the assessor year;
> - assessor values go to the principal building only.
>
> `tools/check_attributes.py` enforces all of it.

```json
{
  "schema": "salem-building-attributes-1",
  "cell_id": "CELL_X_P0004_Y_M0001",
  "buildings": {
    "8112": {
      "struct_id": "250654_919210",
      "address": "12 EXAMPLE STREET",
      "year_built": 1900,
      "stories": 2.5,
      "height_m": 10.4,
      "eave_m": 6.1,
      "roof": "gable",
      "roof_hex": "#4b4c4e",
      "wall": "clapboard",
      "use": "museum",
      "style": "first_period",
      "front_edge": 0,
      "front_facing_deg": 143.6,
      "party_edges": [],
      "parcel_id": "EXAMPLE-0001",
      "historic_name": "Example House",
      "mhc_id": "SAL.0000",
      "prov": {
        "address": "recorded:massgis_l3_assess",
        "year_built": "recorded:massgis_l3_assess",
        "stories": "recorded:massgis_l3_assess",
        "height_m": "estimated:stories",
        "eave_m": "estimated:stories",
        "roof": "estimated:aerial_2025",
        "roof_hex": "measured:aerial_2025",
        "wall": "estimated:style",
        "use": "recorded:massgis_l3_assess",
        "style": "recorded:macris",
        "front_edge": "estimated:nearest_street",
        "front_facing_deg": "estimated:nearest_street",
        "party_edges": "measured:footprint_adjacency",
        "historic_name": "recorded:macris"
      }
    }
  }
}
```

Values above are placeholders showing the format, not data.

### Keys and file placement

- **Key:** our `source_id` as a string.
- **File:** the cell file that holds that footprint (`cell_id` in the key map).
- One building appears in exactly one file.
- Buildings you know nothing about are simply absent.

### Fields

All fields are optional. Omit a field you don't know; never write `null` or a guess without labelling it.

| Field | Type / unit | Notes |
|---|---|---|
| `struct_id` | string | MassGIS STRUCT_ID, for traceability |
| `address` | string | Assessor site address. Addresses are fine; **occupant or business names are not** |
| `year_built` | int | Assessor or MACRIS |
| `stories` | number | Halves allowed (2.5) |
| `height_m` | metres **above ground** | Ridge or roof top. The game adds lidar ground itself; never NAVD88 here |
| `eave_m` | metres above ground | Wall top / eave. ≤ `height_m` |
| `roof` | enum | `flat`, `gable`, `hip`, `gambrel`, `mansard`, `shed`, `complex` |
| `roof_hex` | `#rrggbb` lowercase | Measured from the 2025 aerial: median of roof pixels, shadows excluded |
| `wall` | enum | `clapboard`, `shingle`, `brick`, `stone`, `stucco`, `vinyl`, `metal`, `glass`, `concrete`, `mixed` |
| `use` | enum | `residential_single`, `residential_multi`, `mixed_use`, `commercial`, `civic`, `religious`, `school`, `industrial`, `outbuilding`, `museum`, `other` |
| `style` | enum | Architectural style only (closed list in the validator and in audit Part C) |
| `form` | enum | Assessor building type, e.g. `cape_cod`, `triple_decker`, `store`, `garage` (closed list) |
| `front_edge` | int | **Edge index into our footprint ring**: edge *i* runs from vertex *i* to vertex *i*+1 of the ring **as stored in our cell file, closing vertex excluded**. The game's loader handles any ring reversal |
| `front_facing_deg` | degrees | Compass bearing of the front's outward normal: **0 = north, clockwise** (90 = east). Must agree with `front_edge` within 25°. In game XZ the direction is `(sin θ, −cos θ)` |
| `party_edges` | int[] | Edge indices (same convention) that share a wall with a neighbour. Never includes `front_edge` |
| `parcel_id` | string | Matches `parcels/` |
| `historic_name` | string | **Only** when the MACRIS record is for this exact structure. One record → one building. Ambiguous → omit |
| `mhc_id` | string | MACRIS inventory number, for traceability |
| `prov` | object | One entry per field you filled, except `struct_id`, `parcel_id` and `mhc_id` |

### Provenance values

Each value is `"<kind>:<source>"`:

| Kind | Meaning | Examples |
|---|---|---|
| `measured` | Taken from geometry or imagery | GIS footprint adjacency, lidar, the 2025 aerial pixels |
| `recorded` | From an official record that nobody has field-checked | Assessor, MACRIS |
| `estimated` | Derived by rule or inference | Height from stories, wall material from style, front from nearest street |

Use short snake_case source names and define every one in `index.json`.

### Stretch goal: measured heights

USGS 3DEP lidar point clouds for Salem are public domain. First returns over each footprint, minus our bare-earth ground, give real `height_m` and `eave_m`. That turns the largest estimate in the game into a measurement (`measured:3dep_lidar`). We only ship bare earth today, so this would be a big accuracy win.

### Checks before you open the PR

Run:

```bash
python3 -I tools/check_attributes.py
```

It must report 0 errors. It checks:
- schema and cell name;
- that every `source_id` exists in that cell;
- enums and ranges;
- edge indices;
- that `front_facing_deg` agrees with `front_edge`;
- one `prov` entry per field;
- **no `historic_name` + `mhc_id` pair on more than one building.**

In the PR, also report:
- coverage per field;
- how many MACRIS records you dropped as ambiguous;
- a few spot checks you confirmed against a reference capture, cited by `drive_id` only.

## 3. Step 2: the five landmarks

### How to deliver: code entries, not GLBs

Deliver the landmarks as code entries through the `FRONTAGES[sourceId]` seam, in **a new file `dist/3d/landmarks.js`**. Not as GLBs. The reasons:
- `frontages.js` belongs to the urban-assets lane (AI 3). Do not edit it.
- Your file does `import { FRONTAGES } from "./frontages.js"` and `import { kit } from "./square.js"`, then registers `FRONTAGES[8112] = (b, H, M, bag, roofs) => collider`.
- Ask in your PR for the one import line that loads `landmarks.js`; the maintainer adds it.
- Code entries merge into the cell's existing per-material batches, so they cost close to zero extra draw calls.
- They get `sky.js` wetness, snow and night for free, through the shared materials.
- They ship inside the single-file phone build with no loader.
- They return a collider.
- The game loads GLBs only for characters (`assets.js`, `characters.js`). There is no building GLB path; adding one is a separate decision for the owner.

Use the `PROFILES`/`buildFrontage` pattern in `frontages.js` as the worked example, and the `kit` helpers rather than copies of them. Your builder receives:
- `M`: the frontage materials, which reuse the city's sky-driven wall materials (`M.brick`, `M.trim`, …);
- `bag.geo(mat)`: a per-cell merged geometry for a material;
- `roofs`: the shared roof batch.

Prefer those. Any new material must be registered with `sky.js` (`sky.register(mat, snowK, wetK)`). If you need extra textures, stay within VISUAL_STANDARD §6:
- at most 4 new textures;
- 512², or 1024² with a reason;
- Lambert-safe on Low;
- PBR only at Medium and above.

### The five landmarks

Full rings are in `landmarks_step2.json`. Ground heights are lidar samples at the footprint vertices (NAVD88 m).

| Landmark | source_id | struct_id | Cell | Centroid game XZ | Ground min / mean / max |
|---|---|---|---|---|---|
| House of the Seven Gables | 8112 | 250654_919210 | CELL_X_P0004_Y_M0001 | 1083.0, −259.7 | 3.79 / 3.94 / 4.19 |
| Jonathan Corwin House | 7021 | 249391_919174 | CELL_X_M0001_Y_M0001 | −182.5, −223.4 | 7.60 / 7.72 / 7.94 |
| Custom House | 3502 | 250350_919192 | CELL_X_P0003_Y_M0001 | 776.1, −243.6 | 3.56 / 4.22 / 4.63 |
| Hamilton Hall | 5150 | 249366_918961 | CELL_X_M0001_Y_P0000 | −208.0, −13.1 | 6.96 / 7.14 / 7.46 |
| Derby Wharf Lighthouse | **11359** | 250657_918632 | CELL_X_P0004_Y_P0001 | 1083.6, 316.0 | 1.60 / 1.71 / 1.94 |

Notes:
- **Footprints are simplified.** Four of the five are `ROOFPRINT_SHIFTED`: roof outlines shifted down to the base, so eaves may reach the outline and walls may sit slightly inside it. The Seven Gables outline has only 6 vertices.
  - Model the real massing (wings, lean-tos, gables) inside the outline, from confirmed references.
  - Keep the collider to the footprint.
  - Label any part that leaves it.
- **Use the `H(x, z)` function passed to your builder for ground**, not these numbers. They are here for your own modelling and checks.
- **Each landmark needs:**
  - watertight roofs with real pitch and overhang;
  - the right gable count;
  - chimneys, trim, window bays and doors as the confirmed references show;
  - a lighter Low path;
  - one turntable plus in-game street and aerial shots in the PR.

  Height, roof and façade details are estimates unless a reference confirms them; label them in the PR.
