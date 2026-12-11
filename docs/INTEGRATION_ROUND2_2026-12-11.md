# Round-2 integration — 2026-12-11

Three hand-backs, merged onto `claude/eager-bardeen-dom8s4` (the combined-build branch, PR #15):

| Lane | Source | Files |
|---|---|---|
| AI 1, roads & lighting | hand-back zip (`changes.diff`, base `4ec6b95`) | `sky.js`, `meshes.js` (road/terrain parts), `square.js` (crosswalk block) |
| AI 2, trees, props & people | PR #20 (`ai/r2-trees-props`) | `trees.js`, `props.js`, `characters.js`, `main.js` |
| AI 3, buildings & façades | PR #19 (`ai/r2-buildings-facades`) | `buildings.js`, `frontages.js`, `evidence_index.json` |

Every lane stayed inside its own files. The only conflict was `AI_TASK_BOARD.md`. None of the three could run a browser, so all of the visual and runtime checks below are the manager's.

## Manager fixes made during integration

1. **AI 3, load-breaking bug:** `makeGlowAtlas` called `upperLit.includes(bay)` on a `Set`, so the map failed to load ("Salem map data could not be loaded"). Changed to `.has`.
2. **AI 1, crosswalk stop bars:** the stop bar was always placed on the side toward the road's start, so crossings near a street's start put it on the junction side. It is now placed away from the nearest junction, across the approach lane only (traffic keeps right).
3. **AI 1, daylight overshoot:** the navy cast was gone, but asphalt, grass and brick read khaki/sepia at Clear 12:00. The sky fill is now a mild cool (`hemiDay #d3d9df`), fog/grey neutral (`#9fa2a3`/`#b2b5b6`), and the asphalt palette neutral (`#5b5b5a` arterial, `#6c6b68` worn, `#5f5f5d`/`#656462` others).
4. **AI 2, tree colour:** the crown palette was desaturated olive (`#526448`…) and looked almost black from the air. Moved into the round-2 palette range (`#4f6b38`–`#86905a`), keeping the per-family variety.

## Checks (Chromium + SwiftShader; fps is capped by software GL and not meaningful)

- Web build: 49 cells at High, no console errors at Low/Medium/High; Clear noon, Rain 19:00, Clear 21:30.
- Phone touch controls (Pixel 7 emulation): stick, camera drag, sprint as before; no errors.
- Single-file build loads (49 cells, pedestrians present, no errors).
- Building families chosen at High (49 cells): triple-decker 872, federal 743, first-period/workers' vernacular 548, colonial-georgian 356, commercial-row 348, clapboard house 112, civic masonry 99, colonial revival 3; 110 hand-built (square/frontages).

| Build (Essex spawn, settled) | Quality | Triangles | Draw calls | Programs | Textures |
|---|---|---|---|---|---|
| Round 1 (`bb0bd67`) | Low | 182,494 | 95 | 21 | 24 |
| Round 2 | Low | 174,425 | 94 | 21 | 20 |
| Round 1 | Medium | 502,483 | 186 | 31 | 52 |
| Round 2 | Medium | 523,094 | 192 | 27 | 51 |
| Round 1 | High | 912,813 | 290 | 33 | 63 |
| Round 2 | High | 933,219 | 298 | 27 | 59 |

Per lane at High, alone on round 1: AI 1 +4k triangles / +0 calls; AI 2 −0k / +7; AI 3 +16k / +1. All within the round-2 budget. AI 2's own estimate (+25 calls) was the uncapped worst case; `renderer.info` counts only what is in view.

## Seen in match shots

- Asphalt neutral grey, no navy or khaki; the concrete sidewalk reads light warm-grey.
- The doubled zebra on the square's north side is now a single crossing; stripes stay off curbs.
- Trees: five crown shapes, green, varied.
- Brick at real scale and muted; lit windows at night on generic buildings and frontages (big improvement).
- Clapboard families render in beige/sage/grey; brick dominates around the square because those footprints are large.

## Open follow-ups

- AI 1: driveway aprons and lane markings need a source layer (curb cuts, georeferenced markings). The ramp/tactile pads exist only at the square's crosswalks.
- AI 1: `sky.js` now keeps every registered local light attached, toggling intensity only. Fine today (no `registerLight` call sites); once lights are registered, keep a fixed pool of N = budget lights rather than attaching all of them.
- AI 3: a thin glowing vertical seam appears at a frontage corner at night (glow atlas edge); lighter/painted variety for large footprints so aerial views are less uniformly brown; candidates 1498, 3171, 7800.
- AI 2: benches/bins/signs only where evidence exists; pedestrian crossings once crosswalk routes are exposed.
- Owner: S25 pass (Clear 12:00 at the square and Essex St, Clear 21:30 for windows, Rain 19:00).
