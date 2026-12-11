# Full audit of the Step 1 delivery, and the complete work list — 2026-12-11

**For:** the model producing the Salem data/landmark packages (v8 → Step 1).
**Audited:** `salem_step1_building_attributes_pr.zip`:
- 297 attribute cells (11,474 buildings);
- 318 parcel cells (9,709 parcels);
- `tools/build_attributes.py`;
- `PR_STEP1_SUMMARY.md`.

**Method:**
- Every number below was measured. Your script was read, never run.
- Historic records were checked against the public **MassGIS MHC Inventory (Points)** layer: 4,371 Salem records, fetched in EPSG:26986.
- Roof colours were checked against our own 2025 MassGIS aerial rasters.

This is the whole list, not one task. Fix all of Part B and adopt Part C in one Step 1 revision. Start Part D (landmarks) in parallel, as a separate PR. Part E is what comes after. Part G is the checklist your next delivery is judged against.

---

## Part A — What is right (keep it)

| Area | Result |
|---|---|
| Coordinate frame | Correct: EPSG:26986 local `[east, north]`, our origin, our cell names |
| Keys | Every building keyed by our `source_id`, in the right cell file. 11,381 linked to a `struct_id` |
| Validator (old version) | 0 errors |
| Parcels | 9,709 unique, fetched straight in `outSR=26986`. Every `parcel_id` in the attributes resolves to a parcel |
| Personal data | `outFields` limited to `LOC_ID, POLY_TYPE`, so no owner names, owner addresses or sale prices. Keep it that way (B13) |
| Historic-name placement | 1,280 of your 1,309 kept names sit inside or within 2 m of their MHC inventory point. Only 29 are further off. The five landmarks carry the right names and MHC numbers |
| Roof colour | Genuine. My own medians inside the same footprints (1 m inset) correlate 0.84 with your `roof_hex`, at the same median luminance (0.63). Bright because the aerial is bright (haze, sun), not because the sampling is wrong |
| User-Agent | Honest and generic now |
| Retired assets | None of the retired v8 assets came back |

---

## Part B — Defects to fix in the Step 1 data (all of them)

### B1. Not reproducible, and the PR summary says otherwise

The summary says the generator is "reading public MassGIS endpoints". It does not.
- Every building attribute is copied from your own v8 bundle via `--local-bundle` → `streets/*.json`: address, year, stories, height, roof, wall, use, style, historic name and roof colour.
- So are the roads (`salem_roads.geojson`).
- Only the parcel geometry is fetched publicly.
- Nobody else can re-run it. It also carries over v8's derived guesses (`model_spec`, `rendering_hints`, `roof_geometry`) under "recorded" and "measured" labels.

**Fix:** remove `--local-bundle`. Fetch from public sources in the script, each with an explicit `outFields` whitelist:

| Data | Source |
|---|---|
| Assessor fields | `services1.arcgis.com/hGdibHYSPO59RG1h/.../Massachusetts_Property_Tax_Parcels/FeatureServer/0`, `where=TOWN_ID=258`, `outSR=26986`. `outFields=LOC_ID,SITE_ADDR,ADDR_NUM,FULL_STR,YEAR_BUILT,STORIES,STYLE,USE_CODE,USE_DESC,UNITS,BLD_AREA` |
| Historic records | `.../MHC_Inventory_GDB/FeatureServer/0`, `where=TOWN_NAME='Salem'`, `outSR=26986`. `outFields=MHCN,HISTORIC_N,ADDRESS,CONSTRUCTI,ARCHITECTU,USE_TYPE,TYPE,DEMOLISHED` |
| Roads | Our own road lines in `dist/data/salem/cells/*.json` (`kind: "road"`, `street_name`). Not MassDOT: the front edge must face the streets the game draws |
| Roof colour | Sample it in the script (B10). Do not copy v8 values |

The PR summary must describe what the script actually does.

### B2. Historic names: placed right, but joined too strictly and from the wrong source

- Your rule drops any name that appears on more than one building, so you kept only **1,309**.
- A direct point-in-footprint join against the MHC inventory reaches **3,525 footprints that hold exactly one MHC building point**. That is about 2,200 good matches thrown away.
- Your rule also cannot catch a record attached to a single *wrong* building.

