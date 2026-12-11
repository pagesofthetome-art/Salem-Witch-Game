# AI 1, round 2: roads, curbs, markings and daylight

**Lane:** renderer & weather → **roads & lighting**
**Branch:** `ai/r2-roads-lighting`
**Read first:** `VISUAL_STANDARD.md` (shared by all three helpers). It covers the S25 defects, the reference captures and their rules, the palette, assets and the phone budget.

Your round-1 work (split road meshes, surface profiles, wet shader, light rig) is merged and runs at 60 fps on the owner's S25. Round 2 is about making Salem's streets *look right* from the sidewalk and from the air, and about the daylight that makes the asphalt look navy.

## Files you own

| File | What you own in it |
|---|---|
| `dist/3d/sky.js` | All of it: lights, sky, fog, surface profiles, wet/snow shader |
| `dist/3d/meshes.js` | **Road section only:** the road loop at the top of `buildCell`, `addRibbon`, `addCurb`, `densify`, `RoadIndex`, `addLamps`, `lightPool`; the `asphalt` and `sidewalk` canvases in `makeTextures`; the `walk`/`asphalt`/`granite`/`skirt` colours; `buildTerrain`'s park/grass colouring where it meets roads. Also `makeMaterials` entries for `ground`, `roadEdge`, `curb`, `sidewalks`, `posts`, `lanterns`, `pools`, `halos`. |
| `dist/3d/square.js` | **Only the crosswalk block:** the `zebra` helper and its call list (search `Continental (zebra) crosswalks`). Nothing else in `square.js`. |
| new `dist/3d/markings.js` (optional) | If you build the road-marking kit as its own module, put it here and call it from the road section. |

Do **not** touch the building loop in `buildCell`, `buildings.js`, `frontages.js` (AI 3), or `trees.js`, `props.js`, `characters.js`, `main.js` (AI 2).

## Tasks, in order

### 1. Daylight and asphalt colour (S25 defect 1)

The day hemisphere colour is `0xd6e4f0` (cool blue) and the asphalt vertex colour is `#55575c` (blue-grey). Together they read dark navy at noon.

- Re-balance the daylight in `sky.js` so the sun is warm, the sky fill is mildly cool, and neutral greys stay neutral. Check the concrete sidewalk: it should look light warm-grey at Clear 12:00, not blue.
- Move asphalt to the palette in `VISUAL_STANDARD.md` §4 (`#5d5c59` recent, `#706d68` worn). Vary it per street: arterials such as Washington St and MA-114 darker and fresher; side streets such as Gedney St and Margin St more worn. Use `rd.id` hashed for a stable choice, plus a few patch rectangles.
- Keep the round-1 surface profiles: dry asphalt stays matte; wet only when it rains.
- Check under Cloudy and Fog as well, so nothing goes purple or blue there.

### 2. Crosswalks (defect 2)

Six `zebra()` calls in `square.js` overlap and double at the square. Using the Gedney St, Margin St and Holyoke Square captures plus the Holyoke Square and Norman/Margin aerials:

- Keep only crosswalks the captures show. One per crossing; stripes parallel to the traffic direction, ~0.6 m bars with ~0.6 m gaps; stop bar 1.2–1.5 m before the stripes. Check each crossing against an aerial.
- Stripes must not overlap each other or run onto the sidewalk or curb. Clip them to the carriageway with `RoadIndex.at() === 2`.
- Use one batched mesh per cell for paint, with `polygonOffset`, so it does not z-fight. Register it with the `paint` surface profile.

### 3. Curbs, slab ends and driveway aprons (defects 3 and 4)

- **Slab ends:** where a sidewalk ribbon ends at a junction, it currently sticks out past the crossing street's curb. Trim the end square to the crossing curb line, or round it to a corner radius (~3 m on arterials, ~1.5 m on side streets). Check every junction in the 49 loaded cells from the aerial view: no slab may poke into a carriageway.
- **Driveway gaps:** where the curb is broken, add a dropped curb: a sloped apron the width of the gap, down from `WALK_Y` to `ROAD_Y`. Never leave an open face. At marked crossings, add ADA curb ramps (a sloped section plus a darker tactile pad).
- Granite curb colour and a 15 cm reveal, as in the palette.

### 4. Grass over the road (defect 5)

At some junctions the park/grass terrain colour shows on the carriageway. Look at `buildTerrain`'s park test and the terrain's `polygonOffset`. The road must always win over terrain where `RoadIndex.at() >= 1`. Fix it at the cause (terrain colour/height under paved areas), not by lifting the road further.

### 5. Road-marking kit (only where captures show markings)

The asset catalog lists a road-marking decal kit as needed. Build it procedurally:

- double-yellow centre lines;
- white edge lines and parking-lane ticks;
- stop bars and stop text.

Place markings **only** on streets whose captures show them, and record which captures in a small table in your module (`street → drive_ids`). Streets with no evidence stay unpainted. Painting everything would be invented data.

### 6. Lamps and night

- Keep the number of `registerLight` lights constant. Toggle intensity to 0 instead of `visible`, so changing quality or time does not recompile shaders (found in the round-1 review).
- Compare lamp style and spacing against the Essex St and Washington St captures. Downtown Salem uses black acorn/lantern-style heads. Note it in your hand-back if the posts in `addLamps` should change shape. If you change them, keep them batched.

## Done means

1. All of S25 defects 1–5 are fixed, each with a before/after **match-shot pair** (street + aerial, Clear 12:00) and one Rain 19:00 shot, citing the `drive_id`s used.
2. No crosswalk, slab, apron or marking crosses into a place it should not, checked from the aerial over all 49 cells around the Essex St spawn.
3. Budget held (VISUAL_STANDARD §6). Report `renderer.info.render` triangles/calls on High and Low before and after.
4. No console errors. Low quality still works. The single-file build still loads (`python3 tools/build_single_file.py --esbuild <path>`).
5. You list everything that is estimated (lane widths, corner radii, paint wear) versus taken from GIS or a capture.
