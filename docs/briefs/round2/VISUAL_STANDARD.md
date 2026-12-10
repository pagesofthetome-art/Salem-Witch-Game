# Salem 3D: round-2 visual standard (all three helpers)

**Date:** 2026-12-10. **Applies to:** AI 1 (roads & lighting), AI 2 (trees, props & people), AI 3 (buildings & façades).

The owner played the combined build on a Galaxy S25 and it holds **60 fps on High** (22 pedestrians, 49 cells). Speed is fine. The problem is that the city does not *look like Salem* yet. Round 2 is a look-and-accuracy pass. Every change in this round must be backed by a reference capture and checked from the street and from the air.

## 1. What the owner saw on the S25 (the defects this round fixes)

| # | Defect in the S25 screenshots | Lane |
|---|---|---|
| 1 | Asphalt reads dark navy-blue in daylight; real Salem asphalt is a warm, worn mid-grey with patching | AI 1 |
| 2 | Zebra crosswalks doubled and overlapping at the square, stripes running into each other | AI 1 |
| 3 | A sidewalk slab end sticks out past the curb line at a junction | AI 1 |
| 4 | Raw gap in the curb at driveways: no apron or ramp, just a missing face | AI 1 |
| 5 | Grass / park colour bleeding over the carriageway at a junction | AI 1 |
| 6 | A tree trunk standing in the road / crosswalk at Holyoke Square | **Fixed by the manager** (trees inside a carriageway are now dropped). AI 2 owns tree placement from here. |
| 7 | Every street tree is the same green "lollipop" cone | AI 2 |
| 8 | No street clutter: no hydrants, signs, benches, bins, poles, meters | AI 2 |
| 9 | A pedestrian walking on the grass strip | AI 2 |
| 10 | Brick texture far too large and too orange/saturated | AI 3 |
| 11 | Rows of identical beige boxes; no storefronts, cornices or window rhythm | AI 3 |
| 12 | The hand-built frontages go dark at night (no lit windows) | AI 3 |

## 2. Reference captures: where they are and the rules

The owner has organised **111 reference captures** on Google Drive (98 street-level, 12 aerial, 1 unclassified):

- Folder **"Aerial View and Street"**: https://drive.google.com/drive/folders/1e6VAVLZHhBVtNP9YRGmr9_fyjBJ8unPD
- Manifest: **`Salem_Street_Photo_Reference_Module.json`**: https://drive.google.com/file/d/1TX0eXoTLY_lo0W1BkK2P-0bfDMXZvN7J/view. Each photo has `drive_id`, `street`, `visible_address`, `label_confidence`. **Use `drive_id` as the key**; filenames may change.

| Folder | Captures | Folder ID |
|---|---|---|
| Aerial Views | 12 | `1IcGt1Re_CGLyOx_0Q1NO-dGu4YvavNuH` |
| Barton Square | 15 | `1l-SWsRaRm4Xuzn-0nJY8_yLDYoxAn83S` |
| Crombie St | 13 | `1RNam7Td9-BTahc_dCM2rfLkPR9_4b0uk` |
| Essex St | 18 | `1VqTZ9ysb6myNh5-WMhoPMti06FxXS2Bn` |
| Front St | 3 | `1QcYdGzPjZFvt8M0joT3ZbTp8WjFJoKM8` |
| Gedney St | 10 | `17YnBzLjP752OgYCuk82ZNFF8HNoYhLAa` |
| High St | 3 | `1FHKEkYBPDJF6XCeC6CfRTCl-sWpgseuE` |
| Holyoke Square | 5 | `1tiWvNUNFPBXT2s0uPONU1wjPz4pDno0s` |
| MA-114 | 3 | `187DXVMMPCPEZ1E1QoExdGAqQZ3oY3F1w` |
| Margin St | 8 | `1RbcnNGzAo6aDb5_zyqpdQ_1AFjFAxUU-` |
| New Derby St | 1 | `1E5rMqGZ2iIc1WkmQRTsroI1s0MOwrXKK` |
| Norman St | 1 | `1JN4kLsZw5oHfM6gqbHpeKhYWdslCH3Zq` |
| Washington St | 18 | `1w_VKyMlt_MEuPWOT2DKvik9RKfAEG6iH` |

