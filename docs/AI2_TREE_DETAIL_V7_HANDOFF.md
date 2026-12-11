# AI 2 — Tree Detail V7 Handoff

Date: 2026-12-11  
Branch: `ai/trees-v7`  
Base required by the manager: `claude/eager-bardeen-dom8s4`  
Starting commit: `6724f3deef4c593eefb547c8984ef1295a69ffab` (rebased from initial branch point `17d7faead57d64627d185bc14a7716e6720b7878`)

## Purpose

This branch replaces the failed V6 direction with compact tree-detail building blocks intended for the integrated Salem renderer. It keeps the round-2 tree builder seam and its building-footprint handling, preserves the built-in Low tier, and adds reusable species profiles, silhouettes, LOD prototypes, foliage atlases, and an impostor contract.

V6 was not suitable for integration: the manager measured 18M High-tier triangles, about 3.8 GB heap, a 90-second load, and a 0-fps HUD. This pass explicitly avoids shipping hero meshes or per-tree interaction records.

## What changed

- `dist/3d/tree-detail-v7.js` defines 45 GIS-label species profiles, 15 deterministic silhouette variants, three reusable detail levels, instancing transforms, distance selection, impostor frame selection, tree materials, seasonal uniforms, and chained foliage/back-light shader behavior.
- `dist/3d/trees.js` is rebased on the current round-2 builder. It keeps `buildTreeKit(group, trees, H, mats, opts)`, building-footprint pruning, Low fallback behavior, and the merged-per-cell renderer path. Its per-vertex buffers use growable typed arrays and its existing material hook chains through `sky.js`'s `onBeforeCompile` and program cache key.
- `dist/3d/assets/trees/v7/` contains eight family atlases (color, normal, and transmission) and five 8-view impostor atlases. Transmission values are sampled by the foliage scatter shader; winter season can discard leaf cards while leaving branch geometry.
- `dist/3d/tools/bake_tree_atlases_v7.py` reproduces the atlas and impostor bakes from offline project hero GLBs. Those GLBs and Blender renders are not in this branch.
- `dist/3d/tools/measure_tree_detail_v7.mjs` prints reproducible prototype triangle counts, validates typed-array geometry/index bounds, checks all catalog labels, and reports the contract's LOD cutoffs.

## Prototype measurement

These are code-level prototype measurements, not `salem3d.renderer.info` scene or device measurements. The tool ran on 11 architecture profiles × 15 variants = 165 pairs at all three LODs. Species profiles with the same architecture use the same topology rules; the individual profile key changes their deterministic branch realization.

| Detail | Measured maximum | Contract ceiling | Status |
|---|---:|---:|---|
| Near | 13,210 triangles | 15,000 | Pass |
| Mid | 1,246 triangles | 2,000 | Pass |
| Far | 2 triangles | 200 | Pass |

The measured maximum geometry attribute/index storage for one prototype was about 730 KiB near, 64 KiB mid, and 156 bytes far. The complete texture set is about 30.5 MiB of uncompressed texels before mipmaps (about 40.7 MiB with a full mip chain). This is an asset estimate, not a measured device allocation, and excludes renderer objects, instance matrices, shadows, or other scene memory. Threshold helper returns near through 25 m, mid through 100 m, and far beyond 100 m.

**Not measured in this environment:** Low/Medium/High whole-scene triangles, draw calls, heap delta, load time, device frame rate, or the manager's required in-game screenshots. The branch was not run in an integrated browser scene. The maintainer must run the Essex St spawn measurement table and capture street eye-level, close tree, park, aerial, summer, and winter-with-snow views before acceptance.

## Integration boundary

The V7 prototypes and materials are exposed for the scene owner, but the existing `buildTreeKit` does not yet switch the active city to per-tree runtime instancing/LOD. That requires the maintainer's camera/cell owner to build shared instance buckets and update visibility from camera distance. The V7 helpers are lazy; do not prebuild every species × variant × LOD on startup. Reuse a prototype for all matching instances and release cell-owned instance meshes when a cell unloads.

