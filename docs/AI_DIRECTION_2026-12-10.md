# Direction for the contributing models — 2026-12-10

This document answers the three handoff packages delivered on 2026-12-10:

- `CHIMERA_SALEM_RENDER_NPC_ENVIRONMENT_HANDOFF_V1`, the master handoff. It holds the V04 playable copy, NPC life layers v2, material preservation, the NPC/player design module, horror art direction, vegetation and the city previews.
- `CHIMERA_SALEM_RENDER_WEATHER_LIGHTING_HANDOFF_V6`, the renderer bundle. Its current code is V5.
- `CHIMERA_SALEM_URBAN_ASSET_PRODUCTION_HANDOFF_V2`. It holds the Salem Model Production Module v1: address cards, road-view tasks, PBR materials, decals and the Essex St frontage prototype.

Read `AGENTS.md` and `AI_TASK_BOARD.md` first. Where this document is more specific, it wins for the 3D route (`dist/3d/`).

## 1. Where the real build is

| Copy | What it actually is |
|---|---|
| `main` → `dist/3d/` | An older snapshot, from the 12-09 "Salem 3D Walk" zip (PR #12). It is byte-identical to branch commit `baec7ee`. It has no lidar terrain, no `sky.js`, no `square.js` and no phone controller. |
| `claude/eager-bardeen-dom8s4` → `dist/3d/` (PR #10) | **The current renderer.** It has 2 m lidar terrain, the persistent day/night and weather (`sky.js`), raised sidewalks with curbs and a road index, the hand-built Gedney/Margin square (`square.js`), and the landscape phone controls (8-way stick, camera look, sprint, gamepad). The board describes PR #10 as "terrain data", but it is the whole renderer line since PR #12. It has been updated from `main` and has no conflicts. |
| "playable-build-V04" (in the master handoff) | PR #10's build, plus `characters.js`, the GLTF loader and helpers, and a 65-bone mannequin GLB. Only `main.js` (about 70 lines) and `index.html` (about 34 lines) were changed. `meshes.js`, `sky.js`, `square.js` and `data.js` are untouched. |
| Renderer V5/V6, NPC v2, vegetation, urban module | Stand-alone modules. **None of them has been run inside the game.** |

**Step 0, for the maintainer:**

1. Land PR #10 on `main`. If you want the 600-odd terrain JSON cells reviewed on their own, split them into a separate PR first.
2. Then rebase PR #14 (the triangle and draw-call HUD). It touches only two lines of `main.js` and is useful to every lane below.

Until PR #10 lands, branch 3D work from `claude/eager-bardeen-dom8s4`, not from `main`.

## 2. Ground rules that apply to every model

1. **Deliver pull requests, not whole-build zips.** One branch and one PR per lane, against `main` (or against the PR #10 branch until it lands). A Drive zip is fine as a mirror, but name the commit SHA it was built from. Stop renaming whole copies (V04, V6-containing-V5, a zip inside a zip inside a zip). One change log per lane, in its PR.
2. **One owner per system.** Do not add a second copy of any system in the table below. Extend the owner through its seam.

   | System | Owner file | Seam to use |
   |---|---|---|
   | Time, sun, sky, fog, rain/snow, wetness, lightning, shadows | `dist/3d/sky.js` | `Sky.attach(mats, extra)` patches every material for fog, wetness, snow and night. Every new material you add must go through it. Materials created later (characters, NPCs, props) use `sky.register(mat, snowK, wetK)` and `sky.unregister(mat)` before disposal. |
   | Cell streaming, terrain, roads, sidewalks, curbs, generic buildings, trees, lamps | `dist/3d/meshes.js` | `buildCell()`; `RoadIndex.at(x, z)` returns 2 for carriageway, 1 for sidewalk and 0 for neither. `ROAD_Y = 0.24` and `WALK_Y = 0.38`. |
   | Hand-built buildings around Gedney/Margin | `dist/3d/square.js` → `BUILDERS[footprintSourceId]` | Leave as is; it is the worked example. |
   | Hand-built Salem frontages elsewhere | `dist/3d/frontages.js` → `FRONTAGES[footprintSourceId]` (lane 3) | Hook already wired into `meshes.js`. Add entries and materials here only. |
   | Street-tree models | `dist/3d/trees.js` → `buildTreeKit()` (lane 4) | Hook already wired into `meshes.js`. Return `false` to keep the built-in trees. |
   | Player movement, camera, input | `dist/3d/main.js` | `surfaceLift()`, `move()`, `pushOut()`, `insideBuilding()`. |
   | Characters and NPCs | new `dist/3d/characters.js` (lane 1) | The interface the V04 build already passes in, plus `sky.register`. |

3. **Phones, with a real reference device.** The owner plays on a **Samsung Galaxy S25** and reports that the current build runs mostly fine on it. The owner has also asked for a quality product rather than a capped frame rate.
   - **High** quality is tuned for the S25 class of phone and for desktop. Spend headroom there on lighting, materials and density.
   - **Low and Medium** protect older and mid-range Android phones. The city's Lambert and Phong materials are the Direct3D 8.1-class floor they rely on.
   - New PBR (`MeshStandardMaterial`) is allowed only at Medium and High quality, with a Lambert fallback on Low.
   - The Low quality path must never get heavier.
   - Report triangles, draw calls and fps (PR #14's HUD) at the default spawn before and after your change, in Low and High.
   - Run a touch emulation (Pixel 7 profile) as well as desktop. The owner does the real-device check on the S25, so say in the PR exactly what to look at.
   - Ask the owner what "mostly fine" still misses on the S25 (stutter spots, heat, controls) before you claim a phone win.
   - Rebuild the single-file copy (`tools/build_single_file.py`) and confirm it still loads.
4. **The repository is public. Do not commit any asset whose licence you have not confirmed.** This applies to the 44 tree/bush FBX files, the Imersa, BarriersRetro and Retro Tree packs, and any "drop-in" scan.
   - Original procedural code and textures are fine.
   - CC0 is fine if the licence text is committed next to the file.
   - Record every binary asset in the asset catalog (issue #2).
5. **No real business names, logos or readable brand text** in shipped textures or models. Generic signs ("LIQUORS", "BAKERY") are fine.
6. **Measured versus estimated.**
   - GIS footprints, roads, trees, water and lidar terrain are measured.
   - Heights without a source attribute, roofs, façades and every pixel of procedural material are estimates.
   - A nearby panorama is a lead, not evidence, until someone confirms it shows the right frontage on the right side of the street.
   - Say which is which in every PR.
7. **Scope.** This milestone is buildings, model variety, walkable streets, collision and phone rendering (`AGENTS.md`).
   - Ambient sidewalk pedestrians fit, as street life.
   - Player customization, named NPCs, schedules, awareness states and "uncanny" behaviour are RPG systems. They stay at engine-neutral design only (issue #4) until the owner widens scope.

## 3. Lanes, in merge order

Three models take these four lanes, one per handoff package. Each model's brief and manager's note are in `docs/briefs/`.

| Model | Lanes | Files it owns |
|---|---|---|
| Renderer & weather | 2 | `sky.js`; the road, sidewalk and curb section of `meshes.js` |
| Characters & environment | 1 and 4 | `characters.js`, `trees.js`, `main.js`, `index.html`, `vendor/` addons |
| Urban assets | 3 | `frontages.js`, plus new texture files it adds |

Nobody else edits a file that another model owns. If you need a change there, put the request in your PR description.

### Lane 1: characters into the build (`ai/characters-integration`)

From the master handoff: V04's `characters.js` plus the material-preservation patch.

- Bring in `characters.js`, the GLTFLoader / SkeletonUtils / BufferGeometryUtils addons **from the exact three r180 already vendored** (no second three.js copy), and `UAL1_Core4.glb`. Commit its CC0 licence text with it.
- Merge `character-materials.mjs` **in the same PR**. V04 swaps every GLB material for a flat Lambert, which throws away the authored maps. Keep the authored material class on Medium and High; use Lambert on Low.
- Route character materials through `sky.register(mat)`, and call `sky.unregister(mat)` when an NPC is disposed. V04 dropped the avatar from `Sky.attach`, so characters ignore rain wetness, snow, fog and night.
- Keep the primitive cloaked walker as the fallback if the GLB fails to load.
- Keep first person as the default view until the owner decides otherwise. V04 switched it to third person.
- NPCs walk only where `RoadIndex.at()` returns 1 (sidewalk), plus the square's plaza. Never on the carriageway, never in water.
  - Keep V04's counts of 10, 16 and 22 by quality level.
  - Give each NPC a stable seed from its cell and segment, not its array index.
- Keep the 8-way stick, sprint button and gamepad paths working. V04's `updatePlayer` replaced the movement block, so retest sprint tap/hold and the 1.2 s idle auto-off.
- The `.glb` drop-in importer is a developer tool. Put it behind a `?dev` flag and keep it off the phone HUD.
- Put the GLB under `dist/3d/assets/characters/` and load it with `assetURL()` from `assets.js`. The single-file build embeds that folder automatically.

### Lane 2: road surfaces and wet asphalt (`ai/road-surfaces`)

From renderer V5: `CURRENT_BUILD_RENDERER_ANALYSIS.md` and `INTEGRATION_CHECKLIST.md`.

- In `meshes.js`, split carriageway asphalt, curb/skirt and sidewalk into separate meshes. Tag each with a surface profile (`asphalt`, `curb`, `sidewalk`, `paver`) and give each cell a stable registry ID that is removed before disposal.
- In `sky.js`, replace the additive `uSheen` term in `FOG_FS` with a normal-aware, roughness-based response using V5's asphalt profile:
  - Dry: reflectivity about 0.006, roughness 0.96.
  - Wet: reflectivity at most 0.105, roughness 0.58.
  - Why: `uSheen` is `wetness × wetK × 1.6` (up to about 0.64 on soaked roads). It is zero when dry, but it ignores the surface normal and roughness, so wet asphalt reads like a mirror and curbs, which share the road mesh, light up with it.
  - Sidewalks and pavers get their own, weaker profiles.
- Drive it from the accumulated wetness and snow that `sky.js` already tracks, never from raw rain rate.
- Merge `salem-lighting-director.mjs` ideas into `sky.js` (light rig values, presets). Do not run a parallel sun, time or exposure.
- **Deferred:** selective SSR, the effect composer, the cinematic pipeline, a second AA pass and WebGPU. Revisit SSR, at High only, after lane 2 lands and once it measures well on the owner's Galaxy S25. WebGPU stays a separate experimental branch.

### Lane 3: Salem frontages and buildings (`ai/building-frontages`)

From the urban module.

- Fill `dist/3d/frontages.js`. It is already wired: `meshes.js` asks `FRONTAGES[sourceId]` for every footprint that `square.js` does not own. The contract is in the file's header, and a test entry was proven to build meshes and colliders.
  - Each entry fits the real footprint, has a measured or flagged height, and declares its façade bays and materials.
  - Use `square.js`'s helpers (`facade`, `parapetRoof`, `obox`, `rectCollider` and more) through `import { kit } from "./square.js"`. Do not copy them.
- Convert the address cards into a lookup from footprint ID to address and road-view tasks. Only buildings whose views have been confirmed get a hand-built entry. Keep the rest procedural, with estimated labels.
- The Essex St A01 GLB (3.5 MB for one building) is a reference, not a runtime asset. Rebuild it as a `frontages.js` entry, or cut it to a few hundred KB with shared materials before considering a GLB path.
- The four PBR families and the decal atlases are original procedural art and can be used.
  - Ship at most 1024² per map.
  - Use only base colour and normal at Medium/High; base colour only at Low.
  - Keep the canvas-generated textures as the fallback.
- The 2021 Sidewalk Inventory layer (widths, materials, curbs) should replace the uniform sidewalk widths in `meshes.js`. That edit belongs to the `meshes.js` owner of the day, so coordinate with lane 2.

### Lane 4: trees and vegetation (`ai/vegetation`)

From the master handoff: the vegetation and horror-tree generators.

- Pick **one** generator: Rebuilt, 44-mesh or Horror. Compare pivots, scale, triangles per tree, and how they read at night and in fog. Document the choice.
- Put it in `dist/3d/trees.js` → `buildTreeKit()`. It is already wired into `meshes.js` and receives `opts.quality`. Use it to replace the cone/sphere trees behind a quality switch, with instancing, keyed to the street-tree layer's positions (and species, where present).
  - Keep Low on the current cheap trees.
  - Keep `square.js`'s extra trees on the same kit.
- Do not commit the FBX sources (licence unverified). Commit the generator code only if it was written fresh and contains no converted FBX vertex data.
- Horror art direction is a mood reference for fog, night and weather presets in `sky.js`. Bring presets to the `sky.js` owner; do not tint the daytime city.

### Parked until the owner widens scope or lane 1 lands

- **NPC life layers v2** (human-base rig, 39 morphs, skin PBR, face behaviour). It is a different rig from the shipped mannequin and has no eyes, teeth or clothing. The 4K maps may suit the player close-up at High on the S25. Crowds need 2K at High and a 1K tier below that. Finish the asset first, then integrate behind lane 1's material path.
- **Player customizer, named NPCs, schedules, awareness and uncanny states** (`SALEM_NPC_PLAYER_DESIGN_MODULE_v1.md`). Keep these as an engine-neutral contract under issue #4.
- **City previews and the street-capture helper.** These are documentation tools; keep them out of `dist/`.

## 4. Copy-ready briefs

Give each model only its own brief, the branch name and this file.

**Renderer / lighting model.**
> You own lane 2 in `docs/AI_DIRECTION_2026-12-10.md`. Work in the real build (`dist/3d/` on `main` once PR #10 lands; until then, the `claude/eager-bardeen-dom8s4` branch), on branch `ai/road-surfaces`.
> - Split asphalt, curb/skirt and sidewalk into separate meshes in `meshes.js`.
> - Replace `sky.js`'s world-up `uSheen` with your V5 asphalt profile, driven by the wetness and snow `sky.js` already accumulates.
> - Do not add a composer, SSR, a second sun, a second clock or WebGPU in this lane.
> - Report triangles, draw calls and fps in Low and High, desktop and Pixel 7 emulation, before and after, plus a short checklist for the owner to try on a Galaxy S25.
> - Open one PR.

**Character / NPC model.**
> You own lane 1. Port V04's `characters.js` and your material-preservation helper into the current `dist/3d/` as one PR on `ai/characters-integration`.
> - Use the vendored three r180 addons only.
> - Route character materials through `sky.register` / `sky.unregister`.
> - Use Lambert on Low and authored materials on Medium/High.
> - Keep the primitive fallback avatar and first person as the default.
> - Keep NPCs on `RoadIndex` sidewalks (value 1) with stable seeds.
> - Retest the phone stick, sprint and gamepad.
> - The `.glb` importer goes behind `?dev`.
> - Do not start the customizer, named NPCs or schedules. Those are out of scope (issue #4, design only). Finish eyes, teeth and clothing on the v2 human base separately before it is considered.

**Urban asset production model.**
> You own lane 3. Turn your address cards into a footprint-ID lookup.
> - Build confirmed buildings as entries in the `dist/3d/frontages.js` registry keyed by GIS footprint source ID. Follow `square.js`'s `BUILDERS` and use its helpers via `import { kit } from "./square.js"`.
> - Mark every height and unseen elevation as estimated unless measured.
> - Rebuild Essex A01 procedurally instead of shipping the 3.5 MB GLB.
> - Your PBR maps can ship at 1024² or smaller, with canvas textures as the fallback.
> - No real business names or logos.
> - Branch `ai/building-frontages`.

**Environment / vegetation model.**
> You own lane 4. Choose one tree generator and justify it with triangles per tree and night/fog readability.
> - Integrate it as instanced street trees in `meshes.js` at Medium/High, keyed to the street-tree layer. Low keeps the current trees.
> - Commit no FBX and nothing derived from unverified-licence files.
> - Bring horror mood presets to the `sky.js` owner as data.
> - Branch `ai/vegetation`.

## 5. What was checked for this direction

- I diffed V04's web files against the PR #10 branch: only `main.js` and `index.html` changed, and `characters.js` was added.
- I confirmed that `main`'s `dist/3d/` and `tools/stage_artifact.py` match branch commit `baec7ee`.
- I read these handoff documents: the master README, change log and licence notes; the renderer V5 analysis, roadmap and integration checklist; material preservation; the NPC/player design module; and the urban module's handoff and data sources.
- No module from the three packages has been run inside the game yet. The phone figures above are rules, not measurements. The only real-device report so far is the owner's: the current build runs mostly fine on a Galaxy S25.
