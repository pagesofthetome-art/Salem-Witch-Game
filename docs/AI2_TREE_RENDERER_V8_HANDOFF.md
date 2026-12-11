# AI2 Tree Renderer V8 — Manager Handoff

**Date:** 2026-12-11  
**Owner:** AI2 / natural assets  
**Target:** `dist/3d/treeRender.js` and its isolated worker/capture tooling  
**Staging authority:** Windows Electron build on the owner’s Shadow PC

## What changed in this handoff

V8 turns the V7 procedural tree prototypes into a separate desktop-first runtime renderer. It is a modular deliverable for maintainer integration. It does **not** change the live city path by itself: `main.js`, `meshes.js`, and `sky.js` remain untouched, and Low remains on the existing built-in tree fallback.

Included files:

- `treeRender.js` — `TreeRenderer` with cell lifecycle, tier switching, LOD selection, batching, seasonal state, wind, impostors, stats, and disposal.
- `tree-worker.js` — worker-side prototype generation and transferable typed geometry buffers.
- `tree-detail-v7.js` — updated tree prototype attributes and shader hooks for per-instance seasonal state, wind, dither transitions, and alpha-to-coverage.
- `tools/tree_capture_spots.json` — capture locations, views, seasonal cases, and the small bridge contract needed from the maintainer hook.
- `tools/capture_tree_staging.mjs` — Playwright capture and telemetry harness for a local server or a running app exposed over CDP.
- `tools/measure_tree_detail_v7.mjs` — exhaustive prototype geometry check and catalogue measurement.

## Work split and integration contract

AI2 owns the renderer module, prototypes, worker, capture spots, and Playwright instrumentation. The maintainer owns `main.js`, `meshes.js`, and the Shadow PC build/captures. Do not merge this as a claim that the renderer is already visible in the game: it becomes live only after the maintainer wires the streamed-cell hook.

Suggested hook shape for maintainer review:

```js
const treeRenderer = new TreeRenderer({ scene, sky: state.sky, tier: actualTier, H });
// After the existing GIS road/building filters have chosen the cell's tree records:
await treeRenderer.addCell(cell, { key: cellKey(gx, gy), gx, gy, H, trees: visibleTrees });
// Each frame:
treeRenderer.update(dt, camera);
// Cell unload / tier change / shutdown:
treeRenderer.removeCell(cellKey(gx, gy));
treeRenderer.setTier(actualTier);
treeRenderer.dispose();
```

The `trees` passed to `addCell` should be the same filtered GIS records used by the current cell renderer. The module also rejects trees inside known building footprints. Handoff anchor/capture code must use the project’s local meter frame (`+X` east, `+Z` south). The recommended game spawn is read from `manifest.json`, rather than duplicated as a hard-coded coordinate.

## Runtime behavior implemented

- Instanced batches are grouped by prototype, LOD, and leaf atlas/impostor key.
- Prototype construction runs in up to three module workers and returns typed arrays by transfer. A synchronous fallback exists for development browsers without module workers; that fallback is not the desktop acceptance path.
- LOD uses the manager’s Medium, High, Ultra, and Epic distance/budget table. Transitions use ±10% hysteresis and a 0.5-second per-instance dither. Hero geometry is never used on Medium or High.
- Far leaf cards use the V7 eight-view texture atlases with shader billboarding, per-instance frame selection, wind motion, and cross-fade attributes. A low-triangle bare-branch silhouette remains visible when deciduous far leaves have dropped.
- Species phenology is continuous through `sky.cal.doy`: species-specific leaf-out, autumn color, and leaf-drop curves are stored per instance. Evergreen conifers keep foliage. If the calendar is not yet initialized, the renderer uses a neutral summer fallback until it is.
- Tree wind uses `sky.cur.wind` and `windDir`. Trunk, branch, and leaf attributes receive different deformation weights. Existing `sky.register` owns fog/weather/wetness/snow material integration; `sky.js` is not edited.
- `TreeRenderer.stats()` reports runtime draw calls, visible instances, triangles, prototype/batch/index buffers, worker count, and per-LOD instance totals. These are scene counters/estimates, not a substitute for the renderer’s GPU memory or frame-time profiler.
- The configured prototype cache is trimmed by both entry count and bytes. Worker cache entry count is set from the active tier.

