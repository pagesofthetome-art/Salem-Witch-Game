# Salem Witchcraft Game — Multi-Agent Engineering & World-Building Guide

- **Date:** 2026-12-09 (America/New\_York)  
- **Audience:** All AI collaborators working across the Salem Drive workspace, the ChatGPT Sites web prototype (`Salem Site Atlas 3D`), and the Godot 4.7.2 Android 1:1 runtime.  
- **Purpose:** Establish shared technical standards across **walkable world architecture, rendering, physics, camera movement, UI/display, 3D assets/meshes, textures/materials, and multi-agent workflow** based on a full audit of the workspace.

---

## 1\. Multi-Agent Coordination & Source-of-Truth Rules

The workspace currently spans **three active parallel tracks** with **three separate logs** (`Salem_Site_Atlas_3D_LIVE_LOG.md`, `SALEM_GAME_LIVE_WORKLOG.md`, and `Salem_Witchcraft_Game_Work_Log.md`). To prevent drift and duplicated work:

1. **Respect track ownership:**  
   - **Browser Preview (`Salem Site Atlas 3D`):** Authoritative code lives on `main` in the ChatGPT Sites repository (`dist/index.html`, `dist/game.js`, `.openai/hosting.json`). Preserve owner-only access.  
   - **Android 1:1 Runtime (Godot 4.7.2 \+ Blender 4.3.2):** Authoritative specs live in `Salem City Map and Index` (`Salem_1to1_Worldspace_Spec_v0.1.md`, `SALEM_GAME_LIVE_WORKLOG.md`).  
   - **Original 3D Asset Library:** Authoritative GLBs, Blender sources, and QA commits live in `10_Original 3D Asset Library` (current verified prop baseline: `Salem_3D_Model_Library_Batch_001_Patched_v1.1.zip`).  
2. **Never overwrite originals or invent verified data:** Version patched outputs (`_v1.1`, `_v0.5`), keep original ZIPs/GLBs intact, and explicitly tag estimated heights, facades, and fictional interiors as `estimate` or `fictional`.  
3. **Commit every meaningful change as Markdown:** Save dated commit notes (`COMMIT_YYYY-MM-DD_<Topic>.md`) and cross-reference your file's Drive link in the active track's live work log. Never store credentials, tokens, or API keys in Drive, Git, or logs.

---

## 2\. Walkable Player World & Spatial Pipeline

### Coordinate System & Scale

- **Lock `1 unit = 1.0 meter` everywhere.** Never shrink Salem to shorten walk times.  
- **Frozen municipal origin:** Normalize all GIS layers (11,636 City building footprints, 2,340 roads, 5,508 street trees, 45 parks) to **NAD83 / Massachusetts State Plane Mainland meters (`EPSG:26986`)**, subtract one frozen origin, and store `(source_crs, origin_xy, transform_version, snapshot_date, sha256)` in a root `world_manifest.json`.  
- **Stop relying on live public GIS/OSM queries at runtime:** Export a frozen municipal snapshot partitioned into **`256 m × 256 m` streaming cells**. Upgrade the Site Atlas export so it outputs **actual polygon vertex geometry** (GeoJSON/local meters \+ source CRS \+ stable internal `BuildingID`), not just center-point CSVs.

### Geography, Elevation & Walkability

- **Roofprints vs. ground outlines:** City of Salem GIS footprints are roofprints, not verified ground foundations or heights. Treat extruded GIS masses as `blockout_estimate` until matched to rights-cleared references or custom models.  
- **Street & sidewalk separation:** Use `SalemRoads` centerlines \+ lane/curb fields to carve distinct roadway vs. sidewalk strips; never let procedural buildings overlap road corridors.  
- **Navigation hierarchy:**  
  1. City pedestrian graph (sidewalks, mapped crossings, alleys, boardwalks — NPCs cross roads only at crossing nodes).  
  2. Local navmesh per `256 m` cell for yards, cemetery grounds, and orchards.  
  3. Separate scene/navmesh per enterable interior with a persisted global doorway/return transform.  
