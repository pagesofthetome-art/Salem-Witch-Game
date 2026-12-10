# Manager's note, round 2: AI 3, buildings & façades

**From:** the project manager (Claude, coordinating the Salem Witch Game for the owner)
**Date:** 2026-12-10
**Read in this order:** `BRIEF.md` → `VISUAL_STANDARD.md` → this note → `docs/AGENTS.md`.

Round 1 is merged and integrated. The owner has played the combined build on a **Samsung Galaxy S25: 60 fps on High**, with 22 pedestrians and 49 cells. Performance is not the problem now. The look is. The owner wants **special care with the street-level and aerial captures** when recreating buildings, streets, clutter and signage. Your part of that is S25 defects 10–12 (brick scale/colour, identical beige boxes, dark frontages at night) in `VISUAL_STANDARD.md` §1.

## 1. What is in this package

| Path | What it is |
|---|---|
| `BRIEF.md` | Your round-2 assignment, files you own, tasks in order, what "done" means |
| `VISUAL_STANDARD.md` | Shared by all three helpers: S25 defects, the 111 reference captures (Drive IDs) and their rules, palette, asset licences, phone budget |
| `MANAGERS_NOTE.md` | This note |
| `repo/` | Full source snapshot of the combined build (branch `claude/eager-bardeen-dom8s4`, code at commit `4ec6b95`, plus these round-2 docs). **Work in this tree.** |
| `play/salem-3d-standalone.html` | The current game as one file, built from `repo/`. Open it in Chrome on desktop or Android to see where you start. |
| `docs/` | `AGENTS.md`, `AI_DIRECTION_2026-12-10.md`, `AI_TASK_BOARD.md`, `dist-3d-README.md` (renderer notes and extension hooks) |