## Prototype verification performed

`node tools/measure_tree_detail_v7.mjs` visited all 45 species labels × 15 variants × 4 levels (2,700 requests). All 45 labels resolved; 660 shared architecture/leaf-family/variant/LOD keys were generated. The typed geometry/index checks passed.

| LOD | Maximum prototype triangles | Work-order ceiling | Foliage share / card check |
|---|---:|---:|---|
| Hero | 74,444 | 150,000 | 44,696 foliage triangles |
| Near | 14,226 | 15,000 | minimum foliage share 62.8% |
| Mid | 1,794 | 2,000 | minimum foliage share 72.4%; minimum 432 crossed cards |
| Far leaf plane | 2 | 200 | shader billboard and winter bare branches are runtime layers |

The all-key geometry sum was 909,500,484 bytes. A 96-entry prototype-cache sweep peaked at 149,258,568 bytes. These figures are CPU typed geometry only and represent exhaustive catalogue generation, not the loaded city or GPU memory. Actual loaded-scene draw calls, working set, frame time, and startup time are not measured here.

## Visual review / staging status

The previous isolated Blender-style preview is not acceptance evidence; it did not use the integrated Salem renderer and looked wrong. This handoff adds no replacement beauty render because this workspace does not run the owner’s Windows Electron/Shadow PC build and the maintainer-controlled hook is not yet integrated here. The correct next review is the staged game build, not a disconnected geometry sheet.

The Playwright harness expects the maintainer hook to expose `window.__salemTreeCapture` with `gotoSpot`, `setSeason`, the live `renderer`, the live `treeRenderer`, and optionally `walk`. It writes screenshots and `renderer.info.render`/`TreeRenderer.stats()` into `tree-captures/`. Without that bridge it emits a clear integration failure and does not pretend it captured the 3D system.

For Shadow PC capture, launch the staging app with Chromium remote debugging enabled, then run from the project root:

```powershell
$env:SALEM_CDP_URL = "http://127.0.0.1:9222"
node .\dist\3d\tools\capture_tree_staging.mjs
```

Capture targets include Essex/Gedney spawn, Chestnut Street, and Salem Common; 5 m, 20 m, and 80 m tree views; aerial canopy; summer (`doy` 190); and snowy winter (`doy` 345). The separate Epic walk should record a 300 m Essex Street route, frame-time tail, no obvious LOD pop on a 10-second approach, and heap growth after 1 km. The maintainer must supply/verify street-anchor resolution and record actual Shadow PC results.

## Still open before art acceptance

1. Review V8 in the actual WebGL/Electron scene and fix any shader compile/runtime issues found on Shadow PC.
2. Replace current generic far atlas fallback for common GIS species with per-species 16-view or octahedral color/normal/depth impostors, including a bare winter atlas.
3. Import licensed CC0 photogrammetry bark maps with adjacent provenance/license files; give birch and London plane distinct bark treatments. Current procedural bark shading is a temporary visual layer, not a finished scan-texture set.
4. Compare silhouettes and foliage density at 5/20/80 m in the Salem street/park context; do not use generated-preview quality as a proxy for the game render.
5. Maintainer runs High/Medium desktop-browser review, Ultra/Epic Shadow PC review, Low fallback smoke check, and the walk/heap budgets before merging.
6. Harvesting, branch/leaf pickup, felling, debris accumulation, cleanup crews, persistence/destruction, shrubs/grass, water, and wider weather/environment interaction remain future work; the current V8 module is only the tree display/animation layer.

## Known technical risks

- The current eight-view atlases are shared by broad architecture keys; they are not yet one accurate atlas per GIS species.
- Worker loading requires the repository’s relative `dist/3d/vendor/three.module.min.js` path to remain present.
- `TreeRenderer.stats()` counts tree batches and typed buffers; texture residency, driver allocations, shadows, and final Electron frame pacing still require real profiling.
- The integration bridge is a contract for the maintainer hook, not an existing API in this branch.
- The capture harness can run local correctness checks in headless Chromium, but those numbers must never be labeled Shadow PC performance measurements.
