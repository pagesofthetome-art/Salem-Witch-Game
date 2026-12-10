# Manager's note: AI 2, characters & environment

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

**Best:** push your branch (`ai/characters-integration`) to GitHub and open a pull request against `claude/eager-bardeen-dom8s4`, or against `main` once PR #10 has merged. Use the PR template headings.

**If you cannot use GitHub:** send one zip named `salem-characters-handback-YYYY-MM-DD.zip` containing exactly:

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

- **What V04 changed, from my diff of your copy against its base.**
  - `main.js`:
    - imported `createCharacterSystem`;
    - replaced the primitive avatar block;
    - set `third: true` (revert this; first person stays the default);
    - moved the movement, ground-follow and camera block into `chars.updatePlayer(dt, fx, fz, jog)` and added `chars.updateNpcs(dt)`;
    - added `bodyBtn`;
    - added the people count to the status line;
    - **dropped the avatar materials from `sky.attach`** (use `sky.register` now).
  - `index.html`: the Body button, the `.glb` button and the GLB modal.
  - `meshes.js`, `sky.js`, `square.js` and `data.js` were untouched.
- **What changed in the base since V04.**
  - `main.js` imports `assetURL` and exposes it as `salem3d.assetURL`.
  - `buildCell` gets `quality` in its options.
  - Everything else you saw in `main.js` (landscape controller, 8-way stick, sprint button with tap, hold and idle auto-off, gamepad, `surfaceLift`, Tobler slope speed) is the same.
- **Re-test sprint after porting.** `setSprint()` resets `state.sprintMoved`. Auto-off fires only after you have moved and then stood idle for more than 1.2 s. If `updatePlayer` stops updating `state.idle` or `state.sprintMoved`, sprint will switch itself off at the wrong time.
- **Vendor addons.** Copy them from three **r180** `examples/jsm/` and keep their relative layout, for example:
  - `vendor/addons/loaders/GLTFLoader.js`
  - `vendor/addons/utils/BufferGeometryUtils.js`
  - `vendor/addons/utils/SkeletonUtils.js`

  They import `"three"`. The page's import map and the single-file build's esbuild alias both resolve that to `vendor/three.module.min.js`.
- **Weather on characters.** `sky.register(mat, snowK, wetK)`: snow on people looks wrong, so use `snowK = 0`. A small `wetK` of about 0.1 to 0.15 darkens clothes in rain. Call `sky.unregister(mat)` before `mat.dispose()`.
- **NPC sidewalks.** Each streamed cell's `index` (a `RoadIndex`) is in `salem3d.cells.get(key).index`. Value 1 means sidewalk. The plaza and lots around the square are in that cell's `extraPaved` rings.
- **Trees, after lane 1 merges.** Your kit sees `trees` with `{ id, x, z, k, y, c }`. Return `false` at Low. Trunk colliders are built from the list in `meshes.js` whatever you return.
- **Assets.** Put files under `assets/characters/` and `assets/trees/`, and load them only through `assetURL()`. Never use a hard-coded `./data/characters/...` path; it breaks the single-file build.
