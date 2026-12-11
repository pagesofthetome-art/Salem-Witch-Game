# Keeping hero-quality trees: how the renderer should carry them — 2026-12-11

**Owner direction:**
- keep the quality level of the high-detail trees;
- make the renderer handle it;
- leaf cards are acceptable only if done exceptionally well;
- the current trees are not good enough.

This plan replaces the "drop to cards" framing in `TREES_V6_REVIEW_2026-12-11.md` Part B2. **The aim is that what the player sees is at least V6 quality, while the renderer only pays for detail that reaches the screen.**

## 1. What the numbers say

### Cost of one V6 tree at each of its own detail levels

Measured by running V6 `buildTreeKit` on single trees in the browser:

| Level | Triangles per tree | Vertices | Build time (main thread) |
|---|---:|---:|---:|
| hero | 650k–1.08M | 1.9M–3.2M (not indexed) | 0.5–1.2 s |
| near | 36k–83k | 108k–249k | 20–66 ms |
| mid | 1.8k–3.8k | 5.5k–11k | 1–3 ms |
| far | 116–260 | 350–780 | < 1 ms |

### How many street trees are near the player

GIS street-tree points within each radius:

| Where | ≤ 8 m | ≤ 15 m | ≤ 25 m | ≤ 40 m | ≤ 90 m | ≤ 200 m | ≤ 400 m |
|---|---:|---:|---:|---:|---:|---:|---:|
| Essex/Gedney spawn | 0 | 1 | 2 | 4 | 75 | 227 | 657 |
| Chestnut St | 1 | 3 | 7 | 13 | 37 | 196 | 701 |
| Salem Common | 0 | 2 | 4 | 8 | 47 | 185 | 657 |

**Conclusion:** at any moment only 1–3 trees are close enough for hero detail to show, and about a dozen are close enough for near detail. Everything else covers too few pixels for leaf geometry to matter.

V6 cost 18–28 M triangles because detail was assigned per cell at build time, not by distance on screen. Placed by distance at runtime, the same art costs roughly:

| | Trees | Each | Total before frustum culling |
|---|---:|---:|---:|
| Hero (≤ 10 m, at most 2) | 2 | ~1 M → ~300k after indexing + leaf-spray merge | ~0.6 M |
| Near (≤ 40 m) | ~13 | ~50k | ~0.65 M |
| Mid (≤ 90 m) | ~75 | ~2k | ~0.15 M |
| Impostor (beyond) | ~2,500 | 2–8 | ~0.02 M |
| **Total** | | | **~1.4 M, about 0.5–0.7 M after culling** |

That is within reach of the S25 on Ultra (the whole city is 0.9 M at 60 fps on High today). With the leaf-card work below, near and mid get much cheaper still.

## 2. Renderer work (maintainer; new `dist/3d/treeRender.js`)

1. **Runtime LOD by screen size, not build-time detail.**
   - Each frame (or every few frames), every tree gets a level from its projected size: hero, near, mid or impostor.
   - Use **dithered cross-fades** between levels so nothing pops. On Ultra with MSAA, use alpha-to-coverage for smooth fades.
2. **Shared geometry, instanced.**
   - Build each species × variant × level once, and draw every copy with `InstancedMesh` (position, yaw, scale, colour jitter per instance).
   - Only combinations that are near the player get near or hero geometry, kept in a small cache and dropped when the player walks away.
3. **Build off the main thread.** Generate tree geometry in a Web Worker, so a hero tree's 1 s build never freezes walking. Return typed arrays and transfer them to the GPU without copying.
4. **Compact vertex data.**
   - Indexed meshes.
   - 16-bit positions, packed normals, 8-bit colours and foliage flags.
   - That is about a quarter of the memory per vertex.
5. **Impostors baked from the real model.** For distance, render each species/variant once, from 8–16 directions, into an atlas: colour, normal, depth. Far trees are then lit by the real sun and weather, and keep the hero tree's silhouette, at 2 triangles each.
6. **Shadows from a cheaper level.** The shadow pass draws trees one level lower than the colour pass, so hero detail is not paid twice.
7. **A budget governor.** Hero count, near radius and cross-fade distance scale with measured frame time. That sits beside the existing automatic resolution drop, so Ultra on the S25 spends headroom on trees and weaker phones step down without the owner touching settings.
8. **The same seams.**
   - Low keeps the built-in trees.
   - Materials go through `sky.js` (fog, wetness, snow, night).
   - Trees still avoid carriageways and building footprints.

## 3. Foliage art bar (trees helper, with renderer support)

Cards are a means, not the goal. The near and mid levels must read as well as the hero geometry at their distance. To get there:

1. **Bake cards from the hero leaves themselves.**
   - Render the helper's own high-detail leaf sprays (lobed blades, veins, curl) into per-species texture atlases: colour, normal, opacity, thickness (for light through leaves) and ambient occlusion.
   - The cards then carry exactly the detail the owner asked for. Original work, no licence questions.
2. **Lighting that makes canopies look full, not flat:**
   - card normals blended with a smooth crown-shape normal, so a canopy shades like a volume;
   - **translucency** when the sun is behind the leaves (V6's scatter idea, driven by the thickness map);
   - self-shadowing inside the crown from the ambient-occlusion map;
   - a wet sheen from `sky.js` wetness.
3. **Movement:** wind in three layers (trunk sway, branch bob, leaf flutter), driven by the sky's wind and storm state.
4. **Edges:**
   - alpha-to-coverage with MSAA on Ultra;
   - sharpened alpha mipmaps, so distant canopies don't thin out or shimmer.
5. **Variety:**
   - per-instance hue, value and fullness jitter;
   - per-species leaf atlases;
   - 15 silhouette variants per species, from V6.
6. **Seasons from the sky clock:**
   - spring flush, summer, autumn colour by species (red maple red, sugar maple orange, ginkgo yellow), leaf fall, bare winter branches holding snow;
   - one geometry, driven by uniforms.
7. **Bark and roots:**
   - CC0 photo-scanned bark (ambientCG sets: colour, normal, roughness), mapped along each branch;
   - one bark tone per species;
   - a buried root flare that blends into the ground map.
8. **Checked against Salem.** Side-by-side shots against the owner's reference captures:
   - street level under a canopy;
   - one tree from 5 m, 20 m and 80 m;
   - a park from the air;
   - summer and winter.

   Cite captures by `drive_id`; never commit them.

## 4. Who does what, in order

| Step | Owner | Output |
|---|---|---|
| 1 | Maintainer | `treeRender.js`: instanced runtime LOD, worker build, compact vertices, cross-fades, governor. First proved with V6's existing hero/near/mid/far geometry, so quality and cost can be judged before any art changes |
| 2 | Maintainer | Impostor baker and shadow LOD |
| 3 | Trees helper | Species generator rebased on the round-2 `trees.js`, emitting each level through a small contract: `treeModel(species, variant, level) → typed arrays`, plus `classify(tree) → {species, variant, scale, yaw}` |
| 4 | Trees helper | Baked leaf-card atlases per species from hero sprays; bark sets; roots; seasons |
| 5 | Both | Side-by-side review against Salem captures, and the owner's S25 check on High and Ultra |

Interaction or harvesting metadata stays out of the runtime (`AGENTS.md` scope).