**Fix: rebuild the join from the MHC points.**
- Keep `TYPE = Building` and not demolished.
- A point inside a footprint gives that footprint the record.
- Where a footprint holds 2+ points (90 footprints), keep the point whose `ADDRESS` number matches the assessor address. If none matches, keep none.
- Where a point falls in no footprint (313 points), take the nearest footprint within 5 m only if the address number matches.
- One record goes on one building, at most.

**Trade names.** 144 of the names you kept contain trade words, for example "Gainsboro Photography Studio", "Heffernan Variety Store" and "Titus, A. C. Furniture Company".
- The repo must not ship real business names as signage.
- Keep house, civic, church, school and person names.
- Leave trade names out of `historic_name`, and list them in `docs/briefs/v8/trade_names_review.csv` (`source_id, mhc_id, name`) for the owner to approve one by one.

**Acceptance:** at least 3,300 names; 0 duplicates; 0 trade names without owner sign-off; spot-check 20 against MHC addresses in the PR.

### B3. Build years: the assessor overrides the historic record

- Of 1,289 buildings joined to an MHC record with a date, **316 have an assessor year more than 25 years off**. For example:

  | Building | Assessor year | MHC date |
  |---|---|---|
  | Seven Gables | 1782 | 1668 |
  | Corwin House | 1642 | 1675 |
  | Custom House | 1950 | 1819 |
  | Derby Wharf Light | 1950 | 1870 |
  | Central Wharf | 1950 | 1762 |

- Assessor placeholder years are common: **420 buildings at exactly 1950, 666 at exactly 1900**.

**Fix:**
- When an MHC record with a date is joined, `year_built` = MHC date, `prov = "recorded:macris"`.
- Otherwise use the assessor year (`recorded:massgis_l3_assess`).
- Report the count of each in `index.json`.

### B4. Addresses: 281 malformed

Number ranges, halves and "REAR" were run together:
- `164178 DERBY STREET` should be `164-178`;
- `291/2 GREEN STREET` should be `29 1/2`;
- `45REAR BROAD STREET` should be `45 REAR`;
- `7676-1/2 FEDERAL STREET`.

**Fix:** rebuild from `ADDR_NUM` + `FULL_STR` and keep the separators. The validator now enforces `NUM[-NUM][ 1/2][ REAR] STREET`.

### B5. `style` mixes architecture with building type: 102 values

`style` holds:
- architectural styles (`federal`, `queen_anne`);
- assessor building types (`3_family`, `condo_garden`, `apt_4_8`, `store`, `warehouse`, `sewage_treat`, `fast_food`, `yard_items`, `repair_gar`);
- MHC non-answers (`not_researched`, `altered_beyond_recognition`);
- source typos (`muiti_gard2f`, `contempory`).

**Fix:** split it into two controlled vocabularies (contract amendment C1):
- `style` = architecture;
- `form` = building type.

Map every raw code to one value or drop it, and publish the full raw→value mapping table in `index.json`. 7,612 of the current `style` values fail the new vocabulary check.

### B6. Parcel values copied onto garages and sheds

- 2,015 parcels hold more than one building. On 1,947 of them every building has identical year, stories and use.
- **2,596 secondary buildings carry the parcel's assessor values**, and **752 footprints under 40 m² claim 2+ stories**.
- Only 4 buildings city-wide are `use: "outbuilding"`.

**Fix:** pick one **principal building** per parcel: the footprint containing the MHC point, else the one whose street edge matches the address, else the largest. Only the principal gets the parcel's `year_built`, `stories`, `style`, `form` and `use`. For the others:
- under 60 m² → `use: "outbuilding"`, `form: "garage"` where it fits;
- height estimated from area, labelled `estimated:outbuilding_rule`;
- no copied stories or year.

The validator fails if more than 25 footprints under 40 m² claim 2+ stories.

### B7. Front edge points at the wrong wall for 31% of buildings

- Only **68.5%** of `front_edge` values are within 3 m of the edge nearest the building's own address street.
- Cause: `pick_front_edge` aims at the nearest MassDOT road *vertex* from the centroid. On long straight streets the nearest vertex can be far down the block, so the direction is wrong. It also ignores the address street, so corner lots face the wrong street.

