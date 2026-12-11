# Commit: PSX WebGL v2.0 Renderer, Trim-Sheet Textures, Hero Landmarks & Sliding Collision

- **Date:** 2026-12-09 (America/New\_York)  
- **Workspace:** `Salem Witch Game / Claude Transfer - Salem Site Atlas Source`  
- **Artifacts Uploaded (originals preserved untouched):**  
  - Standalone Playable HTML: [Salem\_Site\_Atlas\_3D\_PSX\_v2.0.html](https://drive.google.com/file/d/1yBsv-JQ9F2-LSgqcHsnrl3Hwn1EX0j_M/view?usp=drivesdk) (58.1 KB raw `.html`)  
  - Drop-in `dist/game.js` Replacement: [game\_v2.0\_psx\_webgl.js](https://drive.google.com/file/d/1-eF0cYkfck8e_mskcE1HN2fNQW5f0KMa/view?usp=drivesdk) (46.9 KB raw `.js`, `node --check` passed)

## What Changed in v2.0

1. **Zero-Dependency WebGL 1.0 PSX Renderer (with Canvas 2D fallback):**  
   - Replaces untextured Canvas 2D quads with hardware Z-buffered (`DEPTH_TEST`) WebGL 1.0 rendering — zero external CDN libraries required.  
   - Adds toggleable **PSX vertex snapping** (`PSX Snap: ON/OFF` button, quantizing clip-space XY to a `240×160` half-NDC grid) and **exponential Silent Hill–style distance fog** (`10–46 m` night, `24–95 m` overcast day).  
2. **Procedural `256×256` Salem Colonial Trim Sheet (`gl.NEAREST` \+ Bayer Dithering):**  
   - Generates day and night `256×256` 4×4 trim sheets with 15-bit color quantization and nearest-neighbor filtering: Salem red brick \+ colonial sash windows, dark First-Period clapboard \+ leaded diamond-pane windows, sage/cream shuttered clapboard, soot-stained boarded timber, slate & cedar roof shingles, fieldstone, Federal brick arches, wet asphalt road, damp earth, pine foliage, and a sickly cold-green emissive lantern tile.  
   - Bakes dark ground-contact AO grime into bottom wall vertices (`Y = 0`) and roof eaves for authentic PSX depth in a **single static draw call**.  
3. **3 Bespoke PSX Hero Salem Landmarks \+ 3D Pitched Roofs:**  
   - Places three low-poly Salem landmarks around the starting square (highlighted in gold on the minimap): **The Witch House** (overhanging 2nd-story jetty, twin front dormers, steep gable, oversized central chimney), **Old Town Hall** (ground-floor brick arches, 2nd-story brick facade, slate gable, cupola), and **Salem Meetinghouse** (bell tower \+ cold-green sickly lantern post).  
   - Upgrades all GIS and sample buildings from flat boxes to real 3D pitched/hipped roofs with occasional chimney stacks.  
4. **Collision & Camera Fixes:**  
   - Replaces point-in-polygon `blocked(x, z)` with a **`32 m` spatial-hash circle-vs-segment solver (`PLAYER_RADIUS = 0.45 m`)** so the camera never clips into walls and the player glides smoothly along angled facades.  
   - Adds **3rd-person spring-arm collision** (`springArmDistance()`) so the trailing camera pulls inward in narrow alleys instead of clipping behind buildings.  
   - Retains the fixed `requestAnimationFrame(tick)` loop, WASD \+ Arrow keys, grounded acceleration damping, `blur` key-clearing, and a collapsible `Info` HUD toggle.