The aerial captures cover Essex St with Derby Square and Town House Square, High St, Holyoke Square, Norman/High, Norman/Margin, Washington/Front, and two downtown overviews.

### The rules

1. **Reference only.** Most captures are screenshots of a commercial street-imagery service. **Never commit them, never crop, project or trace them into a texture, and never put them in the build.** The repo is public.
2. **Draw your own.** Textures are original: procedural canvas (as `meshes.js` and `frontages.js` already do), or images you made yourself. Match *proportions, rhythm, colour family and material* from the capture, not its pixels.
3. **GIS wins on position.** Footprints, street centrelines, widths and tree points come from the city GIS and stay where they are. Captures decide *what a thing looks like* (material, colour, storefront, cornice, curb type, paint, clutter) and *whether a thing exists* (a crosswalk, a hydrant, a sign). They do not move geometry. If a capture disagrees with GIS on position, report it; don't "fix" it by hand.
4. **Cite every change.** In your hand-back, each building, street segment or prop group you changed lists the `drive_id`s it is based on, the address, and the manifest's `label_confidence`. Medium/low-confidence captures must be checked against an aerial before you rely on them.
5. **No real business names, logos or readable brand text** on signs, awnings or windows. Generic signs ("CAFE", "BOOKS", a pictogram, a blank board) are fine.
6. **Say what is estimated.** Every footprint is still `measured: false` for height. Write "estimated from capture" or "procedural" in code comments and in the hand-back. Never call an estimate surveyed.

## 3. Match shots: how every change is checked

For every area you change, produce **a pair of in-game shots** and name the capture each one matches:

- **Street shot:** eye height (1.6 m), from roughly where the reference capture was taken, facing the same way.
- **Aerial shot:** about 120 m up looking down at 60–70°, framed like the nearest aerial capture.
- Take both at **Clear, 12:00**. Take one extra at **Rain, 19:00** (wet roads and lamps on).
- Take them **before and after** your change.

How to place the camera (browser console, game served locally):

```js
salem3d.player.x = X; salem3d.player.z = Z; salem3d.player.yaw = YAW;   // x = east m, z = -north m
salem3d.debugCam = [cx, cy, cz,  lx, ly, lz];   // fixed camera at (cx,cy,cz) looking at (lx,ly,lz)
salem3d.debugCam = null;                        // back to the player camera
```

The Weather and `+2 h` buttons set the conditions. To find a building, look up its footprint `source_id` (the number after the last `-` in `SAL-BLDG-CITYFP-<n>`) in the city data and use the ring's centre.

**In public PRs, cite the capture by `drive_id` only.** Do not paste the reference image into GitHub. Put your own in-game shots in the PR.

## 4. Palette (start here, then check against the captures)

Starting values for daylight under Clear. Sample captures in flat, shadowless areas, then compare in-game at Clear 12:00. Photos are tone-mapped, so match *relationships* (asphalt darker than sidewalk, granite lighter than asphalt, brick redder but not orange) more than absolute hex values.

| Surface | Start value | Notes |
|---|---|---|
| Asphalt, recent | `#5d5c59` | Warm neutral grey. **No blue.** The current `#55575c` plus a cool sky ambient reads navy. |
| Asphalt, worn | `#706d68` | Lighter, more aggregate; tar-sealed cracks darker `#3f3e3c` |
| Patch / utility cut | `#4a4946` | Rectangular, sharp-edged |
| Concrete sidewalk | `#a7a399` | Joint lines every ~1.5 m |
| Brick paving (Essex St pedestrian blocks, check captures) | `#8b5a4a` | Herringbone or running bond; small scale |
| Granite curb | `#9a9890` | 15 cm reveal |
| Road paint white | `#d9d6cc` | Never pure white; worn |
| Road paint yellow | `#c9a43a` | Centre lines where present |
| Brick façade | `#8a4f3f`–`#9b5e4a` | Muted, brown-red. **Not orange.** Mortar `#b8b0a2`. |
| Painted clapboard | `#d9d2c0`, `#6f7a73`, `#8d4a3c`, `#c7b07a`, `#3e4a52` | Historic colours: off-white, grey-green, barn red, ochre, slate |
| Trim | `#e6e0d2`, `#2c2f2e` | White or near-black |
| Roofs | `#3a3d40`, `#4a4542`, `#5a5048` | Asphalt shingle / slate; copper-green only on landmarks |
| Street-tree canopy (summer) | `#4f6b36`–`#6f8a4a` | Vary by species; trunks `#4a4038` |