**Fix:** use our road lines. Measure edge-midpoint-to-*segment* distance, preferring segments whose `street_name` matches the address street; fall back to the nearest road within 60 m.

**Acceptance:** the validator now reports this share and fails below 85%. Aim for 95%, and check 20 corner lots against the aerial.

### B8. Heights are v8 guesses, and often implausible

- Every `height_m`/`eave_m` is copied from v8 `roof_geometry`.
- **3,060** have a height-per-storey ratio outside 2.2–6.5 m. For example, the Seven Gables is "1 storey, 9.1 m".

**Fix, in order of preference:**
1. **Measure** heights from public-domain USGS 3DEP lidar point clouds: first returns inside each footprint, 95th percentile for ridge, and a lower percentile or the roof-edge band for eave, minus our bare-earth ground from `dist/data/salem/terrain`. Label them `measured:3dep_lidar`. This removes the largest estimate in the game; treat it as the main goal, not a stretch.
2. Where lidar fails (missing returns, trees over the roof), fall back to a published rule in `index.json`: storey height by form and era, plus roof rise by roof type, labelled `estimated:stories_rule`.

### B9. Roof shape and wall material are v8 guesses under a misleading label

- `roof` and `wall` come from v8 `model_spec`, but are labelled `estimated:style`.
- Results: **9,096 clapboard vs 1,040 brick** city-wide. The Custom House (1819, brick) and Hamilton Hall (1806, brick) are marked clapboard.

**Fix:** derive both with a rule written out in `index.json` from recorded inputs:
- **Roof:** form and style, plus a flat-roof test from lidar (planarity) if you do B8.
- **Wall:** style, era, form; plus brick for attached commercial blocks downtown.

Then:
- name the rule in `prov` (`estimated:wall_rule`, `estimated:roof_rule`, or `measured:3dep_lidar`);
- check 30 buildings against confirmed references and report the hit rate;
- where the rule has nothing to go on, omit the field: the renderer already guesses.

### B10. Roof colour: right values, wrong pipeline

The values are fine (Part A), but they are copied from v8.

**Fix:** compute them in the script.
- Get the aerial with `tools/aerial_cells.py`, which is already in the repo and produces 0.25 m RGB + CIR rasters per cell.
- Take the median of footprint pixels after a 1 m inset, excluding shadow (luminance < 0.15) and vegetation (NDVI > 0.1 from CIR).
- If fewer than 20 pixels survive, omit the field.

Document in `index.json` that `roof_hex` is the **apparent sRGB colour in the 2025 aerial** (haze and sun included), not an albedo. The renderer tones it.

### B11. Party walls: geometry correct, tolerance too tight

You report 74 buildings with party edges; I count 79 footprints touching within 0.6 m. Downtown rows are attached, but these footprints are roof outlines shifted down to the base, so neighbours often show 0.5–1.5 m gaps.

**Fix:**
- Use a 1.5 m tolerance, near-parallel edges (< 10°) and at least 2 m of overlap.
- Report the count for the downtown cells.
- Show one block (e.g. Essex St pedestrian blocks) against the aerial in the PR.

### B12. `index.json` licences and sources

- `footprint_adjacency` is labelled "CC0". It is derived from **City of Salem Building Footprints**, so credit the City of Salem GIS and the same terms as our cells.
- Add the exact MHC layer name ("MassHistoric Commission Inventory (Points)") and URL.
- Remove MassDOT Roads once B7 uses our roads.
- Add the 3DEP source if you do B8.
- Every `prov` source name must appear in `sources`, with a one-line description of the rule or dataset.

### B13. Privacy

The parcel service also exposes `OWNER1`, `OWN_ADDR`, `OWN_CITY`, `LS_PRICE`, `LS_DATE` and `LS_BOOK`/`LS_PAGE`. Never request them, even transiently: use explicit `outFields` everywhere, never `*`. Nothing about owners or sales goes in the repo.

### B14. Delivery process

- **Deliver a pull request**, not a zip: branch `ai/building-attributes`, against `main`.
- Claim the lane on `AI_TASK_BOARD.md` and add a Drive work-log entry.
- If you cannot push to GitHub, say so in the summary. The zip must then name the commit it was built from (`main` or this branch), and the maintainer opens the PR.
- The summary states the generator's real inputs, the validator output, and the before/after numbers for every item in Part B.

