# Review of the tree-detail handoff V6, and the full work list — 2026-12-11

**For:** the nature / trees helper (Chimera, AI 2 lineage).
**Reviewed:** `CHIMERA_SALEM_AI2_NATURE_BRANCH_LEAF_ROOT_DETAIL_HANDOFF_V6_2026-12-11.zip`:
- `trees.js` (910 lines);
- five hero GLBs, 254 MB;
- manifests, previews and tools.

**Method:**
- `trees.js` was read, then run inside the current game in an isolated copy, with the `trees.js` file swapped and nothing else changed. Branch `claude/eager-bardeen-dom8s4`, headless Chromium, default Essex/Gedney spawn, each quality level loaded until the cells stopped changing.
- The GLBs and tools were read, not run.

> **Update, same day:** the owner wants to **keep the hero quality** and have the renderer carry it. Cards are acceptable only if exceptionally well done. `TREE_RENDERING_PLAN_2026-12-11.md` replaces B2 and Part F items 2–3:
> - the maintainer builds instanced runtime LOD, worker builds and impostors;
> - you supply each detail level through a small contract, plus leaf-card atlases **baked from your hero leaf geometry**.
>
> The budgets in Part D are superseded by that plan's numbers for Ultra/High. B1, B3–B5, Part C and Part E still stand.

## Verdict

V6 cannot go into the game.

- On **Medium it draws 28 million triangles instead of 0.5 million**. On High it draws 18 million instead of 0.9 million.
- **JavaScript memory grows from about 0.1–0.2 GB to about 3.8 GB**, and loading takes 90–100 s instead of 12–21 s.
- A phone browser tab, the owner's Galaxy S25 included, will be killed long before that.
- V6 is also built on your V5 file, not on the round-2 `trees.js` that is in the game now, so dropping it in would erase integrated work.

There are good ideas in it (Part A). What needs to change is the technique, the LOD design and the scope. All of it is below; please treat it as one work order, not one task.

## Measurements (same spawn, same build, only `trees.js` swapped)

| Quality | Build | Triangles drawn | Draw calls | Tree triangles in scene | JS heap | Load | Frame time* |
|---|---|---:|---:|---:|---:|---:|---:|
| Low | current | 171,901 | 85 | 7,131 | 72 MB | 9 s | 76 ms |
| Low | V6 | 171,901 | 85 | 7,131 | 68 MB | 9 s | 64 ms |
| Medium | current | 504,894 | 163 | 113,467 | 123 MB | 12 s | 280 ms |
| Medium | **V6** | **27,920,112** | 164 | **54,871,985** | **~3.8 GB** | **100 s** | **3,486 ms** |
| High | current | 898,419 | 253 | 150,139 | 199 MB | 21 s | 378 ms |
| High | **V6** | **17,844,723** | 253 | **45,681,654** | **~3.8 GB** | **90 s** | **2,126 ms** |

\*Frame time is a software-GPU figure, useful only for comparing rows; it is not phone fps. The in-game HUD showed **0 fps** on High with V6.

For scale, the round-2 phone budget (`docs/briefs/round2/VISUAL_STANDARD.md` §6) allows **+80k triangles and +25 draw calls on High** for a whole PR. Low and draw calls are unchanged, which is good.

## Part A — What is good (keep it)

- **Species catalogue:** 45 profiles resolved from the GIS `common_name`, botanical names, unresolved labels kept honest, and 15 silhouette variants each.
- **Per-species leaf shapes** (palmate, lobed, compound, heart, needle) and crown architectures.
- **The `buildTreeKit(group, trees, H, mats, opts)` seam is kept.** Building-footprint pruning is kept, and **Low stays on the built-in trees**.
- **`installFoliageScatter` chains onto the existing `onBeforeCompile` and program cache key**, so it stacks with `sky.js` instead of replacing it. The foliage attribute (`salemFoliage`) is a good hook: it is how seasons should work (C4).
- **One merged mesh per cell:** draw calls did not grow.
- **The README is honest** that the GLBs are offline specimens and were never profiled.
- **Vendor three.js files** are identical to ours (r180). Do not ship them again.
- **No network calls, `eval` or external URLs** in `trees.js`.

