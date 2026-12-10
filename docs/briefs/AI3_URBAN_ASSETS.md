# Brief: AI 3, urban assets

**Your lane:** Salem frontages and buildings (lane 3 in `docs/AI_DIRECTION_2026-12-10.md`).
**Branch:** `ai/building-frontages`.
**Base:** `main` at commit `ed51e86` (public GitHub repo `pagesofthetome-art/Salem-Witch-Game`). Branch from `main` and open your PR against `main`. It is also the `repo/` folder in your package.

Your Model Production Module v1 (address cards, road-view tasks, PBR families, decals and the Essex St A01 prototype) is not in the game yet. This lane turns it into real buildings, without anyone else's files changing.

## Files you own

- `dist/3d/frontages.js`;
- texture files under `dist/3d/assets/tex/`, loaded with `assetURL("tex/...")` from `assets.js` (embedded in the single-file build automatically);
- new data under `dist/data/salem/frontages/` (create it).

Do not edit `meshes.js`, `sky.js`, `square.js` or `tools/build_single_file.py`; they belong to other lanes or are finished. If you need a change there, ask in your PR description.

## What is already wired for you

- `meshes.js` asks `FRONTAGES[sourceId]` about every building footprint that the Gedney/Margin square does not own. `sourceId` is the number after the last `-` in the footprint ID.
- Your builder is called as `(b, H, M, bag, roofs)`. It returns the building's collider, or `null` to fall back to the procedural building.
  - `b` has `ring`, `box`, `area` and `h`, in game space: x is east, z is minus north.
  - `bag.geo(material, castShadow)` gives you geometry to add triangles to.
  - `bag.colliders` takes extra solids such as steps.
  - The full contract is in the header of `frontages.js`.
- Your materials come from `makeFrontageMaterials()`. Put `[material, snowK, wetK]` in `patches` and the weather system covers them automatically.
- Building helpers: `import { kit } from "./square.js"` gives you `facade`, `parapetRoof`, `obox`, `inset`, `cap`, `pediment`, `rectCollider`, `bricks`, `glassFill`, `muntins` and more. These are the same functions that built the post office and shops around Gedney/Margin; read `square.js` for worked examples. Use them; do not copy them.
- A throwaway test entry built 444 buildings through this hook, with meshes and colliders, so the plumbing is proven.

## The task

1. **Address cards → footprint IDs.** Make a compact lookup (JSON under `dist/data/salem/frontages/`) from footprint source ID to address, road-view task and evidence status.
   - Only views an AI or person has confirmed (the right building, the right side of the street) count as evidence.
   - Keep the rest `pending`.
2. **Build confirmed buildings in `frontages.js`.**
   - Fit the real GIS footprint.
   - Use a measured height where the record has one; otherwise an estimated height, labelled.
   - Put façade bays and materials on the street-facing walls.
   - Start with Essex St A01. **Rebuild it procedurally**; do not ship the 3.5 MB GLB.
   - Aim for 5–10 confirmed buildings in this PR rather than many unconfirmed ones.
3. **Materials.** Your four PBR families and the decal atlases are original procedural art and can ship.
   - Maps are at most 1024², in PNG or JPG.
   - High and Medium quality: base colour and normal.
   - Low quality: base colour only, or the canvas-drawn style that `square.js` uses.
   - Keep the total new texture size modest, and report it.
4. **No real business names, logos or readable brand text.** Generic signs are fine.

## Done means

- No console errors in `dist/3d/` or the single-file copy.
- Each building you add has an entry in your PR table: source ID, address, the evidence image reference, and what is measured versus estimated (height, roof, unseen sides).
- You report triangles, draw calls and fps at the default spawn and next to your buildings, at Low and High.
- Screenshots of each building from street level, next to its reference view.
- You give a short checklist for the owner's Galaxy S25: where to walk to see each building.

Hand back as the package's `MANAGERS_NOTE.md` describes.
