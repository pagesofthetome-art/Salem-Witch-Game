# AI 2 — Salem Tree Detail V7 Handoff

> **Workflow update:** this file is the V7 prototype record. The desktop-first V8 renderer draft, Shadow PC staging workflow, current measurements, bridge contract, and remaining review gates are in [`AI2_TREE_RENDERER_V8_HANDOFF.md`](AI2_TREE_RENDERER_V8_HANDOFF.md). The V8 handoff supersedes any older T8 status in this file.

Date: 2026-12-11  
Branch: `ai/trees-v7`  
Pull request: [#21](https://github.com/pagesofthetome-art/Salem-Witch-Game/pull/21)  
Base: `claude/eager-bardeen-dom8s4`

## Current state and boundaries

V7 is a dormant tree asset/prototype layer. The active city renderer still uses the round-2 tree path until the separate `dist/3d/treeRender.js` module is integrated. The existing `buildTreeKit(group, trees, H, mats, opts)` seam, building-footprint filtering, merged cell path, and built-in Low fallback remain in place. V7 prototype limits are not scene or device performance measurements.

The manager's new target is desktop-first. The Windows Electron build on the owner's Shadow PC is the reference for Ultra/Epic visual and performance review. The maintainer owns `main.js`, `meshes.js`, and the hook that passes cells, camera updates, and the actual tier. AI 2 owns the tree renderer, prototypes, capture spots, and Playwright instrumentation. Do not edit `main.js`, `meshes.js`, or `sky.js` in this lane.

## PR #21 review fixes

- **R1 — shared material isolation:** `trees.js` no longer installs the V7 shader on shared `mats.trees`. Round-2 and Low fallback materials are unchanged. V7 shader hooks are applied only by `createTreeMaterialsV7` to V7-owned materials.
- **R2 — shared cache:** cache keys are `architecture/leafFamily/variantIndex/lod`; topology generation is seeded from that key and bark/leaf hue is supplied per instance with `treeInstanceTintV7`. The prototype cache is LRU, has a configurable limit, reports geometry bytes, and exposes acquire/release/clear APIs. Pinned prototypes are not evicted.
- **R3 — index width:** prototypes use 16-bit indices when vertex count permits and 32-bit indices only when required.
- **R4 — full catalogue measurement:** `tools/measure_tree_detail_v7.mjs` visits every species × variant × detail level, checks index type and bounds, and reports unique keys, geometry bytes, cache peak, and maxima.
- **R5 — far geometry clarification:** the current far prototype is a plain two-triangle plane. It is not yet camera-facing and has no impostor frame-selection shader. Those belong to T8's runtime renderer.

## Historical V7 R1–R5 prototype measurements

The three-level values below are the initial R1–R5 review snapshot. The current four-level (hero/near/mid/far) exhaustive measurement is recorded in the V8 handoff.

These are code-level prototype measurements, not `renderer.info` scene data or Shadow PC profiling. The checked command visited 45 species × 15 variants × 3 levels (2,025 requests), resolving all 45 species labels. Shared geometry reduced the catalogue to 495 unique cache keys.

| Detail | Maximum triangles | Ceiling | Status |
|---|---:|---:|---|
| Near | 13,210 | 15,000 | Pass |
| Mid | 1,246 | 2,000 | Pass |
| Far | 2 | 200 | Pass |

The full set of unique prototype geometry totals 75,576,228 bytes if all 495 keys are retained. With the measurement tool's 96-entry LRU cap, peak cached geometry was 16,535,712 bytes. These counts include typed geometry buffers only, not textures, instance data, GPU alignment, shadows, or renderer allocations. The texture set's prior RGBA8 estimate is 30.5 MiB before mipmaps and 40.7 MiB with a full mip chain; it is not a device measurement.

## Desktop tree budgets

Starting limits for tree system only; maintainer measures at Essex/Gedney spawn after all cells load and retunes against Shadow PC results.

| Tier | LOD distances (m) | Tree triangles drawn | Tree draw calls | Tree GPU memory | Added load | Frame target |
|---|---|---:|---:|---:|---:|---|
| Low | built-in trees | unchanged | unchanged | unchanged | unchanged | unchanged |
| Medium | near 15, mid 60, impostor beyond | ≤150k | ≤12 | ≤64 MB | ≤+1 s | as today |
| High | near 25, mid 100, impostor beyond | ≤500k | ≤30 | ≤160 MB | ≤+2 s | 60 fps desktop browser |
| Ultra | hero 10, near 40, mid 150, impostor to 700 | ≤1.5M | ≤60 | ≤400 MB | ≤+3 s | 60 fps Shadow PC |
| Epic (PC) | hero 15, near 60, mid 250, impostor to 1,350 | ≤3M | ≤80 | ≤800 MB | ≤+5 s to playable | 60 fps Shadow PC |

Per-prototype ceilings: hero ≤150k triangles (max 3 nearby; Epic max 4); near ≤15k on Medium/High and ≤40k on Ultra/Epic; mid ≤2k on Medium/High and ≤5k on Ultra/Epic; far impostor 2 triangles. Keep tier thresholds and cache caps together in `TREE_TIERS` in `treeRender.js`, not scattered literals. Medium/High do not use hero geometry.

## T8 runtime renderer assignment — draft now exists

The first modular implementation is now in `dist/3d/treeRender.js` on the stacked `ai/trees-v8` lane, with `tree-worker.js`, capture spots, and Playwright instrumentation. It is not integrated into the game scene yet. The maintainer owns the `main.js`/`meshes.js` hook and the Shadow PC captures. Review the V8 handoff for what is implemented versus what still needs real renderer proof.

Implement `dist/3d/treeRender.js` as `TreeRenderer({ scene, sky, tier, H })` with `addCell`, `removeCell`, `update`, `setTier`, `stats`, and `dispose`. Low must not use this renderer. The maintainer supplies the integration hook and actual tier.

- Batch one `InstancedMesh` per prototype/material; bucket by LOD and update only after camera motion >2 m or every few frames.
- Use ±10% LOD hysteresis and ~0.5 s dither cross-fades. Use alpha-to-coverage on Ultra/Epic where MSAA is enabled.
- For impostors, billboard in the vertex shader and choose one of 8 views per instance in the shader. Cross-fade with mid geometry.
- Hero shadows cast from near; near casts from mid; impostors cast no shadows beyond 250 m.
- Build hero/near prototypes in a Web Worker with transferable typed arrays; avoid main-thread stalls over 16 ms.
- Register V7 materials with `sky.register`; derive continuous leaf-out, autumn tint, and leaf-drop from `sky.cal.doy`, with species phenology offsets. Guard until `sky.cal` exists. Read snow/wetness/wind from the existing `sky` object; do not edit `sky.js`.
- Add three-layer wind deformation (trunk sway, branch bob, leaf flutter) using `sky.cur.wind` and `windDir`.
- Keep lower tiers within the budget table; cache caps are tier-specific and configurable.

### Fidelity priorities

The current procedurally generated prototypes still need visual quality work; the previous isolated Blender preview is not acceptance proof. Validate the geometry in the integrated WebGL/Electron renderer. Improve the crown-to-trunk proportions, visible branch depth, trunk and root mass, leaf density, and texture scale before treating the work as art-ready.

- Summer near and mid: leaves should be at least 60% of triangles. Mid should contain at least 400 cluster cards, or 1,000 on Ultra/Epic; reduce mid woody levels beyond two.
- Pine/yew need central leaders, whorled tiers, and needle sprays. Willow needs hanging curtain strands.
- Winter needs attractive bare branch silhouettes at every LOD, a bare-twig card atlas for mid/far, and snow on upward-facing branches when `sky.snow > 0.3`. Far winter impostors must also be bare.
- Build 16-view or octahedral impostors with color, normal, and depth; one per architecture, ideally per species for the ten most common GIS labels. Keep atlas sizes tier-scaled as detailed in the manager work order.
- Use licensed CC0 bark sets from ambientCG with the license beside the assets; birch bark needs pale lenticels and London plane bark mottling.
- Seasonal targets: red maple turns early red; sugar maple orange in October; Norway maple yellow in November; oaks russet late (pin oak retains dead leaves); ginkgo turns yellow then drops; Callery pear turns red late; honey locust yellows early. Spring blossoms: cherry, pear, crabapple, redbud, April–May.

## Rendering proof and capture tooling

The maintainer runs the Windows `.exe` on the Shadow PC at Ultra and Epic, desktop Chrome at High and Medium, and a Low smoke check. The maintainer captures the actual screenshots, performance table, and LOD walk clip. AI 2 supplies `dist/3d/tools/tree_capture_spots.json` and a Playwright script that serves `dist/`, visits each spot, and records `renderer.info.render` plus `TreeRenderer.stats()`. If local headless Chromium is available, SwiftShader screenshots may be attached as correctness-only evidence; never present them as performance numbers. If the game cannot be run, state that plainly.

Capture: Essex/Gedney spawn, Chestnut St, and Salem Common; street eye level under canopy; one tree at 5 m, 20 m, and 80 m; aerial common view; summer (`doy` ≈190); winter (`doy` ≈345) with snow. Acceptance also includes a scripted 300 m Essex St walk at Epic, no frame over 33 ms, no visible LOD pop during a 10 s approach, tier budgets, and heap growth ≤150 MB after a 1 km walk.

## Source facts, estimates, and scope

GIS positions and `common_name` are measured source inputs. Botanical interpretation for generic labels, exact height/crown dimensions, branch architecture, realization, and silhouette are estimates. Asset provenance and licenses are recorded in `assets/trees/v7/manifest.json` and `LICENSE.txt`.

Harvesting, felling, damage, leaf cleanup, inventory, regrowth, persistence, interaction manifests, shrubs, ground cover, water, and weather-system changes remain out of scope until the tree renderer passes review. No hero GLBs, Blender renders, edits to `main.js`, `meshes.js`, `sky.js`, or vendor Three.js files belong in the PR.
