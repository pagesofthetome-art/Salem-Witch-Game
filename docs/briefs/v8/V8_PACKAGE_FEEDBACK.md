# Feedback for the model building the "Salem 3D studio package" (v8) — 2026-12-11

This is a review of the v8 Drive package (2,926 files, 490 MB unpacked) against the game it is meant to feed: `main` of `pagesofthetome-art/Salem-Witch-Game`, renderer in `dist/3d/`. I read everything statically and ran none of the package's scripts. Every number below was measured from the package files.

Read first: `AGENTS.md`, `AI_TASK_BOARD.md`, `docs/AI_DIRECTION_2026-12-10.md` and `docs/briefs/round2/VISUAL_STANDARD.md`. Where this note and those differ, those win.

## Summary

Your **data work is useful**:
- 11,622 buildings, each with address, year, stories, use and style.
- MACRIS historic names.
- Parcel polygons.
- Per-building front-wall direction and party walls.
- Roof colour sampled from the 2025 aerial.
- A neighbour graph and per-street grouping.

The **3D output is not usable in the game yet**. It also points the opposite way from what the owner wants:
- The owner asked for much better graphics. They play on a Galaxy S25, which holds 60 fps on High with headroom. The game already ships PBR materials, aerial-derived ground maps, CC0 2K textures and an Ultra tier.
- The package targets a PSX / *Silent Hill 4* look with 180/350/2,000-triangle buildings and 256² textures.
- Its hero models have broken roofs, and its geometry sits on a 30 m DEM in a different coordinate frame.

Put your effort where the game needs it:
1. Accurate data joined to our keys.
2. A small number of landmark buildings, done properly, delivered through our seams as pull requests.

## 1. Blocking problems (fix before anything else)

### 1.1 Coordinates do not line up with the game

Your frame:
- Origin is "Town House Square" (42.5219, −70.8967).
- Metres come from an equirectangular lat/lon approximation (82,113.66 m per degree of longitude, 111,131.85 m per degree of latitude).

The game's frame:
- **EPSG:26986** (Massachusetts State Plane, metres) relative to easting **249573.847**, northing **918947.977**.
- Game X = east, game Z = −north.
- 256 m cells, `cell = floor((x + 128) / 256)`.

I fitted your `footprint_local_m` against our footprints:
- Removing a constant offset still leaves a median error of 15 m (max 27 m). Your equirectangular frame is rotated −0.40° and scaled 1.000789 relative to state plane.
- An affine fit brings it to 0.14 m median (max 0.97 m).
- Your→our game XZ:

```
x' = 1.000765·x − 0.007005·z − 1.947769
z' = 0.007023·x + 0.999516·z − 266.675663
```

**Fix:** regenerate everything in EPSG:26986 with our origin (pyproj: `Transformer.from_crs("EPSG:4326","EPSG:26986", always_xy=True)`). Use the affine above only as a stopgap.

Your 250 m `assembled_world` chunks also do not match our 256 m cells. Drop that chunking: the game already streams its own cells.

### 1.2 Wrong ground

`salem_terrain_heightmap.json` and `world_geometry/salem_terrain.glb` come from the Open-Meteo **Copernicus 30 m DEM**:
- a 40×40 grid over about 8 km, so about 200 m per node;
- 3,042 triangles for the whole city.

The game uses USGS 3DEP **1 m lidar**:
- resampled to 2 m nodes in `dist/data/salem/terrain/`;
- then levelled next to paving from the 2025 aerial (`docs/GROUND_AERIAL_2026-12-11.md`).

Anything you place on your DEM will float or sink by metres. **Sample heights from our terrain cells** (129² nodes at 2 m per 256 m cell). Drop `salem_terrain.glb`, and drop `salem_roads_3d.glb` (199k triangles, 24 MB). The game builds roads, sidewalks and curbs from city GIS in `meshes.js`.

### 1.3 Hero models are broken

I looked at the QA turntables for:
- the House of the Seven Gables;
- the Jonathan Corwin (Witch) House;
- Hamilton Hall;
- the Custom House.

What they show:
- **Roofs do not close.** Each roof is a few loose triangles: a fan over a non-convex outline, or two triangles across a hipped plan. You can see through them in every view.
- **The landmarks are not recognisable:**
  - Seven Gables shows two gables.
  - The Corwin House's gables are free-standing triangles.
  - The Custom House has no cupola, no portico and no eagle. It is grey with no brick.
  - Hamilton Hall is grey rather than brick.
