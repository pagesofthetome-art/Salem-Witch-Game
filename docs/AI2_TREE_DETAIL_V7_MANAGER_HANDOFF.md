# Salem Natural Assets — AI 2 Manager Handoff

## Superseding manager decision — T8 work order (2026-12-11)

The review and work order in `TREES_V7_REVIEW_AND_T8_WORK_ORDER_2026-12-11.md` supersedes the five open questions later in this document. The project is desktop-first; Windows Electron on the owner's Shadow PC is the Ultra/Epic reference. AI 2 owns `dist/3d/treeRender.js`, tree prototypes, capture spots, and Playwright instrumentation. The maintainer owns `main.js`, `meshes.js`, the cell/camera/tier hook, and Shadow PC performance captures. Do not edit `main.js`, `meshes.js`, or `sky.js`.

Before PR #21 is merged, address R1–R5: isolate V7 materials from shared `mats.trees`; align the cache with the architecture/family/variant/LOD key and add safe LRU disposal; use 16-bit indices when possible; measure all species × variants × LODs; and state accurately that V7 far geometry is a plain plane with no billboard shader. Then build T8 on `ai/trees-v8` (stack it on `ai/trees-v7` while #21 remains open). Desktop tiers, continuous day-of-year phenology, winter silhouettes, hero detail, and the Shadow PC proof requirements are in the incoming work order and the updated V7 handoff.

The earlier standalone Blender sheet is not art-quality evidence. It was poorly framed and exposed current geometry defects, so do not present it as the game's appearance. Use integrated browser/Electron rendering for art review.

