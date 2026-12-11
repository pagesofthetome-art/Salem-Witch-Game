# AI 3, round 2: buildings, façades, storefronts and night windows

**Lane:** urban assets → **buildings & façades**
**Branch:** `ai/r2-buildings-facades`
**Read first:** `VISUAL_STANDARD.md` (shared by all three helpers). It covers the S25 defects, the reference captures and their rules, the palette, assets and the phone budget.

Your four Essex St frontages (source IDs 4779, 4576, 2189, 7641) are merged and render on the owner's S25. The S25 screenshots show the rest of the city as rows of identical beige boxes, with a brick texture that is far too big and too orange. Round 2 makes Salem's blocks read as Salem: its brick commercial rows, painted clapboard houses, cornices, storefronts and window rhythm. Every building you touch must be backed by a reference capture.

## Files you own

| File | What you own in it |
|---|---|
| `dist/3d/buildings.js` | All of it. **New this round.** `makeBuildingMaterials(anisotropy)` and `buildGenericBuilding(b, H, mats, geo, ctx)`: return a collider to replace the built-in walls/roof for *any* footprint, or `null` to keep it. `geo` gives you the cell's shared `walls`/`bricks`/`roofs` batches; `ctx.rand` is a seeded generator per footprint. |
| `dist/3d/frontages.js` | All of it (hand-built, evidence-led landmark frontages keyed by `source_id`) |
| `dist/3d/assets/tex/` | Original textures only |
| `dist/data/salem/frontages/` | Evidence index and notes |

Do **not** touch `meshes.js` (the built-in building loop stays as the fallback), `sky.js` or `square.js` (AI 1), or `trees.js`, `props.js`, `characters.js` (AI 2). The building palette and brick canvas inside `meshes.js` are the fallback. **Override them from `buildings.js`**: give your own materials in `makeBuildingMaterials` and use them in `buildGenericBuilding`.

## Tasks, in order

### 1. Brick scale and colour (S25 defect 10)

- Brick must read at real scale: **3 courses ≈ 0.20 m**, a 3 m storey ≈ 45 courses, running bond, mortar `#b8b0a2`. Set the texture repeat from wall metres, not per face.
- Colour: muted brown-red `#8a4f3f`–`#9b5e4a`, with per-building variation of a few percent. **Not orange, not saturated.** Check against the Essex St, Washington St and Front St captures at Clear 12:00 (match relationships, as the palette section explains).
- Check the frontages' brick canvas in `frontages.js` the same way, and fix it if it also reads oversized or orange.

### 2. A façade kit for generic buildings (defect 11)

In `buildings.js`, make a small procedural **modular façade kit**, the "Salem modular facade kit" the asset catalog lists as needed. Pick a family per footprint, then vary it:

| Family | Typical use | Cues |
|---|---|---|
| Brick commercial row (19th c.) | Downtown: Essex, Washington, Front St | 2–4 storeys; ground-floor storefront with large glass, transom and sign band; regular upper windows with stone lintels; corbelled/bracketed cornice; flat roof |
| Federal brick house | Chestnut / Federal-era streets | 3 storeys; symmetrical 5 bays; low hip roof; chimneys at the ends |
| Painted clapboard house | Side streets: Gedney, Margin, Crombie, Norman | 2–3 storeys; gable to street; 6-over-6 windows with trim; colours from the palette |
| Triple-decker | Residential side streets | 3 storeys, flat roof, stacked porches/bays |
| Modern infill / civic | Large-area footprints | Simpler panels, bigger glazing, flat roof |

- **Choose the family from evidence.** A capture for that address or block wins. Otherwise use footprint area, floors, street (downtown vs residential) and roof shape as rules, and say so.
- **Window rhythm** follows the façade width: bays 2.4–3.2 m, heads aligned across a façade, ground floor taller on commercial rows.
- **Storefronts:** generic sign boards (blank, or pictogram/generic words like "CAFE", "BOOKS"). **No real business names, logos or readable brand text**, even if the capture shows one.
- **Roofs:** gable/hip only where the footprint and captures support it; flat with parapet/cornice for commercial rows. Roof colours from the palette.
- Use the 500 original building shells on Drive (`Salem_Building_Shells_500_Unpacked`, inventory CSV in `04_Inventory_Preview_README`) as **style and proportion reference**. Their README says they were generated from scratch for this project. Do not ship their GLBs without the owner's OK; ask in your hand-back.
- **Batching:** add to the shared `geo` batches or a few of your own per cell. Never one mesh per building. Use atlas/vertex colour for variety instead of many materials.
- On **Low**, return `null` (fallback boxes) or your simplest variant only.

### 3. Night windows (defect 12)

- Hand-built frontages and kit buildings need lit windows after dusk, as the built-in boxes have (`emissiveMap: tex.glow`, intensity driven by the sky).
- Register new materials with `mats.ground.userData.salemSky?.register(mat, snowK, wetK, profileId)` so they get night glow, wet and snow. A random 30–60 % of windows lit, warm `#ffcf8a`; shopfronts brighter until ~22:00.

### 4. More evidence-led frontages

`dist/data/salem/frontages/evidence_index.json` lists candidates 1498, 3171 and 7800 as pending. Using the Essex St, Washington St and Front St captures and the Essex/Derby Square and Essex/Town House Square aerials:

- Build those three in `frontages.js` if the evidence is high-confidence.
- Add up to three more downtown frontages where a high-confidence capture shows the whole façade.
- Record each one's `drive_id`s, address, confidence, and what is measured, estimated from the capture, or procedural.

### 5. Aerial read

From the aerial view, rooftops should show what the aerial captures show: flat commercial roofs with parapets and HVAC boxes downtown, pitched roofs in residential blocks, a few chimneys. Add simple roof clutter (vents, HVAC boxes) to flat roofs, batched.

## Done means

1. S25 defects 10, 11 and 12 are fixed, each with a before/after **match-shot pair** (street + aerial, Clear 12:00) and a night shot (Clear 21:00), citing the `drive_id`s used.
2. On a walk down Essex St and Washington St, no two adjacent buildings are visibly the same colour, family and window layout, and nothing has a real business name.
3. Budget held (VISUAL_STANDARD §6). Report `renderer.info.render` triangles/calls on High and Low before and after. Low stays close to the fallback.
4. No console errors. Low quality still works. The single-file build still loads.
5. Your hand-back has a table: `source_id`, address, family, `drive_id`s, confidence, and measured / estimated / procedural for height, storeys, materials and details.