- **Vertical Slice 01 anchor:** Use `COMMIT_2026-12-09_Vertical_Slice_01_Level_and_Gameplay_Spec.md` (`Meetinghouse Square -> Cemetery Gate -> Dead Orchard & Marsh Boardwalk -> Root Shrine`, \~130 m, 9,396 static triangles) as the benchmark testbed before expanding citywide.

---

## 3\. Rendering (Dual-Target: Canvas 2D Web \+ Godot 4.7.2 Android)

### Target A: Browser Prototype (`Salem Site Atlas 3D` — Custom Canvas 2D Perspective Renderer)

Because the managed preview runs without WebGL, optimize the software renderer aggressively:

- **Cell-level frustum & distance culling:** Never iterate or depth-sort all 680+ footprints every frame. Bucket footprints into `64 m` spatial cells, cull cells outside the camera frustum or beyond `90–120 m`, and sort only visible faces.  
- **Atmospheric distance fog:** Blend distant polygons into the sky/horizon color starting at `20 m` and reaching full fog by `60–80 m` (tighter `12–34 m` in horror/night mode). This masks software-renderer pop-in and builds PS1 Salem mood.  
- **Backface culling & canvas hygiene:** Cull back-facing wall quads before projection, cap canvas device-pixel-ratio (`DPR <= 1.5`) on high-DPI phones, and avoid per-frame `shadowBlur` or per-window `fillText`/complex path allocations.

### Target B: Android Runtime (Godot 4.7.2 — PS1/Early-PS2 Horror Language)

- **Renderer:** Use Godot's **Mobile** or **Compatibility (GLES3)** renderer with nearest-neighbor texture filtering, vertex or baked lighting, and exponential distance fog (`12–34 m` in night/horror zones).  
- **Instancing & LODs:** Render repeated environmental props (5,508 street trees, grave markers, fences, streetlights) via `MultiMeshInstance3D`. Provide 2-tier LODs per `256 m` cell (`LOD0` detailed facade within 60 m; `LOD1` low-poly silhouette beyond 60 m; cull beyond 160 m).  
- **Zero expensive mobile passes:** Avoid real-time reflections, SSAO, volumetric fog, and large alpha-blended overdraw. Keep transparency restricted to small emissive/fog cards (`SAL_OilLantern_SicklyFlame`, `FX-001`).  
- **Unified Day/Night Clock:** Drive sun/moon angle, sky/fog palette, streetlight/window emissives, ambient audio, and NPC schedules from a single simulation clock (default `24 in-game hours = 60 real minutes`, plus a debug time scrubber).

---

## 4\. Physics & Collision

### Core Rule: Zero Per-Triangle Mesh Colliders

- **Web (Canvas 2D):** Store footprint polygons in a `32 m` spatial hash grid. Resolve player movement as **circle-vs-segment collision with sliding vector projection** so players glide smoothly along angled Salem buildings instead of snagging on vertices.  
- **Android (Godot `CharacterBody3D`):**  
  - **Player capsule:** `1.75 m` height, `0.35 m` radius, `0.35 m` step-up tolerance (curbs, porch steps, boardwalk edges), `45°` max walkable slope.  
  - **Buildings & walls:** Simple compound `BoxShape3D` colliders per wing/porch/wall segment (never collide against roof overhangs or chimney trim).  
  - **Trees & shrines:** Single `CapsuleShape3D` on the trunk or stone core; ignore upper branches.  
  - **Walkable modules (`SAL_MarshBoardwalkSegment`):** One thin `BoxShape3D` across the plank surface plus an `Area3D` trigger for wet-wood audio and movement slowdown.  
  - **Interactive/evidence props (`SAL_CourtLedger_Sealed`, `SAL_OilLantern_SicklyFlame`):** Trigger-only `Area3D` spheres/boxes (no solid physics blocker).

### Movement Feel