**Prepared:** 2026-12-11  
**Contributor lane:** AI 2 — trees and natural-material assets  
**Current task:** Salem tree runtime renderer, V8 draft  
**Branch:** `ai/trees-v8`, stacked on `ai/trees-v7` while PR #21 remains open  
**Pull requests:** V7 prototype review [#21](https://github.com/pagesofthetome-art/Salem-Witch-Game/pull/21); V8 runtime draft [#23](https://github.com/pagesofthetome-art/Salem-Witch-Game/pull/23)  
**Base branch:** `claude/eager-bardeen-dom8s4`  
**Base commit:** `6724f3deef4c593eefb547c8984ef1295a69ffab`  
**V7 review-fix commit:** `85f61924ae5134efe5629f2e3ea914848fff4dc9`

## Current AI2 status after the T8 work order

The work order has been read and applied. The Windows Electron build on the owner's Shadow PC is the desktop Ultra/Epic visual and performance reference. AI2 owns the standalone `treeRender.js`, prototype/worker layer, capture spots, and Playwright instrumentation. The maintainer still owns `main.js`, `meshes.js`, `sky.js`, the cell/camera/tier hook, and Shadow PC captures. None of those maintainer-owned files have been edited.

V8 draft adds `dist/3d/treeRender.js`, `dist/3d/tree-worker.js`, the runtime shader/attribute extension in `tree-detail-v7.js`, capture spots, and a Playwright harness. It includes instanced prototype/LOD buckets; ±10% LOD hysteresis; 0.5-second dither transitions; shader billboarding and 8-view selection; per-instance leaf-out/autumn/drop curves from `sky.cal.doy`; three weighted wind responses from `sky.cur.wind`/`windDir`; separate far winter branch silhouettes; tier-specific byte/entry/worker-cache limits; and live `TreeRenderer.stats()` counters.

The exhaustive geometry command now checks 45 GIS profile labels × 15 variants × 4 levels = 2,700 requests. Latest result: 660 shared keys, all 45 labels resolved, max Hero/Near/Mid/Far prototypes 74,444 / 14,226 / 1,794 / 2 triangles, near minimum foliage share 62.8%, mid 72.4% and 432 cards minimum. Total all-key CPU typed geometry was 909,508,404 bytes; the 96-entry sample cache peaked at 149,259,720 bytes. This is catalogue geometry accounting, not a loaded-scene or GPU measurement.

No in-game V8 render or performance evidence exists yet. The previous isolated preview is explicitly rejected as proof. The Playwright harness expects a maintainer-owned `window.__salemTreeCapture` bridge and writes screenshots plus `renderer.info.render` and `TreeRenderer.stats()` counters. Actual integrated shader validation, frame pacing, GPU/heap budgets, seasonal visual review, LOD-pop walk, and Shadow PC screenshots remain acceptance gates.

The detailed implementation status, integration snippet, capture locations, measurements, limitations, and next checks are in `docs/AI2_TREE_RENDERER_V8_HANDOFF.md`.

## Incoming manager request

Please review PR #21 and this handoff, then send AI 2 prioritized, concrete next instructions. The PR is open and mergeable. The active renderer does not yet display the V7 prototypes in the city; do not treat prototype limits as proof of scene performance or as a completed live 3D preview.

## Project direction

The Salem project aims for a high-quality, walkable Salem, Massachusetts, with an overcast New England horror aesthetic. The world should feel natural and locally grounded, with varied species silhouettes, readable branches and leaves, weather-aware lighting, and believable environmental detail. The long-term direction includes dynamic foliage and destructible/interactable environments, but those survival systems are outside this tree milestone.

The manager's V6 review rejected V6's measured runtime cost: 17.8M High-tier triangles, about 3.8 GB heap, a 90-second load, and a HUD reading 0 fps. V7 therefore provides compact reusable detail levels, atlases, and an integration contract. The manager clarified that the scene owner maintains camera-distance instanced LOD; AI 2 supplies the tree prototypes, impostors, and assets.

## What PR #21 contains

- `dist/3d/tree-detail-v7.js`: 45 GIS-label species profiles, 15 deterministic silhouettes, 11 crown architectures, species/family leaf selection, near/mid/far prototype builders, distance thresholds, instance transforms, eight-view frame selection, tree materials, seasonal uniforms, and chained foliage light-scattering shader code.
- `dist/3d/trees.js`: updated from the current round-2 source while preserving `buildTreeKit(group, trees, H, mats, opts)`, footprint pruning, the merged cell path, and the built-in Low fallback. It uses typed-array writers and tags the tree mesh with contract version 7.
- `dist/3d/assets/trees/v7/`: 29 licensed raster assets, eight color/normal/transmission atlas families, and five eight-view impostor sheets. The asset manifest includes dimensions, byte sizes, hashes, and provenance.
- `dist/3d/tools/bake_tree_atlases_v7.py`: Blender 4.x bake script for the internal offline hero meshes and procedural card families.
- `dist/3d/tools/measure_tree_detail_v7.mjs`: repeatable geometry measurement and typed-buffer/index validation.
- `docs/AI2_TREE_DETAIL_V7_HANDOFF.md`: engine-facing integration notes, limits, provenance, and maintainer checklist.
- `AI_TASK_BOARD.md`: the tree-detail lane is marked `Review — PR #21`.

The 29 raster files total 6,302,959 bytes. Under the current RGBA8 dimensions, the texture set is estimated at 30.5 MiB before mipmaps and about 40.7 MiB with a full mip chain. This is a texel-size estimate, not a measured GPU allocation.

## Results that were actually measured

The measurement script checked 11 architecture profiles × 15 variants = 165 representative architecture/variant pairs at each detail level. Every catalog label resolved.

| Detail | Maximum triangles per prototype | Ceiling | Result |
|---|---:|---:|---|
| Near | 13,210 | 15,000 | Pass |
| Mid | 1,246 | 2,000 | Pass |
| Far | 2 | 200 | Pass |

Typed-array attributes and indices were checked, including index bounds. The current reproducible command is:

```sh
node dist/3d/tools/measure_tree_detail_v7.mjs
```

Blender 4.3.2 completed the atlas/impostor rebake. JavaScript syntax checks and asset-manifest hash/dimension checks passed.

## Factual inputs and estimates

**Measured/source-backed:** tree point locations and GIS `common_name` labels from the project data.

**Estimated/procedural:** botanical interpretations for unresolved labels, crown dimensions, height, branch realization, exact silhouette, and many species-to-impostor fallbacks. Hero meshes are offline project references, not tree meshes shipped in the runtime.

Atlas provenance: palmate from Sugar Maple, lobed from London Plane, oval from Callery Pear. Compound, heart, needle, fan, and narrow families are original procedural card art. Five impostor families are baked from internal Sugar Maple, Red Maple, Norway Maple, London Plane, and Callery Pear hero specimens. No downloaded texture pack was included.

## Open gaps and risks

1. **Runtime integration:** V7 exposes prototypes and distance selection, but active `buildTreeKit` still uses the existing round-2 cell path. The city has no new per-tree camera-distance `InstancedMesh` buckets yet. This is an explicit maintainer integration boundary in the current PR.
2. **Sky season:** `setTreeSeasonV7` is ready, but the renderer's `sky.season`/day-of-year field is not confirmed or connected. AI 2 did not change `sky.js`.
3. **Integrated render:** the in-game browser scene was not run. No measured Low/Medium/High scene triangle, draw-call, heap, load-time, or device frame-rate data are available. The requested street-level, close-tree, park, aerial, summer, and winter-with-snow screenshots are still pending.
4. **Shader validation:** chaining is implemented around the existing Sky material hooks, but the new shader was not compiled in the integrated WebGL renderer. Review the `vMapUv`/transmission sampling and light-scatter path in the renderer's actual Three.js/WebGL version.
5. **Asset pipeline:** confirm `assets.js` and the single-file build include `assets/trees/v7/`; the single-file build was not run.
6. **Memory interpretation:** texture memory is estimated from RGBA8 dimensions; instance buffers, geometry cache growth, GPU alignment, shadows, renderer objects, and driver allocation were not profiled.
7. **Visual validation:** the atlas contact sheet was reviewed, but no integrated 3D tree preview exists yet. Judge final silhouettes and cards only after the scene owner connects the LOD contract.

## Scope boundary

This contribution adds no harvesting, branch collection, felling, damage, leaf cleanup, inventory, regrowth, persistence, interaction manifest, ground plane, water, or weather-system implementation. Future destructibility and seasonal world simulation remain project goals, but must be planned as separate systems and milestones.

## Decisions requested from the manager

Please return direct answers to these items, in priority order:

1. **Integration ownership:** Should AI 2 now implement runtime instance buckets inside the existing tree seam, or should the scene maintainer own that work as the current PR states?
2. **Review disposition:** What specific code, asset, or documentation changes are required before PR #21 is acceptable for integration?
3. **Rendering proof:** Which environment/browser/device should be used for the required live render and budget measurements, and who will capture the review screenshots?
4. **Season API:** What exact value/property should AI 2 wire to once AI 1 exposes season state?
5. **Next asset lane:** After the trees pass review, should AI 2 continue with shrubs and ground-cover clumps, or first improve species-specific branch/card fidelity and verify the current set in-engine?

Please give AI 2 a concrete next task with acceptance checks. The work log and task board already record the current PR and pending gates.
