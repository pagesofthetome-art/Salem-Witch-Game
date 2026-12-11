# Brief: AI 2, characters & environment

**Your lanes:** characters into the build (lane 1), then street trees (lane 4), in `docs/AI_DIRECTION_2026-12-10.md`.
**Branches:** `ai/characters-integration` first; `ai/vegetation` after it is merged.
**Base:** `main` at commit `ed51e86` (public GitHub repo `pagesofthetome-art/Salem-Witch-Game`). Branch from `main` and open your PR against `main`. It is also the `repo/` folder in your package.

Your V04 playable copy was this build plus `characters.js`, three loader addons, `UAL1_Core4.glb`, and edits to `main.js` (about 70 lines) and `index.html` (about 34 lines). It has not been merged. Since then, the base has gained:

- `sky.register()` and `sky.unregister()`;
- a `trees.js` hook for your tree kit;
- `assets.js` with `assetURL()`: binary files under `dist/3d/assets/` work in the web build and are embedded in the single-file build automatically;
- small changes in `main.js` (`buildCell` now gets `quality`).

Port your work onto the base. Do not copy V04 files over it.

## Files you own

`dist/3d/characters.js` (new), `dist/3d/trees.js`, `dist/3d/main.js`, `dist/3d/index.html`, new addon files under `dist/3d/vendor/`, and `dist/3d/assets/characters/` and `dist/3d/assets/trees/`.

Do not edit `sky.js` or the road section of `meshes.js` (AI 1), `frontages.js` (AI 3), or `square.js`. If you need a change there, ask in your PR description.

## Lane 1: characters

1. **Port the code.** Bring in `characters.js` and the `createCharacterSystem({...})` wiring.
   - Take GLTFLoader, SkeletonUtils and BufferGeometryUtils from **three r180 exactly**, matching `vendor/`. Never load a second copy of three.js.
   - Put `UAL1_Core4.glb` in `dist/3d/assets/characters/` with its CC0 licence text beside it, and load it with `assetURL("characters/UAL1_Core4.glb")` from `assets.js`.
2. **Merge your material-preservation helper in the same PR.** V04 replaces every GLB material with a flat Lambert, which hides the authored maps.
   - Medium and High quality: keep the authored material class and maps.
   - Low quality: Lambert.
3. **Weather on characters.** Pass every player and NPC material through `state.sky.register(mat)`, and call `state.sky.unregister(mat)` before disposing it. Rain, fog, snow and night must reach people the same way they reach buildings.
4. **Keep what already works.**
   - First person stays the default view. V04 switched it to third person; the owner decides that.
   - The primitive cloaked walker stays as the fallback if the GLB fails to load.
   - Phone landscape controls: the 8-way stick and camera drag still work. The sprint button's tap toggles, hold sprints, and sprint switches itself off after 1.2 s idle once you have moved. The gamepad still works.
   - Slope speed (the Tobler factor), `surfaceLift` on sidewalks, and the third-person camera collision all still work.
5. **NPCs.**
   - Walk only where `RoadIndex.at(x, z)` returns 1 (sidewalk), plus the square's plaza. Never on the carriageway, never in water.
   - Keep V04's counts of 10, 16 and 22 by quality level.
   - Seed each NPC from its cell and route segment, not its array index, so it looks the same when it streams back in.
6. **The `.glb` drop-in importer is a developer tool.** Show it only with `?dev` in the URL, and never on the phone HUD.
7. **The single-file build must still work.** Files under `dist/3d/assets/` are embedded automatically when they are loaded through `assetURL()`, so you do not need to edit `tools/build_single_file.py`.

**Not in this milestone** (owner's scope): the player customizer, named NPCs, schedules, awareness states and uncanny behaviour. Keep those as design notes for issue #4. The human-base v2 rig still needs eyes, teeth and clothing, and has a different skeleton from the mannequin. Do not integrate it yet.

## Lane 4: trees (after lane 1 merges)

- Choose **one** of your generators: Rebuilt, 44-mesh or Horror. Justify the choice in the PR with triangles per tree and how it reads at night and in fog.
- Implement it in `trees.js` → `buildTreeKit(group, trees, H, mats, opts)`.
  - Use instanced meshes.
  - Return `false` on `opts.quality === "low"`, which keeps the built-in trees.
  - Register its materials with `sky.register(mat, 0.45, 0.1)` (snow and wetness like the current trees).
  - The `trees` list already includes the square's extra trees; trunk colliders stay as they are.
- Commit no FBX file, and nothing converted from the FBX set: its licence is unverified and the repository is public.

## Done means

- No console errors in `dist/3d/` or the single-file copy.
- Pixel 7 touch emulation and desktop both pass the control checks above.
- You report fps, triangles and draw calls before and after, at Low and High.
- You give a short checklist for the owner's Galaxy S25: walking speed, stick and sprint feel, characters in rain and at night, NPCs never stepping into the road.

Hand back as the package's `MANAGERS_NOTE.md` describes.