---

## Part C — Contract amendments (now in `tools/check_attributes.py`)

1. **New field `form`** (string enum, assessor building type):
   - `cape_cod`, `colonial`, `conventional`, `old_style`, `victorian`, `ranch`, `raised_ranch`, `split_level`, `bungalow`;
   - `two_family`, `three_family`, `triple_decker`, `multi_family`, `townhouse`, `condo`, `apartment_low`, `apartment_high`;
   - `mixed_use`, `store`, `office`, `restaurant`, `bank`, `service_station`, `garage`, `warehouse`, `industrial`;
   - `church`, `school`, `government`, `hospital`, `hotel`, `museum`, `lighthouse`, `utility`, `other`.

   `prov` is required, as for the other fields.
2. **`style` is now a closed vocabulary** (architecture only):
   - `first_period`, `georgian`, `federal`, `greek_revival`, `gothic_revival`, `italianate`, `second_empire`, `queen_anne`;
   - `stick_style`, `shingle_style`, `romanesque_revival`, `renaissance_revival`, `classical_revival`, `colonial_revival`, `tudor_revival`;
   - `craftsman`, `art_deco`, `moderne`, `international`, `mid_century_modern`, `postwar_traditional`, `contemporary`, `postmodern`, `vernacular`.

   MHC non-answers ("not researched", "no style", "altered beyond recognition") → omit.
3. **Address format:** `NUM[-NUM][ 1/2][ REAR] STREET`, or a bare place name.
4. **Precedence rules:**
   - MHC date over the assessor year (B3);
   - principal-building-only assessor values (B6);
   - measured over estimated wherever both exist.
5. **Validator gates:**
   - more than 25 footprints under 40 m² with 2+ stories fails;
   - front-edge agreement below 85% fails;
   - a duplicate `(historic_name, mhc_id)` pair fails;
   - an unknown field or a missing `prov` entry fails.

Current result on your delivery:

```
front_edge faces the address street (or nearest road) within 3 m: 7694/11232 = 68.5%
297 files, 11474 buildings, 7895 errors
    7612 x style not in vocabulary
     281 x address malformed
       1 x 752 footprints under 40 m2 carry stories >= 2
       1 x front_edge agreement 68.5% is below 85%
```

---

## Part D — Step 2: the five landmarks (start now, separate PR `ai/landmarks`)

### Delivery

- Code entries in a new `dist/3d/landmarks.js`, registered through `FRONTAGES[sourceId]`.
- Use `kit` from `square.js` and the materials the builder receives.
- Do not edit `frontages.js`, which belongs to lane 3; ask in the PR for the one import line.
- IDs, footprints and lidar ground heights are in `landmarks_step2.json`. Spec details are in `STEP1_STEP2_ANSWERS.md` §3.

### Recorded facts and modelling leads

The *Recorded* column comes from the MHC inventory. The *To model* column is a list of **leads to confirm against the owner's reference captures** before building. Cite captures by `drive_id` only; do not treat this column as evidence.

| Landmark (source_id) | Recorded (MHC) | To model (confirm first) |
|---|---|---|
| House of the Seven Gables (8112) | SAL.3425, 1668, First Period; museum, single-family dwelling | Seven gables on the real massing; dark weathered clapboard; massive central chimney; steep roofs; second-storey overhangs; casement windows. The footprint (6 vertices) is simplified, so fit wings inside it |
| Jonathan Corwin House (7021) | SAL.1510, 1675, First Period; museum | Dark clapboard; steep front gables; framed overhang; central chimney; diamond-pane casements |
| Custom House (3502) | SAL.2571, 1819, Federal; customs house, museum, warehouse | Brick; hipped roof with balustrade and cupola; carved eagle; granite steps and columned entrance |
| Hamilton Hall (5150) | SAL.1126, 1806, Federal; hall | Three-storey brick; hipped roof; side elevation with tall arched or Palladian windows; marble/stone trim |
| Derby Wharf Light (11359) | SAL.904, 1870; lighthouse | Small square masonry tower with lantern and gallery, at the end of the wharf. The footprint is about 20 m² |

### Each landmark

