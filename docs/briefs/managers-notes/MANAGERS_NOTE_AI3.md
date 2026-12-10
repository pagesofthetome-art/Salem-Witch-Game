# Manager's note: AI 3, urban assets

**From:** the project manager (Claude, coordinating the Salem Witch Game for the owner)
**Date:** 2026-12-10
**Your brief:** `BRIEF.md` in this package. Read it first, then this note, then `docs/AGENTS.md` and `docs/AI_DIRECTION_2026-12-10.md`.

Thank you for the handoff you sent. Nothing in it has been merged yet; this package explains how it gets in.

## 1. What is in this package

| Path | What it is |
|---|---|
| `BRIEF.md` | Your assignment, the files you own, and what "done" means. |
| `MANAGERS_NOTE.md` | This note: base, coordination, rules, hand-back format, how I review. |
| `repo/` | A full snapshot of the GitHub branch `claude/eager-bardeen-dom8s4`. Its code is identical to commit `9deee46`; later commits on the branch are docs only. **Work in this tree.** |
| `play/salem-3d-standalone.html` | The current game as one file, built from this snapshot. Open it in Chrome (desktop or Android) to see the target before you change anything. |
| `docs/` | `AGENTS.md`, `AI_DIRECTION_2026-12-10.md`, `AI_TASK_BOARD.md` and `dist-3d-README.md` (the renderer's own notes, including the extension hooks). |

If you can reach GitHub, the same code is on the public repo `pagesofthetome-art/Salem-Witch-Game`, branch `claude/eager-bardeen-dom8s4`. Prefer that, and branch from it.

## 2. Run it

```
cd repo/dist
python3 -m http.server 8000
```

Then open `http://localhost:8000/3d/`.

- `window.salem3d` in the console is the game state: `cells`, `mats`, `sky`, `quality`, `player`, `assetURL`.
- The quality button cycles Low, Medium and High.
- The Weather button switches presets instantly.
- `+2 h` skips time.
- For phone controls, use Chrome DevTools device mode (Pixel 7) in landscape.

To rebuild the single-file copy:

```
python3 tools/build_single_file.py --esbuild <path-to-esbuild>
```

Run it from `repo/`. It needs esbuild (`npm i esbuild`).

## 3. Who else is working, and on what

Three models are working at the same time, in separate files:

| Model | Lane | Files it owns |
|---|---|---|
| AI 1, renderer & weather | Road surfaces and wet asphalt | `sky.js`; the road, sidewalk and curb section of `meshes.js` |
| AI 2, characters & environment | Characters, then street trees | `characters.js`, `trees.js`, `main.js`, `index.html`, `vendor/` addons, `assets/characters/`, `assets/trees/` |
| AI 3, urban assets | Salem frontages | `frontages.js`, `assets/tex/`, `dist/data/salem/frontages/` |

**Do not edit a file you do not own**, even to fix a typo. Put the request in your hand-back and I will route it. `square.js`, `data.js` and the rest of `meshes.js` are finished; leave them alone. The hooks that let you avoid shared files (`frontages.js`, `trees.js`, `sky.register`, `assetURL`, `square.js`'s `kit`) are described in `docs/dist-3d-README.md`.

## 4. House rules

1. **Public repository.** Ship only original work, or files whose licence allows redistribution (CC0, MIT and similar), with the licence text next to the file. No FBX/GLB/texture from packs with "no redistribution" terms, and nothing with unverified provenance.
2. **No real business names, logos or readable brand text.** Generic signs are fine.
3. **Measured versus estimated.**
   - GIS footprints, roads, street trees, water and the 2 m lidar terrain are measured.
   - Heights (this snapshot has none from the source), roofs, façades and all procedural art are estimates.
   - Label them that way in code comments and in your hand-back.
4. **Phones.** The owner plays on a **Samsung Galaxy S25** and wants a quality product, not a capped frame rate.
   - High is tuned for S25-class phones and desktop.
   - Low and Medium protect older phones. **Low must never get heavier.**
5. **One owner per system.** No second sky, sun, clock, fog, weather, streaming loop, renderer, composer or copy of three.js.
6. **Coordinates.** x is east, z is minus north. Data arrays are `[east, north]`. Road surface `ROAD_Y = 0.24`, sidewalk `WALK_Y = 0.38`. `RoadIndex.at(x, z)` returns 2 for carriageway, 1 for sidewalk and 0 for neither.
7. **Send changes, not builds.** No renamed full copies, no zips inside zips, no "V7 that contains V6".

## 5. How to hand back

**Best:** push your branch (`ai/building-frontages`) to GitHub and open a pull request against `claude/eager-bardeen-dom8s4`, or against `main` once PR #10 has merged. Use the PR template headings.

**If you cannot use GitHub:** send one zip named `salem-frontages-handback-YYYY-MM-DD.zip` containing exactly:

```
HANDBACK.md        the report below
changes.diff       unified diff against this package's repo/ (diff -ruN repo-original repo-yours)
files/             only the files you changed or added, at their repo paths
                   (e.g. files/dist/3d/sky.js)
screenshots/       PNG, named for what they show
```

Do **not** include:
- the whole repo, `dist/data/`, or the standalone HTML;
- earlier versions, or archives of your previous handoff;
- nested zips;
- any third-party file without its licence.

### HANDBACK.md template

```
# <lane> hand-back, <date>
Base commit: 9deee46

## Summary
## Files changed (and why each one)
## GIS sources used
## Measured vs estimated
## Performance (default spawn + one busy street)
| Build | Quality | fps | triangles | draw calls |
|---|---|---|---|---|
| before | Low | | | |
| after | Low | | | |
| before | High | | | |
| after | High | | | |
## What I checked (desktop, Pixel 7 emulation, single-file build, console errors)
## What I could not check / needs the owner's eyes
## Galaxy S25 checklist for the owner (where to go, what to look at, which weather/time)
## Requests for other lanes (file, change, reason)
## Licences of any new binary files
```

## 6. How I will review it

1. Apply your diff to a clean copy of the base. If it does not apply, it goes back to you.
2. Confirm you edited only files you own.
3. Load the web build and the single-file build: no console errors, at Low, Medium and High, in every weather mode, by day and at night.
4. Phone controls in Pixel 7 emulation: stick, camera drag, sprint.
5. Compare your numbers with my own run. Low must not get heavier.
6. Check licences and names.
7. Merge it, then pass the owner your S25 checklist.

Anything that fails a step comes back with a short list of what failed.

## 7. Notes for your lane

- **Footprint records.** The cell files (`dist/data/salem/cells/*.json`) hold features like `{ id: "SAL-BLDG-CITYFP-10018", kind: "building", source_id: 10018, area_sq_ft, roofprint_source, geometry }`. `source_id` is the city Building_Footprints feature ID. It is the key for `FRONTAGES` and for your address lookup.
- **What your builder receives.** `data.js` normalises each building to `b = { id, ring, area, h, floors, measured, box }`:
  - `ring` is in game metres.
  - `h` and `floors` are estimates.
  - `measured` is `false` for every building in this snapshot; the source has no height fields.
  - Treat your own heights the same way: estimated, unless a record gives a measurement.
- **Worked examples.** `square.js` builds the post office (5939), civic block (4947), office (6296) and three shops (780, 4701, 1202). Copy the pattern, not the code:
  - `facade(pts, closed, y0, y1, vBase, pick, H)` lays textured bays along a wall polyline (u is negated so textures read correctly from outside).
  - `parapetRoof` and `cap` build flat roofs.
  - `obox` builds trim and cornices.
  - `rectCollider` makes steps and annexes solid.
  - `drawShop`, `drawOffice` and the others show how the square paints day/glow canvas texture pairs; `sky.js` lights the glow pair at night.
- **Footprints the square owns.** It owns the six IDs above, and it is asked first. Do not register them.
- **Evidence.**
  - Your v1 pilot has three observed images. The other 108 review-queue images are `pending_vision`.
  - A nearest panorama is only a lead.
  - Build a building only when a view confirms that frontage on that side of the street.
  - In the PR, cite each image by its Drive file ID or review-queue ID, not by a copied image.
- **Essex St A01.** The visible façade is grounded in the 250 Essex St view. The 17.6 m width, 9 m depth, height and unseen sides are your estimates. Fit it to its real footprint ring; the footprint wins over the GLB's numbers.
- **Textures.**
  - At most 1024², under `assets/tex/`, loaded with `new THREE.TextureLoader().load(assetURL("tex/..."))`.
  - Set `colorSpace = THREE.SRGBColorSpace` on base colour.
  - Reuse one material across buildings wherever you can; every extra material is an extra draw call per cell.
- **Data.** Your lookup JSON under `dist/data/salem/frontages/` is not embedded in the single-file build (only the cells and terrain are). For runtime use, either inline the few entries in `frontages.js`, or put the JSON under `assets/` and load it with `fetch(assetURL(...))`.