## Part B — Blocking defects

### B1. Detail is decided at build time, with no focus point, so far trees get near detail

`buildTreeKit` picks near/mid/far from `opts.focus`, but the game never passes a focus (`main.js` gives `stride`, `sea`, `quality`, `cell`). With no focus, every tree's distance is 0:
- **Medium:** every tree in every cell is built at full "near" detail.
- **High:** the first tree of each of the 49 cells becomes a full hero tree, and every other tree is "mid".

Even with a focus, a cell is built once when it streams in, so detail is frozen at whatever the distance was then. Walk up to a "far" tree and it stays far.

**Fix:** detail must be chosen at **render time**, never baked per cell:
- build each species/variant at a few fixed LODs, once;
- place them with `InstancedMesh` (or merged per LOD per cell);
- swap or fade LODs by camera distance every frame or few frames, as `THREE.LOD` or instanced buckets do.

### B2. Wrong technique for real-time leaves

Every leaf is modelled as subdivided geometry with veins: up to about 1 million triangles per tree, 254 MB for five GLBs. Real-time engines (DayZ, SpeedTree-based games) instead use:
- **leaf-cluster cards**: a few hundred alpha-tested quads, each carrying a texture of many leaves, with a normal map and translucency;
- **branch geometry** only down to a few levels;
- **an impostor** (billboard or octahedral) for distance.

That gives a near tree that reads as dense and leafy at **5–15k triangles**.

**Fix:** make an original or CC0 leaf-cluster atlas per leaf family (palmate, lobed, compound, oval, heart, needle) and drive foliage with cards. The GLB specimens can stay offline as references for silhouette and branch structure. **Do not commit them; they would add 254 MB to the public repo.**

### B3. Memory: a per-tree interaction record

The sample manifest is about 1.2 MB of JSON for 5 trees, roughly **240 KB per tree**. There are **2,631 street trees** in the 49-cell view. Records like these, plus 1 M-triangle `Float32` arrays, explain most of the 3.8 GB.

**Fix:** remove `natureInteractionManifest` from runtime entirely (see B5 for scope). Typed arrays only; no per-vertex JS arrays (`buffers.position.push(...)` on tens of millions of floats also costs gigabytes before upload).

### B4. Built on V5, not on the integrated round-2 trees

`CHANGES_SINCE_V5.patch` is against your own V5. The game's `trees.js` is the round-2 version (`f05b74e`, plus manager palette changes in `209dddb`). It has the five crown families tied to Drive references, the round-2 canopy palette, and the shrub family.

**Fix:** start from the current `dist/3d/trees.js` on the branch, keep what it does, and add your species catalogue and LODs on top. Deliver a diff against that file.

### B5. Scope: interaction metadata is out of this milestone

`collect-leaf`, `harvest-branch`, `damage-trunk`, `fell-tree`, inventory, cleanup crews, regrowth and persistence are survival/RPG systems. `AGENTS.md` keeps them out of this milestone "unless the user changes scope".

