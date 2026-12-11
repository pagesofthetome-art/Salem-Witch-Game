# Parallel AI task board

Update this file when claiming or completing a lane. Give every worker a separate branch and avoid duplicate ownership.

| Lane | Suggested branch | State | Notes |
|---|---|---|---|
| Salem building records and measured heights | `ai/building-records` | Ready | [Map snapshot coverage issue #5](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/5); verify fields and keep unmeasured details labeled. |
| Building shell and façade variety | `ai/building-models` | Ready | Current procedural renderer is in `dist/game.js`; coordinate edits to that file. |
| City-cell coverage, water, and collision | `ai/city-walkability` | Ready | [Coverage issue #5](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/5); review boundary, 256 m cells, and water/collision behavior. |
| Mobile frame rate and controls | `ai/mobile-performance` | Ready | Queue after renderer modularization to avoid editing the same file concurrently. Check Android/desktop behavior and report device/browser. |
| Split the Canvas renderer into maintainable modules | `ai/renderer-modules` | Ready | [Renderer modularization issue #1](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/1); separate follow-up from the new WebGL route. |
| WebGL 3D renderer from the current playable archive | `integration/webgl-preview-20261209` | Done — PR #12 | Live at [the private 3D preview](https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/) on Site version 6; uses shared cells in `dist/data/salem/`. |
| Current WebGL renderer line (lidar terrain, `sky.js` weather, sidewalks/curbs, Gedney–Margin square, phone controls, extension hooks) | `claude/eager-bardeen-dom8s4` | Done — PR #10 merged (`ed51e86`) | `main` is now the current 3D build. Lanes below branch from `main`. See [docs/AI_DIRECTION_2026-12-10.md](docs/AI_DIRECTION_2026-12-10.md). |
| Characters into the 3D build (V04 `characters.js` + material preservation) | `ai/characters-integration` | Integrated — PR #18, in the combined build (PR #15) | Rigged mannequin, sidewalk pedestrians 10/16/22, material preservation, `?dev` GLB loader. See `docs/INTEGRATION_2026-12-10.md`. |
| Road surface split and wet-asphalt shading (renderer V5) | `ai/road-surfaces` | Integrated — PR #16, in the combined build (PR #15) | Asphalt/road-edge/curb/sidewalk meshes, normal-aware wet response. Manager fixed a lamp crash. Follow-up: constant light count before lights are registered. |
| Salem frontages keyed by footprint ID (urban module) | `ai/building-frontages` | Integrated — PR #17, in the combined build (PR #15) | Footprints 4779, 4576, 2189, 7641 on Essex/High St. Follow-up: night window glow; candidates 1498, 3171, 7800 pending evidence. |
| Round 2: roads, curbs, crosswalks, markings, daylight (S25 defects 1–5) | `ai/r2-roads-lighting` | Integrated — hand-back zip, on `claude/eager-bardeen-dom8s4` (PR #15) | Daylight/asphalt palette (manager toned to neutral), terrain under paving, junction trimming, crosswalk de-dup + ramps (manager fixed stop-bar side). Open: driveway aprons and lane markings need source data. See `docs/INTEGRATION_ROUND2_2026-12-11.md`. |
| Round 2: street trees, street-prop kit, pedestrians on paving (S25 defects 7–9) | `ai/r2-trees-props` | Integrated — PR #20, on `claude/eager-bardeen-dom8s4` (PR #15) | Five crown families, downtown prop kit, slab-only pedestrian routes. Manager brightened canopy palette. |
| Round 2: building façade kit, brick scale, night windows, more frontages (S25 defects 10–12) | `ai/r2-buildings-facades` | Integrated — PR #19, on `claude/eager-bardeen-dom8s4` (PR #15) | Façade families, 0.20 m brick, lit windows. Manager fixed a load-breaking `Set.includes` bug. Open: 1498/3171/7800, lighter/painted variety for large buildings, glow seam at frontage corners. |
| Renderer upgrade: Ultra tier (MSAA, GTAO, bloom, sky environment) + CC0 photo PBR materials on High/Ultra | `claude/eager-bardeen-dom8s4` (manager) | Done — on `claude/eager-bardeen-dom8s4` (PR #15) | `post.js`, `pbr.js`, `assets/tex/pbr/` (ambientCG CC0), metric pitched-roof UVs. See `docs/RENDERER_UPGRADE_2026-12-11.md`. Next: mesh/asset round (trees, cars, window reveals, cornices). |
| Walking surfaces from aerial imagery: brick sidewalks, paved frontage, terrain humps levelled | `claude/eager-bardeen-dom8s4` (manager) | Done — on `claude/eager-bardeen-dom8s4` (PR #15) | MassGIS 2025 RGB + infrared → `assets/ground/` (320 cells, city-wide; leaf-off woodland/soil/water tests, built-up prior), `ground.js`, `tools/level_terrain.py` adjustment on the lidar. See `docs/GROUND_AERIAL_2026-12-11.md`. |
| Task-board coordination and docs | `docs/ai-contributor-onboarding-20261209` | Done — PR #8 | Adds [AI onboarding](docs/AI_ONBOARDING.md), copyable worker prompt, and issue/PR templates. |
| Android and desktop runtime decision | `ai/platform-decision` | Ready | [Runtime/vertical-slice issue #3](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/3). |
| Drive asset catalog and rights metadata | `ai/asset-catalog` | Ready | [Asset catalog issue #2](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/2); catalog links and provenance before importing art. |
| Future NPC/RPG data contract | `ai/npc-schedule-schema` | Ready | [Future-scope issue #4](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/4); engine-neutral design only for this issue. |

## Assignment format

Replace a lane's state with `Active — @name — branch` when starting. Set it to `Review` when a pull request is open, then `Done` after merge. The maintainer integrates branches into `main` one at a time.