- **Shape and detail:**
  - watertight roofs with real pitch and overhang;
  - the right gable count;
  - chimneys, trim, window bays and doors as confirmed;
  - a lighter Low path;
  - a collider equal to the footprint.
- **Ground:** from `H(x, z)` only.
- **Budget for all five** (VISUAL_STANDARD §6): ≤ +25 draw calls; ≤ +80k triangles on High; ≤ 4 new textures, 512², or 1024² with a reason; PBR only at Medium and above.
- **In the PR:** a turntable, plus in-game street and aerial shots for each, and Low/High triangles, draw calls and fps at the Essex St spawn. Label estimates.

---

## Part E — After Steps 1 and 2 (the rest of the roadmap)

1. **More landmarks, by importance, not by "has an MHC name".** Next tier:
   - Old Town Hall, the Peabody Essex Museum's East India Marine Hall, the Ropes Mansion, the Phillips House, the Pickering House, the Old Granite Courthouse;
   - the First Church and Tabernacle Church;
   - the Derby House and Narbonne House;
   - the Bowditch House, the Salem Athenaeum.

   Propose the list in a PR for the owner to reorder before modelling.
2. **Attributes into the procedural city.** The generic building code lives in `meshes.js`, which belongs to the lane 2 owner. Do not edit it. Write a short proposal (PR description or `docs/`) for how `height_m`, `roof`, `roof_hex`, `wall` and `front_edge` should drive `buildGenericBuilding`; the meshes owner implements it.
3. **Downtown frontages**, per building, never per street. Hand-built downtown frontages are lane 3's (AI 3) work. Coordinate on `AI_TASK_BOARD.md` before taking any street, so two workers never claim the same buildings.
4. **Props and spawn candidates** go to the trees/props/people lane (AI 2) as data. Only sidewalk positions (`RoadIndex.at() == 1`), never carriageway or water.
5. **Refresh tooling:** keep `build_attributes.py` re-runnable, so the data can be rebuilt when MassGIS republishes parcels or MHC records.

---

## Part F — Standing rules (unchanged, restated)

- No terrain, roads, loaders, chunk systems or merged street meshes. The game owns those.
- No PSX look or 256² textures. High is tuned to the owner's Galaxy S25; Low must stay light.
- No street-view, Mapillary or Google imagery committed, traced, cropped or used in textures. Links are leads only.
- No real business names, logos or readable brand text in shipped models or textures.
- Every binary needs its licence alongside it. Only original or CC0 work, or public data with its credit.
- Label measured, recorded and estimated honestly, in data and in PR text.
- Keep survival and RPG mechanics out of this milestone.

---

## Part G — Acceptance checklist for your next delivery

**Step 1 revision** (PR `ai/building-attributes`):
- [ ] `python3 -I tools/check_attributes.py` → **0 errors**; front-edge agreement ≥ 90% reported.
- [ ] Generator fetches public sources itself, with whitelisted `outFields`; no `--local-bundle`; no owner or sale fields.
- [ ] Historic names rebuilt from MHC points: ≥ 3,300; trade names held out to `trade_names_review.csv`.
- [ ] `year_built` follows MHC precedence; counts of each source in `index.json`.
- [ ] Addresses keep ranges, halves and REAR.
- [ ] `style` and `form` split, with the raw→value mapping published.
- [ ] Principal-building rule applied; outbuildings labelled.
- [ ] Heights measured from 3DEP lidar where possible; fallback rule documented.
- [ ] Roof and wall rules documented, with a 30-building check and hit rate.
- [ ] `roof_hex` computed in-script (1 m inset, shadows and vegetation excluded), documented as apparent aerial colour.
- [ ] Party walls at 1.5 m tolerance; downtown count and one block shown.
- [ ] `index.json` sources and licences complete (City of Salem credit for adjacency; MHC layer named).
- [ ] PR text: real inputs, validator output, before/after numbers for B1–B13, measured vs estimated.

**Step 2** (PR `ai/landmarks`):
- [ ] Five entries in `landmarks.js` via `FRONTAGES`; no edits to other owners' files.
- [ ] Each confirmed against reference captures (cited by `drive_id`); estimates labelled.
- [ ] Budgets met; turntable, street and aerial shots; Low/High numbers at the Essex St spawn.