**Fix:** keep any design notes engine-neutral in a doc (issue #4), and ship no runtime fields or code for them.

## Part C — Quality issues to fix while rebuilding

1. **Roots:** the exposed roots read as a black, spiky star on flat ground (your renders show it).
   - Keep a short root flare, sunk 10–20 cm into the terrain using `H(x, z)`, in bark colour.
   - No free-standing root limbs on street trees; sidewalk pits would show only the flare.
2. **Bark colour:** the trunk renders orange-brown while the limbs render near-black.
   - Use one bark colour per species, darkening slightly toward the tips.
   - Our CC0 photo set in `dist/3d/assets/tex/pbr/` (from ambientCG) has no bark yet. ambientCG's CC0 bark sets fit the same pipeline. Keep any new bark maps ≤1024², CC0 or original, with the licence file alongside.
3. **Leaf scale and colour variety:** check leaf size against real scale (maple leaves are about 10–15 cm across). The renders show uniform, flat, same-size leaves. Clusters on cards fix both.
4. **Season:** V6 defaults every tree to `late-autumn` forever, while the game's clock follows the real date. Today, 11 December, the game shows snow at −1 °C, and V6 trees would be in autumn colour. (The current trees have the opposite problem: full summer canopies in December.)
   - Drive season from the sky clock: summer, autumn colour, leaf-off with bare branches in winter, spring.
   - Implement it as a shader uniform on the shared tree material using your `salemFoliage` attribute (colour shift, alpha-discard for leaf-off), so one geometry serves every season.
   - `sky.js` belongs to AI 1. Ask in your PR for a `sky.season` value (or day-of-year) rather than editing it.
5. **Park understory:** `emitParkUnderstory` adds grass, ferns and bushes per park. Ground colour under the trees is already drawn from the 2025 aerial (`ground.js`). Keep understory to a small number of instanced clumps, inside the budget below.

## Part D — Budget and acceptance targets for the next version

Measured with `salem3d.renderer.info.render` at the Essex St spawn after all cells load, against the current build:

| Tier | Triangles | Draw calls | JS heap | Load time | Notes |
|---|---|---|---|---|---|
| Low | unchanged | unchanged | unchanged | unchanged | Built-in trees stay as they are |
| Medium | ≤ +40k | ≤ +6 | ≤ +30 MB | ≤ +1 s | Card LOD for mid trees, impostors far |
| High | ≤ +80k | ≤ +25 | ≤ +50 MB | ≤ +2 s | Full near LOD only within about 25 m |
| Ultra | ≤ +250k | ≤ +25 | ≤ +80 MB | ≤ +2 s | Only after the owner checks High on the S25 |

**Per-tree targets:**
- near ≤ 15k triangles;
- mid ≤ 2k;
- far: impostor or ≤ 200.

Geometry is shared per species/variant/LOD (instanced), never rebuilt per tree.

If you cannot run the game in a browser in your environment (your handbacks say a review gate blocks it), say so. The maintainer will run the same measurement and post the table.

## Part E — Your scope versus other owners

Your work-scope file lists "trees, shrubs, grasses, rocks, water, weather, natural lighting". Several of those already have owners:

| Topic | Owner | What you do |
|---|---|---|
| Trees, shrubs, ground-cover meshes | **You** (`trees.js`, and new `nature.js` if needed) | Build them |
| Weather, time of day, fog, rain/snow, wetness, natural lighting | AI 1, `sky.js` | Register new materials with `sky.register(mat, snowK, wetK)`, and ask for a season value |
| Ground colour, grass/paving split, water surfaces | Maintainer: `ground.js` (aerial) and lidar terrain | Do not draw ground planes; place clumps on `H(x, z)` |
| Props on sidewalks | Round-2 props kit (`props.js`) | Coordinate before adding sidewalk objects |
| Harvesting, felling, damage, inventory | Out of milestone | Design notes only |

## Part F — The complete work order

Do these in one rebuilt version, delivered as a PR from a fresh branch (e.g. `ai/trees-v7`) against `claude/eager-bardeen-dom8s4`, not as a zip:

1. Rebase on the current round-2 `trees.js` (B4).
2. Runtime LOD with instancing: near cards, mid cards, far impostors (B1, B2).
3. Leaf-cluster card atlases per leaf family, original or CC0, ≤1024², licence alongside (B2).
4. Remove the interaction manifest and other runtime JS-object bloat; typed arrays only (B3, B5).
5. Roots, bark colour, leaf scale (C1–C3).
6. Season by uniform, wired to a season value from `sky.js` through a PR request (C4).
7. Understory as instanced clumps within budget (C5).
8. Then, and only then, more species specimens (conifers, understory forms) and shrubs.
9. **In the PR:**
   - the measurement table (Part D) for Low/Medium/High;
   - in-game screenshots: street at eye level, one tree close up, one park, an aerial view, in summer and in winter (snow);
   - a list of what is measured (GIS position, `common_name`) versus estimated (everything about size and shape);
   - the commit you started from.
10. Do not commit the hero GLBs, Blender renders or vendor files. Keep them in Drive as references.