**Scale:** a US modular brick is about 0.20 × 0.067 m per course including mortar, so 3 courses ≈ 0.20 m and a 3 m storey ≈ 45 courses. One clapboard ≈ 0.10–0.12 m exposure. Window heads line up across a façade.

## 5. Assets: what is available and what may ship

The owner's Drive holds many packs. **The repo is public**, so a file can only be committed if its licence allows redistribution and the licence text goes with it. Anything else may be used *as reference only*.

| Asset | Where | Status for this repo |
|---|---|---|
| Salem 500 Building Shells: original procedural GLBs, inventory CSV, generator script | `01_World…/Salem_Building_Shells_500_Unpacked` (`1NC5CMNkEenHqAcrVVAC99tQX2q2HZa9j`); README and inventory in `04_Inventory_Preview_README` | README says the shells were generated from scratch for this project. No licence file. Not address-accurate. **Use as massing/style reference and kit ideas.** Shipping a GLB needs the owner's OK first; ask in your hand-back. |
| 3D Model Library Batch 001 (meetinghouse, tavern, grave markers, lantern, pump…) | `10_Original 3D Asset Library` (`1gJxVDPj8Y40hr7CS9A3Pm7hDKzLwNgfK`) | Described as original. Same rule as the shells. Mostly 1692-era props, so not central to the modern street this round. |
| Essex frontage A01 GLB + material preview | `Aerial View and Street/AI Street Reference Automation/Salem Model Production Module v1` | Another AI's work; reference for AI 3. Same rule. |
| Asset use catalog | `01_World…/02_Salem_City_Map_and_Index/Salem_Asset_Use_Catalog.csv` | Lists the needed kits: street-prop kit, road-marking decal kit, modular façade kit. **These are this round's targets.** |
| Imersa Small Town, BarriersRetro, Retro Tree Pack | `01_World…`, `02_World…` | Licences allow game use but **forbid redistributing the files. Never commit them.** |
| URBAN.zip, Utility Infrastructure.zip, all_fences.zip, Cars.zip, Gas_station.rar, Industrial_exterior | `01_World…` | Licence **not audited**. Do not commit. You may inventory one and report its licence, but don't ship it. |
| PSX texture packs (Horror Textures, Rasterloom, SBS) | `06_Visuals…` | Horror/PSX style and licences unchecked. **Not for the street look.** Do not commit. |
| Props packs (PSX furniture, trash, barrels…) | `05_Props…` | Licences unchecked. Do not commit. |
| UAL1 character GLB | `dist/3d/assets/characters/` (already in repo) | CC0, shipped with licence. |
| `legalcode.txt` in `00_START HERE - Index and Rights` | Drive | The CC0 1.0 legal text only; it is not a rights index for the other packs. |

**Default:** build it yourself in code (procedural geometry + canvas textures), like the existing renderer. It ships cleanly and stays small. Only bring in a file asset if it is CC0/MIT-class, you put its licence next to it under `dist/3d/assets/`, and you load it with `assetURL()` (the single-file build embeds it).

## 6. Phone budget (S25 is the reference; Low must still run on mid-range phones)

Measure with `salem3d.renderer.info.render` at the Essex St spawn after all 49 cells have loaded. The combined build is the baseline: **High 884k triangles / 243 draw calls**, **Low 191k / 86**.

| Per lane, this round | High | Low |
|---|---|---|
| Extra draw calls | ≤ +25 | ≤ +6 |
| Extra triangles | ≤ +80k | ≤ +15k |
| Extra textures | ≤ 4 (512², 1024² only with a reason) | 0 new unless shared |
| New shader programs | ≤ 3 | ≤ 1 |

Instance or batch everything: one mesh per material per cell, not one per object. Keep the number of registered lights constant (toggle intensity, not `visible`), or every change recompiles shaders.