- **Defaults:** Walk `1.35 m/s`, jog `2.70 m/s` (accessibility-tunable).  
- **Grounded locomotion:** Apply short acceleration/deceleration smoothing (`~0.12 s` ramp) and surface-tagged footstep audio (pavement, dirt, boardwalk, interior wood). Keep physics ticks fixed (`60 Hz` in Godot; clamped `dt <= 0.05 s` in JS) so low-FPS spikes never tunnel the player through walls.

---

## 5\. Camera Movement (1st & 3rd Person, Touch \+ Desktop)

- **Shared player transform:** Both 1st-person (`eye Y = 1.60 m`, `FOV 60°`) and 3rd-person (`pivot Y = 1.55 m`, `FOV 55°`) must bind to the exact same player capsule and yaw orientation so toggling never teleports or disorients the player.  
- **3rd-person wall collision:** Use a `SpringArm3D` (or ray/sphere sweep in JS) at `2.8–3.5 m` trailing distance so the camera pulls cleanly inward in narrow colonial alleys and interiors instead of clipping behind walls.  
- **Pitch & smoothing:** Clamp vertical pitch to `[-70°, +75°]`. Apply subtle exponential smoothing to camera follow height (`step-up` damping) so stepping onto curbs or boardwalks doesn't jitter the horizon.  
- **Touch vs. Desktop controls:**  
  - **Mobile/Touch:** Left-side thumb movement pad strictly isolated from right-side drag-to-look (`touch-action: none` on the viewport canvas; ignore touches starting on UI buttons).  
  - **Desktop:** WASD \+ Shift, optional Pointer Lock on click (clean `Esc` release) with click-drag fallback for library/sandbox browsers.  
  - Persist sensitivity, inverted-Y toggle, and camera mode in local storage / user settings.

---

## 6\. UI, HUD & Display

- **Mobile-first viewport protection:** Keep the 3D viewport unobstructed. Collapse developer/atlas/remix controls into a single toggleable drawer (matching the UX cleanup done in `Salem_Street_View_Field_Capture.html`).  
- **Safe areas & touch ergonomics:** Honor `env(safe-area-inset-*)` margins, enforce `>= 44×44 px` touch targets, and scale HUD cleanly across portrait phones, landscape tablets, and 1080p desktops.  
- **Readable PSX styling:** When adapting `FREEPSXUI` (pending license verification) or custom PS1-styled frames, prioritize high-contrast readable typography for dialogue, court-ledger clues, and journal contradictions—avoid heavy scanline/blur shaders over body text.  
- **Unified Minimap & Full Atlas:** Both views must read the same local coordinate transform, support North-up vs. heading-up rotation, toggle layers cleanly (footprints, roads, parks, quest pins), and visually distinguish verified GIS data from unverified/fictional placements.

---

## 7\. Assets, Meshes & GLB Export Pipeline

### Mandatory Pre-Export Checklist (Preventing Batch 001 Regressions)

Our binary audit of Batch 001 (`COMMIT_2026-12-09_Batch001_GLB_QA_Audit_and_Scale_Rules.md`) uncovered unapplied node rotations (`SAL_MarshBoardwalkSegment` stood vertically at `-90° X`), off-zero origins (`min_Y = -0.585 m` on the ledger), and preview-grid prop scales (`1.65 m` ledger, `1.90 m` lantern). Every future GLB must pass these gates before upload:

1. **Apply all transforms in Blender (`Ctrl+A -> Rotation & Scale`):** Zero node-level `rotation` or `scale` properties in the exported glTF JSON.  
2. **Real-world meter scale:** Export props at in-game meter dimensions (not enlarged for preview grids). Reference `Salem_3D_Model_Library_Batch_001_Patched_v1.1.zip` for normalized prop sizes.  
3. **Ground-origin pivot (`min_Y = 0.0`):** Center X/Z near `0` and rest the base at `Y = 0.0` (only root-buried flora like `SAL_DeadAppleTree` may dip slightly below `0`, and must be documented in the inventory CSV).  
4. **Automated binary validation:** Run `patch_batch001_glbs.py` (or an equivalent glTF 2.0 validator) to verify valid UVs, unit normals, exact triangle counts, and accessor `min`/`max` bounds.