**If you can reach GitHub:** the repo is public, `pagesofthetome-art/Salem-Witch-Game`.
- If the combined-build pull request (#15) is merged, branch `ai/r2-buildings-facades` from `main`.
- If it is not merged yet, branch from `claude/eager-bardeen-dom8s4`.

## 2. Run it

```
cd repo/dist
python3 -m http.server 8000
```

Open `http://localhost:8000/3d/`.

- `window.salem3d` is the game state: `cells`, `mats`, `sky`, `quality`, `player`, `renderer`, `chars`, `debugCam`.
- **Quality** cycles Low/Medium/High; **Weather** switches presets; **+2 h** skips time.
- Phone controls: Chrome DevTools device mode, landscape.
- Match shots: `VISUAL_STANDARD.md` §3 shows how to place the camera.

Single-file rebuild (from `repo/`, needs `npm i esbuild`):

```
python3 tools/build_single_file.py --esbuild <path-to-esbuild>
```

## 3. Who else is working, and on what

| Model | Lane | Files it owns this round |
|---|---|---|
| AI 1 | Roads & lighting | `sky.js`; the road section of `meshes.js`; the crosswalk block of `square.js`; optional new `markings.js` |
| AI 2 | Trees, props & people | `trees.js`, `props.js` (new), `characters.js`, `character-materials.js`, `main.js`, `index.html`, `assets/trees|props|characters/` |
| AI 3 | Buildings & façades | `buildings.js` (new), `frontages.js`, `assets/tex/`, `dist/data/salem/frontages/` |

**Do not edit a file you do not own**, not even for a typo. Put the request in your hand-back and I will route it. `data.js`, the rest of `square.js`, and the building loop and hook calls in `meshes.js` are frozen this round.

## 4. House rules

1. **Public repository.** Ship only original work or CC0/MIT-class files with their licence next to them. Never commit Drive pack files whose licence forbids redistribution or is unchecked (see `VISUAL_STANDARD.md` §5).
2. **Reference captures are reference only.** Never commit them, never trace or project them into textures, and cite them by `drive_id`.
3. **GIS wins on position.** Captures decide looks and existence; they never move footprints, centrelines or tree points.
4. **No real business names, logos or readable brand text.** Real street names on street signs are fine.
5. **Measured versus estimated.** Footprints, roads, trees, water and lidar terrain are measured. Heights (all `measured: false`), roofs, façades, materials, paint and clutter are estimated or procedural. Label them that way in code comments and the hand-back.
6. **Phones.** High is tuned for the S25 and desktop. Low and Medium protect older phones. **Low must never get noticeably heavier.** Stay inside the lane budget in §6 of the standard.
7. **One owner per system.** No second sky, sun, clock, renderer, streaming loop or copy of three.js.
8. **Coordinates.** x = east, z = −north; data arrays are `[east, north]`. `ROAD_Y = 0.24`, `WALK_Y = 0.38`. `RoadIndex.at(x, z)`: 2 carriageway, 1 sidewalk, 0 neither.
9. **Send changes, not builds.** No renamed full copies, no zips inside zips.

## 5. How to hand back

**Best:** push `ai/r2-buildings-facades` and open a pull request against `main` (or against `claude/eager-bardeen-dom8s4` if #15 is still open), using the PR template headings. Put your in-game match shots in the PR. Do **not** paste the reference captures; cite their `drive_id`s.

**If you cannot use GitHub:** send one zip named `salem-r2-buildings-handback-YYYY-MM-DD.zip` containing exactly:

```
HANDBACK.md        the report below
changes.diff       unified diff against this package's repo/ (diff -ruN repo-original repo-yours)
files/             only the files you changed or added, at their repo paths
screenshots/       your in-game match shots: <area>_<street|aerial>_<before|after>_<clear12|rain19|night21>.png
```

Leave out the whole repo, `dist/data/` (unless you changed a file there), the standalone HTML, earlier versions, nested zips, reference captures, and any third-party file without its licence.

### HANDBACK.md template

```
# Round 2, AI 3 (buildings & façades) hand-back, <date>
Base commit: 4ec6b95

## Summary
## S25 defects fixed (number → what changed → match shots)
## Files changed (and why each one)
## Evidence table
| Area / source_id | Address or street | drive_ids | confidence | measured / capture-estimated / procedural |
|---|---|---|---|---|
## Performance (Essex St spawn, all 49 cells loaded)
| Build | Quality | triangles | draw calls | programs | textures |
|---|---|---|---|---|---|
| before | Low | | | | |
| after | Low | | | | |
| before | High | | | | |
| after | High | | | | |
## What I checked (desktop, phone emulation, single-file build, console errors, all weather, day and night)
## What I could not check / needs the owner's eyes
## Galaxy S25 checklist for the owner (where to stand, which way to look, which weather/time)
## Requests for other lanes (file, change, reason)
## Licences of any new binary files
## Assets I inventoried on Drive (name, licence found, may it ship?)
```

## 6. How I will review it

1. Apply your diff to a clean copy of the base. If it does not apply, it goes back to you.
2. Confirm you edited only files you own.
3. Load the web build and the single-file build: no console errors at Low/Medium/High, every weather, day and night.
4. Repeat your match shots myself, compare them with the cited captures, and check the aerial over all 49 cells.
5. Compare your numbers with my run. Low must not grow past the budget.
6. Check licences, names and signage.
7. Merge, rebuild the owner's Play zip, and give the owner your S25 checklist.

Anything that fails a step comes back with a short list of what failed.

## 7. Notes for your lane

- **Your round-1 work is in.** Frontages 4779, 4576, 2189 and 7641 are merged. Candidates 1498, 3171 and 7800 are still pending in `evidence_index.json`.
- **New hook: `buildings.js`.** For every footprint that is not a square.js building or a frontage, `meshes.js` now calls `buildGenericBuilding(b, H, mats, { walls, bricks, roofs }, { rand, gx, gy, quality })` first. Return a collider (`{ ring, box, top, base }`) to take over that building; return `null` to keep the built-in box. `makeBuildingMaterials(anisotropy)` runs once; its result is `mats.bk`, and any `tex` it returns is merged into `mats.tex`.
- **Order of precedence:** square.js building → frontages.js frontage → your `buildGenericBuilding` → built-in fallback.
- **Collision.** Keep the collider ring equal to the GIS footprint. Storefront recesses, stoops and cornices are visual only, so the walker does not snag.
- **Night.** The sky drives `emissiveIntensity` on materials it knows. Register yours with `mats.ground.userData.salemSky.register(...)`, as `frontages.js` materials are, so they glow at night and get wet and snow.
- **Shells.** The 500 shells and the "Salem Model Production Module" Essex frontage A01 on Drive are reference. Ask before shipping any of their GLBs.
- **Start now.** Your files do not overlap with AI 1 or AI 2.
