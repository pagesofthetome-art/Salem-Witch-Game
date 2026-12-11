# Brief: AI 1, renderer & weather

**Your lane:** road surfaces and wet asphalt (lane 2 in `docs/AI_DIRECTION_2026-12-10.md`).
**Branch:** `ai/road-surfaces`.
**Base:** `main` at commit `ed51e86` (public GitHub repo `pagesofthetome-art/Salem-Witch-Game`). Branch from `main` and open your PR against `main`. It is also the `repo/` folder in your package.

You wrote the V5/V6 renderer handoff. None of it is in the game yet. This lane takes the part that matters most on screen and puts it into the real files. Do not ship the stand-alone modules beside them.

## Files you own

- `dist/3d/sky.js`: the whole file.
- `dist/3d/meshes.js`: only the road, sidewalk and curb code:
  - `addRibbon`, `addCurb` and `RoadIndex`;
  - the road loop in `buildCell` (from `lines.forEach` to `buildSquareStreets`);
  - the `ground` and `sidewalks` entries in `makeMaterials`;
  - the mesh list near the end of `buildCell`.

Do not edit any other file. If you need a change elsewhere, write it in your PR description:
- `characters.js`, `trees.js`, `main.js` and `index.html` belong to AI 2;
- `frontages.js` belongs to AI 3;
- `square.js` is the finished square.

## The task

1. **Split the road meshes.** Today the `ground` geometry holds the carriageway asphalt and also the road-edge skirts where there is no sidewalk. `sideG` holds sidewalks, granite curbs and their skirts.
   - Make four surfaces: carriageway asphalt, road edge/skirt, curb, and sidewalk.
   - Keep `mats.ground` and `mats.sidewalks` working: `square.js` uses them for parking lots, plaza paths and steps. Add new materials beside them.
   - Draw calls may grow by at most two per cell.
2. **Surface profiles.** Tag each surface's material with a profile (`asphalt`, `roadEdge`, `curb`, `sidewalk`; parking lots stay `asphalt`). Keep a small registry with stable IDs per streamed cell, cleared before the cell is disposed.
3. **Replace the wet sheen.**
   - `uSheen` in `FOG_FS` is `wetness × wetK × 1.6` added straight on top of the colour. It ignores the surface normal and roughness, so wet roads read like mirrors and curbs glow with them.
   - Replace it with a normal-aware, roughness-based response from your V5 profile:
     - asphalt dry: reflectivity about 0.006, roughness 0.96;
     - asphalt wet: reflectivity at most 0.105, roughness 0.58;
     - sidewalk and curb: their own, weaker values.
   - Feed it the accumulated `this.wet` and `this.snow` that `sky.js` already tracks, never the raw rain rate.
   - Street lamps (`lightPool` in `meshes.js`, the square's acorn globes) should streak a little on wet asphalt at night.
4. **Low quality stays as cheap as it is now.** `setQuality("low")` uses the `lite` shader path; keep it byte-for-byte as light.
5. **Optional second PR, only after 1–4:** move useful light-rig values from `salem-lighting-director.mjs` into `sky.js` presets. No second sun, clock, exposure control, composer, screen-space reflections or WebGPU in this lane.

## Done means

- Dry daylight roads look matte, never glossy.
- In rain at dusk and wet at night, asphalt picks up sky and lamp light with soft falloff. Curbs and sidewalks are clearly less shiny. Snow still covers everything.
- There are no console errors in `dist/3d/` or in the single-file copy (`python3 tools/build_single_file.py`).
- You report triangles, draw calls and fps before and after, at Low and High, at the default spawn and on Washington St. Use desktop and a touch emulation (Pixel 7 profile).
- You give a short checklist the owner can run on their Samsung Galaxy S25: what to look at, where, and in which weather.
- Before/after screenshots from the same four camera spots: noon dry, rain dusk, wet night, snow.

Hand back as the package's `MANAGERS_NOTE.md` describes.