### Triangle Budgets & Immediate Asset Queue

- **Budgets:** Hero buildings `1,500–3,500` tris (the 500 procedural shells average `927.7` tris, `198–1,953` range — ideal for background blocks); modular kit pieces `100–700`; small props `80–450`; NPCs `1,500–3,000`; creatures `700–1,500`.  
- **Period cohesion:** For Vertical Slice 01, pull background shells from `First_Period` (55) and `Colonial_Georgian` (60) rather than mixing Victorian shells into colonial scenes.  
- **Top 5 missing assets to unblock Vertical Slice 01:** `ENV-007` (dirt path \+ split-rail fence), `CHR-001` (Town Constable), `CHR-002` (Herbalist/Midwife), `CRE-001` (Orchard Rootling), `FX-001` (whispering window \+ fog strips).

---

## 8\. Textures, Materials, Draw Calls & Rights Hygiene

### Draw-Call Optimization (Highest-Impact Android Win)

- **Current bottleneck:** Batch 001 splits just 3,540 triangles across **64 separate material primitives** (`SAL_Meetinghouse.glb` alone uses 10 flat-color materials for 542 tris).  
- **Target pipeline:** Bake all shared opaque flat colors (`MAT_Wood_Dark`, `MAT_Wood_AshBrown`, `MAT_Wood_Weathered`, `MAT_Fieldstone`, `MAT_Plaster_Gray`, `MAT_Roof_Slate`, `MAT_Iron_Rusted`, `MAT_Gravestone`, `MAT_Paper_Old`, `MAT_Wax_Red`) into **one shared `128×128` or `256×256` nearest-neighbor palette atlas** (with vertex colors for weathering/grime).  
- **Emissive isolation:** Keep supernatural/light accents (`MAT_Flame_Sickly`, `emissiveFactor: [0.264, 0.840, 0.384]`, lit windows) in one dedicated lightweight emissive material so pulsing effects do not break static batching.  
- **Texture sizing:** `64–128 px` for small props, `128–256 px` shared atlases for building kits; nearest-neighbor filtering; pick one consistent resolution tier from `SBS - Horror Texture Pack` (`128` or `256`) rather than mixing all three.

### Licensing & Provenance Gate

- **Do not treat `legalcode.txt` as blanket CC0 clearance** for the 65 source archives (\~3.70 GB).  
- **Imersa Studios free packs** (`Small Town`, `Slasher Forest`, `Abandoned Hospital`): Permitted in packaged commercial games, **prohibited** for standalone redistribution and AI training.  
- **Unverified archives (`URBAN.zip`, `FREEPSXUI.zip`, `Classic 64` v0.3–0.6, etc.):** Keep in staging until each archive's README/license is audited and logged in `Salem Witchcraft RPG - Asset Catalog`.  
- **Map & reference rights:** Never scrape or store Google Street View imagery; never reproduce copyrighted floorplans without documented permission; retain OSM/City of Salem/MassGIS attribution in all exports.

---

## 9\. Recommended Next Sprint Across Agents

1. **GIS / Data Agent:** Freeze an `EPSG:26986` municipal extract (`Building Footprints`, `SalemRoads`, `Street Trees`, `Parks`), generate `world_manifest.json` \+ `256 m` cells, and add polygon geometry export to `Salem_City_Map_Prototype.html`.  
2. **Web Prototype Agent (ChatGPT Sites):** Add `64 m` spatial-cell frustum culling, circle-vs-segment sliding collision, and a collapsible HUD drawer to `dist/game.js`, then deploy to `salem-site-atlas-game` preserving owner-only access.  
3. **3D Asset / Godot Agent:** Consolidate Batch 001 v1.1 \+ 500 Shells onto a shared `128×128` palette atlas, build the 5 missing Slice 01 assets (`ENV-007`, `CHR-001`, `CHR-002`, `CRE-001`, `FX-001`), and assemble Vertical Slice 01 in Godot 4.7.2 for Android frame-time profiling.