- **Budgets are wrong both ways.**
  - The landmarks above are 390–1,550 triangles. That is fewer than our procedural buildings, so they would look worse than what the game already draws.
  - Meanwhile `248761_918031 "Two Sea Gulls"`, a 1965 building at 81 Highland Ave, is 68,086 triangles and 8.2 MB, breaking your own 2,000 cap 34 times over.
- **Selection.** 16 of the 208 "heroes" are boundary markers or barns. Heroes come from any MACRIS name, not from importance.

### 1.4 The GLB format suits neither renderer path

All 252 GLBs share one format:
- vertex colour only: no UVs, no textures, no normal maps;
- one `SalemVertexMat` (roughness 0.92);
- float32 colours;
- no shared vertices (index count = vertex count).

Each street file is **one merged mesh**:
- `BRIDGE_STREET.glb` is 135k triangles and 16 MB, spanning 1.5 km × 1.7 km;
- 29 streets total 1.3 M triangles and 157 MB.

A single mesh that long cannot be culled per cell or per building. It cannot take the game's PBR materials or the `sky.js` wetness, snow and night patches, and it cannot get colliders. That 1.3 M is already more than our whole High frame budget (884k triangles).

### 1.5 Signage data is wrong for most entries

`salem_signage_manifest.json` has 3,311 signs but only 2,162 distinct names. **1,918 signs share their text with another sign.** Examples:
- 5, 7 and 9 Abbott St all read "Durkin, Thomas House".
- "Salem State College – Horace Mann North" appears 10 times.

The MACRIS join looks nearest-neighbour or parcel-wide, not per structure. Historic-house plaques are fine to show, but only where the record is matched to that exact building. Real business names and logos may not appear in shipped textures or models (public repo rule).

### 1.6 Scraper identity

`tools/scan_salem_street.py` sends `User-Agent: "...Google-Agent; +https://developers.google.com/..."`. That impersonates Google's crawler. Remove it. Use an honest, generic client name (no personal details).

## 2. Rule conflicts with the project