Suggested hooks:

1. Resolve each GIS `common_name` with `resolveTreeAssetV7(record)`.
2. Select the active representation from `selectTreeLodV7(cameraDistance)`; share prototypes returned by `buildTreePrototypeV7(profile, variantIndex, level)`.
3. Use the `bark` material for branch geometry and `foliage[profile.leafFamily]` for leaf-card geometry. Far planes use `loadTreeImpostorTextureV7(profile.impostorKey)` plus the UV tile from `treeImpostorFrameV7(...)`.
4. Place each instance with `treeInstanceMatrixV7(record, profile, H(x,z), height, radius)`.
5. Once AI 1 exposes the sky season, call `setTreeSeasonV7` for the shared tree materials. This branch does not edit `sky.js`; the PR asks AI 1/maintainer to expose `sky.season` or day-of-year.

The V7 material hook chains any existing `onBeforeCompile` hook and custom program cache key before adding the Salem foliage season and scattering code. `sky.register` is called before the V7 hook for new materials. The current tree material remains supported for the round-2 mesh path.

## Visual / asset notes

- Leaf atlases: palmate, lobed, and oval families are rendered from the internal Sugar Maple, London Plane, and Callery Pear hero meshes. Compound, heart, needle, fan, and narrow families are original procedural card art.
- Far impostors: Sugar Maple, Red Maple, Norway Maple, London Plane, and Callery Pear hero meshes; architectural fallbacks map the rest of the catalog to these reusable silhouettes.
- Files stay at or below 768×768 for leaf color, 512×512 for normals, 256×256 for transmission, and 512×256 for impostors. This keeps the complete RGBA texture set near 40.7 MiB including a full mip chain. The assets are muted olive/ochre so the renderer's weather, fog, and light can carry the Salem mood.
- The bark generator uses a stable subdued color variation per species, subtle vertical/grain breakup, and darkens toward branch tips. Exposed root spokes are not added; only a short buried flare is generated.
- The GIS point and `common_name` are factual inputs. Botanical interpretation is explicitly unresolved where the source label is generic; crown size, branch architecture, scale, and silhouette are procedural estimates.

## Explicitly out of scope

No harvesting, branch collection, felling, damage, leaf cleanup, inventory, regrowth, persistence, interaction manifests, ground planes, water, sky changes, or vendor Three.js files are added. The ground/terrain owner remains responsible for `H(x,z)` and the sky owner for season/weather.

## Review checklist for maintainer

- [ ] Confirm `sky.season`/day-of-year integration and set the V7 season uniform.
- [ ] Connect the detail prototypes to camera-distance runtime instance buckets; keep the current Low fallback.
- [ ] Verify the `assets.js` URL resolver and single-file build include `assets/trees/v7/`.
- [ ] Measure Low/Medium/High on the integrated branch at Essex St spawn against the manager's Part D budgets.
- [ ] Capture requested integrated-browser screenshots and visually review silhouette, leaf alpha, bark, back-light transmission, roots, and winter bare-branch behavior.
- [ ] Report device/browser and measured GIS inputs versus estimated size/shape.

## Reproduction

From the repository root, with the project's Three.js dependency installed:

```sh
node dist/3d/tools/measure_tree_detail_v7.mjs
```

Atlas rebuild requires Blender 4.x, Pillow, NumPy, and the offline hero GLBs. The source directory is not committed:

```sh
blender -b --python dist/3d/tools/bake_tree_atlases_v7.py -- \
  --source-dir /path/to/offline/hero_models \
  --output-dir dist/3d/assets/trees/v7
```

## Provenance and licensing

See `dist/3d/assets/trees/v7/README.md`, `LICENSE.txt`, and `manifest.json`. No downloaded third-party texture pack is used.