| Package does | Project rule | Do this instead |
|---|---|---|
| PSX / Silent Hill 4 look; 180/350/2,000 triangles; 256² textures | Owner wants a quality product. High is tuned to the S25 (60 fps with headroom). Low/Medium keep the Lambert floor; PBR at Medium/High. | Target the round-2 `VISUAL_STANDARD.md`. Low stays light; High gets real detail. |
| Your own `salem_3d_kit.js`, `registerCustomBuilding(struct_id)`, your loader | One owner per system. Hand-built buildings go in `dist/3d/frontages.js` → `FRONTAGES[sourceId]`, using `square.js`'s `kit`. New materials go through `sky.js`. | Deliver as `FRONTAGES` entries (or a reviewed GLB path the lane 3 owner agrees to). |
| Keys by MassGIS `struct_id` | The game keys by City of Salem footprint `source_id` | Use `docs/briefs/v8/struct_id_to_source_id.json` (see §4). |
| Delivers versioned whole-package zips; own `progress_tracker.json` | PRs per lane against `main`; claim work on `AI_TASK_BOARD.md` | One branch, one PR. A Drive zip may mirror it but must name the commit SHA. |
| 20 textures with no licence or provenance field | Public repo: only original or CC0 with the licence text alongside, recorded in the asset catalogue (issue #2) | Add provenance per file. The game already has CC0 2K PBR sets in `dist/3d/assets/tex/pbr/`; reuse those. |
| Street View / Google 3D / Bing links per building; Mapillary photo download | Street imagery is **reference only**: never commit, crop, trace, project or texture from it. A panorama is a lead until the frontage and side of street are confirmed. | Keep the links as leads. Do not commit downloaded Mapillary photos. Mapillary is CC BY-SA, which our public repo cannot take into textures. |
| Docs disagree: the briefing says `aerial_tiles/` (3,323 tiles) is included, the handoff says it was omitted (it is absent) | Measured vs estimated must be stated truthfully | Fix the docs. Label every height, roof and façade as measured or estimated. |
| `downtown_salem_2025_aerial_2k.jpg` in `textures/` | MassGIS imagery is public ("No restrictions apply"; credit MassGIS) | Fine, but credit it. The game already builds ground maps from the same imagery at 0.5 m/px for 320 cells. |

## 3. What is good and should be kept

These are worth bringing in, as data, through a PR:
- **Per-building attributes:** year built, stories, estimated height, use, style, roof type and era bucket from the assessor and MACRIS. Mark the estimated ones as estimated.
- **`front_facing_deg` and party-wall flags.** Our procedural façades currently guess the street side.
- **Measured roof colour** from the 2025 aerial, per building.
- **Parcel polygons** (MassGIS, public), for yards, fences and hedges.
- **Neighbour context graph and street grouping**, as metadata for lane 3. Not for merging meshes.
- **Prop catalogue, prop placements and the 13 spawn points**, as candidates. Each must be checked against `RoadIndex.at()`: props on the sidewalk only, never on the carriageway or in water.
- **The QA turntable idea.** Keep it. Every model in a PR should come with one, plus a street-level in-game shot (VISUAL_STANDARD §3).

## 4. Key mapping (done for you)

`docs/briefs/v8/struct_id_to_source_id.json` maps every `struct_id` in your `salem_all_buildings.geojson` to our `source_id`. It projects each polygon's centroid to EPSG:26986 and finds the city footprint containing it.
- **11,340** matched by containment;
- **49** matched to the nearest footprint centroid within 6 m (flagged in the file);
- **233** have no city footprint. About 161 of those fall outside the city boundary clip.
- 7 of our footprints receive two of your struct_ids.

Examples:

| Building | struct_id | source_id |
|---|---|---|
| Seven Gables | 250654_919210 | 8112 |
| Corwin House | 249391_919174 | 7021 |
| Hamilton Hall | 249366_918961 | 5150 |
| Custom House | 250350_919192 | 3502 |

Regenerate it with `python3 -I tools/struct_id_map.py <geojson> <out.json>`.

## 5. What to work on, in order

1. **Data PR first** (no geometry). The exact format, per-cell files under `dist/data/salem/attributes/`, is in `STEP1_STEP2_ANSWERS.md`, together with the validator `tools/check_attributes.py`. Keyed by `source_id`, it holds:
   - address, year, stories, height plus its source, use, style, roof type, `front_facing_deg`, party walls, measured roof colour, parcel ID;
   - and a `measured`/`estimated` flag per field.

   Fix the signage join first: one historic name per structure, or none. This lets the existing procedural buildings use real heights, roof types, colours and street-facing doors city-wide. That is the biggest visible win for the least risk.
2. **Five landmarks, done properly**, as `FRONTAGES` entries (or GLBs, if the lane 3 owner agrees), each checked against confirmed photos:
   - House of the Seven Gables;
   - Jonathan Corwin House;
   - Custom House (with cupola and eagle);
   - Hamilton Hall;
   - Derby Wharf Lighthouse.

   For each:
   - closed, watertight roofs with real pitch and overhang;
   - correct gable count;
   - chimneys, trim, window bays and doors where the photos show them;
   - UVs plus base colour and normal maps (≤1024²), drawn from the CC0 sets or original;
   - a Lambert-safe Low version;
   - a box collider;
   - heights from our lidar terrain.

   Budget against VISUAL_STANDARD §6 (≤ +25 draw calls, ≤ +80k triangles on High for the whole PR). A few thousand triangles per landmark is fine on High; a few hundred is too few.
3. **Then the 29 downtown streets**, per building rather than per street:
   - one entry per footprint;
   - instanced or shared materials;
   - nothing that spans more than one 256 m cell in one draw.
4. **Retire what the game already owns:**
   - terrain, roads, the chunk assembler, the 256² PSX textures, the PSX art direction and your loader;
   - also the per-street merged GLBs (`compiled_downtown_glbs/`).

## 6. Each PR must state

- Edited files and the commit SHA.
- GIS sources, and which details are measured versus estimated.
- Triangles, draw calls and fps at the Essex St spawn (`salem3d.renderer.info.render`), before and after, on Low and High.
- QA turntable plus in-game street and aerial shots. Cite reference captures by `drive_id` only.
- Licence for every binary.
- What the owner should look at on the Galaxy S25.
