# Salem Witchcraft Game — Live Work Log

**Purpose:** Keep a concise, dated record of project work, decisions, changed files, and known follow-ups. Add a new entry whenever project files or plans are changed.

## 2026-12-09 — Street-view field capture app repair

### Goal
Improve the phone-first Salem capture planner after the mobile screenshot showed an oversized setup panel and a raw parsing error: `Unexpected token '<' ... is not valid JSON`.

### Changes made
- Reworked the first setup card so the main **Build / refresh Salem 12×12 plan** action and heading control are immediately visible; manual target entry and CSV import are tucked into a collapsed section.
- Kept the Salem-wide 12×12 index, building targets, three directional viewing links per building, road/sky grid tasks, local queue, and ZIP/JSON export workflow.
- Changed the OpenStreetMap/Overpass response handling to read response text before parsing. XML/HTML error bodies, HTTP errors, rate limits, timeouts, malformed responses, and Overpass `remark` messages now become readable notices instead of an uncaught JSON parse error.
- Simplified the Overpass query and added a fallback endpoint. If public map services are busy, the app should explain that and retain the CSV import route.
- Kept Google Street View as an interactive viewing link only. The app does not save Google imagery; exported image slots are for photos the user takes or is authorized to use.

### Files
- `Salem_Street_View_Field_Capture.html` — updated mobile interface and Overpass error handling.
- This file — project activity log, to be updated after each meaningful project change.

### Current limits / follow-up
- The 12×12 cells span the mapped municipal boundary rectangle; boundary-edge cells can include space outside Salem. Compare mapped results with the project building index.
- OpenStreetMap completeness and Overpass availability vary. CSV import is the manual fallback.
- Building coordinates are map reference points; confirm façade direction and building dimensions using sources the project is permitted to use.
- No test run was requested; this change was reviewed by inspecting the source.

### Project direction
The capture planner supports the larger Salem 1:1 walkable-world project by organizing building and street references, metadata, and user-authorized photos for later custom modeling. The intended runtime remains a phone-openable HTML tool; model creation and game integration are later workflow stages.

### Sync record
- Updated app saved to Salem project Drive folder: https://drive.google.com/file/d/1geTPpKeWJT403blDwYEFybuRfmy9jMp7/view?usp=drivesdk
- ChatGPT Library source advanced to version 2.

## 2026-12-09 — Connect the capture queue to Salem Site Atlas

### Goal
Use the project’s City GIS building index as the higher-quality source for capture targets, while retaining the automatic OpenStreetMap grid as a rough fallback.

### Changes made
- The CSV importer now accepts the Salem Site Atlas visible-area export fields: `FeatureID`, `FeatureType`, `DisplayName`, `CenterLat_WGS84`, and `CenterLon_WGS84`.
- Imported rows retain source feature/layer IDs, address, parcel ID, and geometry type. Mixed exports skip non-building rows and invalid/blank coordinates; repeated source IDs merge into the existing queue record.
- ZIP `manifest.csv` and `models.csv` now carry source provenance alongside the capture target, coordinates, model status, and directional viewing links.
- The interface labels the automatic 12×12 OSM plan as a draft and explains that City GIS map-index exports cover only the current visible area.
- ZIP notes distinguish center-point exports from actual building footprint geometry and remind users to retain provider attribution and reuse limits.

### Source review
- Reviewed the Salem map-layer index and 1:1 production spec in Drive. The spec identifies City of Salem GIS building footprints as the primary mapped building layer; MassGIS footprints are a comparison layer.
- The Site Atlas CSV export contains representative center coordinates and source identifiers, not polygon vertices. It helps locate capture targets but is not yet a geometry export for building modeling.

### Next data milestone
Add an explicit building-footprint geometry export to Salem Site Atlas, preserving the source CRS and provider identifiers. The production pipeline will still need a frozen municipal extract, a fixed EPSG:26986 origin, and an internal BuildingID separate from provider IDs.

### Sync record — 2026-12-09
- Replaced the existing Salem Drive app file in place: https://drive.google.com/file/d/1geTPpKeWJT403blDwYEFybuRfmy9jMp7/view?usp=drivesdk
- ChatGPT Library source advanced to version 3.

## 2026-12-09 — Align playable Site movement with 1:1 scale

### Source of truth and access
- Followed the Site handoff: the playable app source is the Site-bound `main` repository; Drive remains the home for map references and project notes.
- Inspected Site access before editing. The Site remains custom owner-only with the owner as its sole allowed viewer; its audience was not changed.
- Opened the latest repository source at baseline commit `42a5eb4b0a331b732f25724ec428951f7841e7c4`. The initial workflow attempt from the populated scratch directory did not alter source; the repository opened successfully from a clean checkout.

### Playable app changes
- Changed movement from 4.2 m/s walking and 10 m/s running to the project spec's 1.35 m/s walk and 2.7 m/s jog.
- Updated the on-screen guide and help text; at those speeds a 1 km route takes roughly 12 minutes walking or 6 minutes jogging.
- Added a 0.32 m clearance around building footprint edges and independent X/Z collision resolution, so the player can slide along walls while retaining meter-scale collision.
- Heights, roof forms, and façade details remain procedural estimates. The published world is still the downtown test area, not full-city coverage.

### Salem City Map and Index export
- Updated `Salem_City_Map_Prototype.html` in the Drive map/index folder with an **Export footprint JSON** action.
- The export preserves City GIS / MassGIS source polygon ring geometry, source feature/layer IDs, selected attributes, WGS84 coordinate declaration, and current map extent. It does not convert rings or invent permanent game BuildingIDs.
- Export is limited to the currently queried viewport; zoom in and export overlapping areas when a layer reaches its 1,000-record response limit. The existing CSV remains the center-point task import.

### Site publish record
- Source commit pushed to `main`: `df2f87d79d428ce9e0748601f132c478896b3500`.
- Published Site version: **2** (`appgprj_6b199f801d4c8191aa5a0b75b81dc995~appgver_b8e4c489e8808191b6d9caca99601945`).
- Deployment `appgdep_6b19a8fb1fe4819199ffff1b1cef7010` succeeded at https://salem-site-atlas-game.mailyisthebest.chatgpt.site/.
- No credential was written to project files. The static source was reviewed and packaged from the pushed commit; no tests or browser QA were run.

### Next production milestone
Reconcile and deduplicate the exported source footprints, reproject to EPSG:26986 around a fixed Salem origin, and assign internal BuildingIDs distinct from provider IDs. Then expand the playable data from the downtown test district with streamed city cells.
## Session log — 2026-12-09: Salem models and walkable city coverage

### Scope
Kept this pass on the building models and walkable area. No survival loop, quests, inventory, or RPG systems were added.

### Playable Site changes
- Replaced the fixed downtown movement box with Salem boundary-aware movement and on-demand 256 m GIS cells. Nearby cells are prefetched and cached, and older cells are released as the player travels.
- Switched local map coordinates to a meter-based Massachusetts Mainland Lambert projection (EPSG:26986) around the existing Salem origin so the cell grid, footprints, and player movement share a consistent scale.
- Added City GIS building-footprint, street-line, street-tree, municipal-boundary, and hydrography queries. Where those optional sources return usable geometry, mapped water is shown and blocks movement, trees are placed from the tree inventory, and the municipal boundary limits walking. Failed optional layers can fall back to procedural props; if building and road GIS are unavailable, the prototype displays its sample district.
- Kept building shells attached to their GIS footprint outlines. Building height/story fields are used when usable source attributes exist; otherwise the estimate stays procedural. Added footprint-derived building forms, roof variation aligned to the outline, a nearest-road frontage with doors and window rhythms, and closer-range façade detail with simpler distant shells for phone rendering.
- Expanded the city atlas so it opens at a city-scale view, shows the currently loaded GIS features, and lets the player select a walkable point in another Salem cell.
- Updated the on-screen copy to distinguish mapped geometry from generated estimates and to explain cell streaming.

### Accuracy limits
The renderer is still a lightweight Canvas 2D low-poly scene, not a full Bethesda or Resident Evil 3D engine. Salem footprints and mapped layers ground the streets and shells, but many heights, roofs, materials, façades, lamps, and vehicles are estimates. Public GIS layer availability and completeness can change. No new image export, custom 3D asset import, interiors, or survival gameplay was added in this pass.

### Site publish record
- Source commit pushed to `main`: `a50e7ba21edac83a83414b8c60fad4e79ba58ff5`.
- Published Site version: **3** (`appgprj_6b199f801d4c8191aa5a0b75b81dc995~appgver_b177d24ff0d08191a4e9e8d41e1f99dd`).
- Deployment `appgdep_6b19b13ab3708191a8a46f5f0685d7dc` succeeded at https://salem-site-atlas-game.mailyisthebest.chatgpt.site/.
- Rechecked the Site after publication: access remains custom owner-only.
- No repository credential was saved to files. No tests or browser QA were run.

### Next model/walkability milestone
Check streamed cells across Salem for gaps and alignment, then replace the remaining height and façade estimates with reviewed Salem-specific building records or surveyed model assets. Keep those estimates visibly labeled until verified.
## 2026-12-09 — corrected Site publish and shared GitHub workspace

### Site correction
The version 3 publish was superseded after final source review found a missing closing brace in the procedural roadside-prop builder. Version 4 contains the correction and simpler distant-building detail for phone performance.

- Corrected Site source commit: `5cd0c434b6bb92729eb257389bb8238eba0f5a9c`.
- Current published Site version: **4** (`appgprj_6b199f801d4c8191aa5a0b75b81dc995~appgver_429302d150588191b17b65ce9efc2045`).
- Deployment `appgdep_6b19b224237481918f3259fdbcb14c68` succeeded.
- Post-publish access check confirmed custom owner-only access.
- No tests or browser QA were run.

### Shared code repository for multiple AI collaborators
Per the user's direction, the public GitHub repository is now the shared source for collaboration: https://github.com/pagesofthetome-art/Salem-Witch-Game

- Imported the complete current app snapshot: `.openai/hosting.json`, `dist/game.js`, and `dist/index.html`.
- Added `AGENTS.md`, `CONTRIBUTING.md`, `AI_TASK_BOARD.md`, and `.github/PULL_REQUEST_TEMPLATE.md` with instructions for parallel AI work.
- Initial import commit: `c96b2f71b0e7c225ce0910a1f38905470be04509`.
- Task-board completion commit: `63f0471bcea8ccfa07afffb7819d3e03d5bc9034`.
- `main` is the reviewed baseline. Each AI takes a distinct task/branch and opens a pull request; merge one at a time. The current renderer and GIS logic share one large `dist/game.js`, so simultaneous edits to that file can conflict; the task board includes a source-module split lane.
- The repository is public. Contributors without write access can fork and open a pull request. Branch/PR rules are documented; GitHub reports `main` as unprotected, so the PR workflow is not enforced by branch protection.
- The GitHub repo is the collaboration source; the Site-bound Git repository remains the deployment mirror. GitHub commits do not publish automatically. Sync merged code to the Site mirror and use the private deployment workflow while preserving the owner-only preview.
- No repository tokens or Site credentials were written to GitHub or Drive.


### Repository settings verification correction — 2026-12-09
- The GitHub integration returned `403 Resource not accessible by integration` for the branch-protection settings endpoint. A separate read of the public `main` branch metadata subsequently returned `protected: false` and no required status checks. No branch-protection settings were changed.
- The public repository page was opened and confirmed to list the current shared files and `main` branch. Public code access does not give other contributors access to the owner-only live preview.


## 2026-12-09 — Shared GitHub branches for parallel AI game work

- Confirmed the shared public repository is https://github.com/pagesofthetome-art/Salem-Witch-Game and its current reviewed `main` is `63f0471bcea8ccfa07afffb7819d3e03d5bc9034`.
- Verified five topic branches exist from the current baseline: `ai/building-records`, `ai/building-models`, `ai/city-walkability`, `ai/mobile-performance`, and `ai/renderer-modules`.
- Confirmed the repo already contains `AGENTS.md`, `CONTRIBUTING.md`, and `AI_TASK_BOARD.md` with branch, pull-request, task ownership, and sequential merge guidance. The renderer is concentrated in `dist/game.js`, so one coding lane should edit it at a time until modularized.
- Refreshed the Claude transfer folder source snapshot from GitHub main: `.openai/hosting.json`, `dist/index.html`, and `dist/game.js`. Current source blob SHAs: `fc08ea3a62f06caeea477f70b152c4a76d31d88d`, `080ab62bf61dfe899a85a169c183d6d733ab2169`, and `9b749f3972b075ec5e63f1d9afaa47c4d385d847`, respectively.
- Updated the AI handoff and Claude start note with the GitHub source, current baseline, ready branches, write-access requirement, monolithic-file conflict limit, and Site deployment-mirror workflow.
- No new game code commit or Site deployment was made in this session. The current Site remains version 4 and owner-only; GitHub changes do not auto-publish.
- Public read access does not give another AI write access. Each collaborator needs an authorized GitHub connection with repository write permission, or must fork and open a pull request. No credentials were shared.



## 2026-12-09 — Bring ready branches up to the newest shared baseline

- During setup, GitHub `main` advanced from `63f0471bcea8ccfa07afffb7819d3e03d5bc9034` to `dc5059bc57edca229d19974e1fd9bbd0770e38d2` in commit “Add Salem citywide map and multi-AI project notes.” The new commit adds a citywide `dist/data/salem/` map-data set and an AI work-issue template.
- All five ready branches were verified to contain no unique commits, then fast-forwarded without force from the earlier baseline to current `main`. Each branch now compares identical to `main` at `dc5059bc57edca229d19974e1fd9bbd0770e38d2`.
- Refreshed the Claude Drive folder’s three core snapshots from that exact commit. Blob SHAs: `fc08ea3a62f06caeea477f70b152c4a76d31d88d` (`.openai/hosting.json`), `589957ed9ae5023ceeb4305979463ac4ac65a4f1` (`dist/index.html`), and `4bb7e6048ccb8eb85d0ec056e4f68da9c982a5c1` (`dist/game.js`).
- The Drive transfer folder is not a full repository clone; GitHub is the complete source, including the added citywide map data. Updated the handoff to say so.
- Updated the parallel-work notes with the current main commit and confirmed the five lanes are ready. No game-code change or Site deployment was made by this session. The Site remains owner-only at version 4; publishing still requires a deliberate sync after a pull request merges.


## 2026-12-09 — Citywide Salem map and shared AI workflow

- Published the cell-streamed citywide GIS snapshot with 11,474 building roofprints, 2,340 road features, 5,497 mapped street-tree points, 45 park/open-space polygons, and 310 cells. The renderer uses a local 1 m scale. Heights and façades remain estimates where measurements are missing; this is not a verified complete 3D survey.
- Updated the app to load bundled Salem map cells and mapped parks while retaining the current playable preview and its existing Sites project. Pushed the shared source to GitHub. Current integration commit after merged task-board PR #6: `c436bb46880ea61003a7cffde5be3a732c01a736`.
- Opened five GitHub work issues: #1 renderer modularization, #2 Drive 3D asset catalog, #3 Android/desktop runtime decision, #4 future NPC/RPG data contract, and #5 map snapshot coverage audit. The task board links these lanes. Contributors work on separate branches and propose changes with PRs.
- Synced the source to the existing Sites deployment mirror and published version 5 from commit `17cfaa39a6a7efd0acb727fedcee85cebb291c7e`. The live preview remains at https://salem-site-atlas-game.mailyisthebest.chatgpt.site/ . Access readback showed public, so the Site was restored to custom owner-only access and verified before deployment.
- The browser renderer is still Canvas 2D. The active target is now a stronger real-time 3D renderer with Xbox-era mesh, texture, and lighting quality for Android and PC. That renderer has not yet been built; the immediate next step is a small playable 3D block and a performance check before widening the city.
- GitHub reports `main` as not protected. The instructions require PRs, but an owner still needs to enable branch protection in GitHub settings to enforce that policy.

## 2026-12-09 — Repeatable onboarding for parallel AI contributors

- Added `docs/AI_ONBOARDING.md` with the cross-platform project status, work-lane boundaries, a copyable assignment prompt for another AI, and the branch/PR handoff. It explains that separate branches and isolated workspaces allow concurrent work, while edits to shared files still need coordination.
- Added GitHub issue and pull request templates so each worker states its scope, owned files, data/asset provenance, Android/desktop impact, and only the checks actually performed.
- Linked the guide from `README.md` and `CONTRIBUTING.md`; updated `AGENTS.md` to point new contributors to it and refreshed the Site handoff to published version 5.
- Created collaboration issue #7 and merged PR #8. GitHub main is now commit `1bd8843b3e83a64c05b9564f4f4bd086d2d74ca1`; issue #7 is closed.
- Clarified that the current game runs in Android and desktop browsers. It is not yet a native APK or Windows executable.
- Confirmed GitHub still reports `main` as unprotected and no rulesets are configured. The owner must enable a main-branch rule requiring pull requests; the available GitHub connection cannot change repository administration settings.
- No game runtime code was changed in this session.

## 2026-12-09 — Salem 3D Walk snapshot published

- Matched the attached `Salem 3D Walk(1).zip` to the Drive archive `Salem_3D_Walk_Playable_2026-12-09.zip` by SHA-256: `ea41911dd4e0b2a0cbbca8cb0f4fa8d4b09551d607332abe9c887eac6ac9d769` (7,631,316 bytes; 42 files).
- The archive was already in the Salem Witch Game Drive folder. GitHub now includes its renderer source under `dist/3d/`; PR #12 merged at renderer commit `52000211c2d7b762dc307d887cc139f094ef88f6`. Follow-up docs PR #13 merged at main commit `3c8e3534c6fd85e340d50152d70603f0d6c9d624`.
- Published the WebGL page at https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/ as Site version 6. Deployment succeeded from Site-mirror commit `f34c1f3438aff590a8e9946bb4f91783f4f353f3`, deployment ID `appgdep_6b19c67d5c0081919e9501f6d855743a`. The root Canvas fallback remains. Access stayed custom owner-only.
- Added `docs/CURRENT_PLAYABLE_HANDOFF.md` and updated the task board, playable-build note, and status page with the canonical archive and concurrent AI lanes.
- The Claude-authored renderer core is integrated. Its separate terrain-data PR #10 remains open with 609 files and a dirty merge state; review/split that work separately.
- No browser playtest was performed. The Sites deployment status succeeded. Building heights, roofs, façade details, windows, and tree shapes remain estimates.


## 2026-12-09 — Live mesh-budget HUD and shared handoff update

### Goal
Make the 3D renderer's live geometry cost visible while keeping the current work focused on Salem models and walkable coverage.

### Changes
- Added a compact lower-left HUD line for the latest frame's submitted triangle and draw-call totals in the Three.js route.
- Kept the existing building/cell/FPS line, and documented that these are renderer-wide submitted totals, not unique per-building polygon counts or visible-pixel counts.
- Updated repository status, cross-platform, contributor, renderer, and playable-build notes to distinguish the deployed version 6 renderer from the HUD follow-up.
- The Drive AI handoff and Claude start note now point to the current GitHub baseline, the private version 6 routes, and the HUD PR.

### GitHub record
- Latest reviewed `main` at the start of this change: `3c8e3534c6fd85e340d50152d70603f0d6c9d624`.
- Feature branch: `ai/xbox-era-webgl-renderer-20261209`.
- HUD commit: `4afafdd11b4986794c59653b39e71c60783bbdbf`.
- Handoff/task-board follow-up commit: `da9ab26598f35272ce34150ff6f790fa205ffd51`.
- Ready-for-review PR #14: https://github.com/pagesofthetome-art/Salem-Witch-Game/pull/14

### Playable Site status and limits
- The currently published 3D route remains https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/ on Site version 6, mirror commit `f34c1f3438aff590a8e9946bb4f91783f4f353f3`, deployment `appgdep_6b19c67d5c0081919e9501f6d855743a`.
- The Site is still owner-only. This session did not merge the PR or deploy the HUD change.
- No tests, browser smoke test, visual review, or Android/desktop profiling were run.
- Building roofs, heights, façades, windows, and tree shapes remain estimates unless supported by mapped source data. The triangle HUD reports frame totals, not a verified per-building mesh budget.

## 2026-12-10 — Salem frontage lane (Chimera)

### Scope and output
Implemented four footprint-keyed procedural frontages in `dist/3d/frontages.js`: Essex block 4779, 260/262 Essex 4576, 270 Essex 2189, and the 6 High Street service edge 7641. Added `dist/data/salem/frontages/evidence_index.json` with footprint areas, address-point matches, Street View media IDs, confidence, and pending review flags. Task board updated for `ai/building-frontages` / PR #17.

### Measured and estimated
City GIS footprint rings and area fields are measured plan geometry. Building heights, parapets, rear/side elevations and procedural façade details are estimates. Photos support visible street-facing cues only; three scene-level candidates (1498, 3171, 7800) remain on the generic renderer pending exact photo-to-parcel confirmation. No reference-image pixels, business names, logos or readable sign text were included.

### Runtime and review
The module uses four shared 512×512 canvas maps, Lambert materials, per-cell geometry merges and existing `square.js` helpers. Four base maps occupy about 4 MiB, approximately 5.3 MiB with a full mip chain before browser-specific allocation. No runtime tests, desktop/phone profiling, visual game review or single-file build were run. Draft PR #17 is open for review. Galaxy S25 follow-up: inspect the 244–256 Essex block, 261/270 Essex façades, side/rear estimates, roof silhouette, collision and frame pacing in Low and High.

## 2026-12-10 — Character integration lane (Chimera)

### Scope and output
Ported the modular V04 character system onto main at ed51e86 on branch ai/characters-integration. Opened draft PR #18 and prepared the change-only hand-back ZIP. Added the GLB player/NPC layer, Low Lambert and Medium/High authored material paths, Sky registration/cleanup, stable per-route NPC variation, and strict sidewalk/plaza validation. First-person remains the default; the current movement and input systems remain intact.

### Measured and estimated
The existing GIS road, sidewalk, water, terrain, and boundary data drive NPC route eligibility. Character palette, scale, gait, and pause variation are procedural values. The current four-clip GLB has two material primitives, totals 13,744 triangles per instance, and has no skin textures.

### Runtime and review
Node module checks and a runtime harness passed: actual GLB load, Low Lambert, Medium/High PBR/map retention, counts of 10/16/22, sidewalk-only movement, and material unregister/disposal. The single-file build passed using cached esbuild 0.28.2. The cloud browser returned HTTP 401 (Missing or invalid bearer token) for both local preview hostnames, so desktop/Pixel 7 controls, visual weather review, browser console, FPS, and real Galaxy S25 behavior remain unverified.

### Follow-up
Owner should check the S25 checklist in PR #18, including Riley Memorial Plaza and downtown sidewalks, day/night and rain, quality-tier density, 8-way stick, sprint tap/hold/idle-off, and gamepad. Lifelike face morphs, eye/teeth detail, custom skin textures, fitted apparel, and human-base v2 remain later work after this integration seam is reviewed.

## 2026-12-11 — AI3 Round 2 buildings and facades

- Branch: `ai/r2-buildings-facades`; review PR: https://github.com/pagesofthetome-art/Salem-Witch-Game/pull/19, targeting `claude/eager-bardeen-dom8s4`.
- Added a generic geometry-driven building-family kit, shared procedural brick/siding/window atlases, calibrated brick scale and red-brown palette, shared night-window glow, and updates to existing frontage IDs 4779, 4576, 2189, and 7641. Candidate IDs 1498, 3171, and 7800 remain pending due to uncertain capture-to-footprint matches.
- Updated the AI task board to Review — PR #19. Created `CHIMERA_SALEM_BUILDINGS_FACADES_CODE_ACCESS_R2_2026-12-11.zip` with the four changed files, unified patch, and manager review guide.
- Validation: JavaScript syntax checks and evidence JSON parsing passed. The single-file build could not run because `esbuild` is unavailable; the local preview endpoint refused the connection. No live browser/S25 visual checks, images, or performance numbers are claimed.
- Provenance: Drive captures are style/context references only. No reference pixels, screenshots, GLBs, business names, or logos are in the patch or handoff.


## 2026-12-11 — AI2 Round 2 trees, props and pedestrian paving

- Branch: `ai/r2-trees-props`; draft review PR #20 targets `claude/eager-bardeen-dom8s4` while combined-build PR #15 remains open. The five changed-file baselines match PR #15 head `bb0bd675e3e7a692c16a9071eda15d176b8fe25d`.
- Added five procedural tree crown families at High/Medium, a lightweight Low fallback with mapped-footprint suppression, downtown-batched sidewalk props, and strict visible-sidewalk plus obstacle-clearance checks for pedestrians.
- 49-cell audit: 2,449 tree records; 739 carriageway points removed by the existing road filter; 60 points inside building footprints suppressed; 1,650 tree points remain. Prop posts: 254 High / 56 Low; none failed the sidewalk index test.
- Geometry budget estimates (not live renderer stats): High +63,883 triangles / +25 calls; Low +4,215 triangles / +5 calls. Existing PR #15 baselines were 884k/243 High and 191k/86 Low.
- JavaScript syntax checks pass; patch dry-run succeeds against the bundled baseline. Browser launch, match shots, browser-console/weather/phone checks, actual renderer.info.render counts, and the single-file build remain unverified because no usable Chromium/esbuild was available.
- No reference images, external packs, new binary assets, textures, or shader programs were included. Change-only package: `CHIMERA_SALEM_R2_AI2_TREES_PROPS_CODE_ACCESS_2026-12-11.zip`.

## 2026-12-10 — Camera Pics organization and field-photo telemetry

- Moved all 593 root JPEGs into the 13 destination folders: 592 by verified timestamp windows and `20261210_122359.jpg` into `Non-Street & Unidentified` because its timestamp falls outside those windows. The Camera Pics root now has zero JPEGs.
- Updated `Salem_Street_View_Field_Capture.html` in Drive. It now has an opt-in GPS and compass control; records capture time, GPS provenance and available device orientation; queries a nearby MassGIS `STRUCT_ID` candidate; and exports each personal photo with a paired JSON telemetry sidecar. The manifest and model-registry CSVs include the MassGIS candidate ID and distance.
- Limits: live sensors require browser permission; GPS falls back to task coordinates with its source labeled; DeviceOrientation beta is a device-tilt estimate, not calibrated camera pitch. The MassGIS result is a candidate because the layer includes roofprints and footprints. No live browser, Android, or MassGIS query check was run. Next: review the unmatched photo, then continue Mapillary ingestion, image processing, and renderer binding. Source: [MassGIS Building Structures](https://www.mass.gov/info-details/massgis-data-building-structures-2-d).

## 2026-12-11 — Tree detail V7 review handoff

- Opened [PR #21: Trees V7 compact detail prototypes and foliage atlases](https://github.com/pagesofthetome-art/Salem-Witch-Game/pull/21) from `ai/trees-v7`, based on `claude/eager-bardeen-dom8s4` at `6724f3deef4c593eefb547c8984ef1295a69ffab`. The task board now marks the tree-detail lane for review.
- Kept the round-2 `buildTreeKit` seam, building-footprint suppression, merged-cell path, and built-in Low fallback. Added 45 GIS label profiles, 15 deterministic silhouette variants, near/mid/far prototype helpers, dynamic-distance selection thresholds, species/family leaf atlases, transmission-aware foliage scatter, and five eight-view far impostor atlases.
- Prototype measurement across 11 architecture families × 15 variants: maximum counts are 13,210 near / 1,246 mid / 2 far triangles, within the per-tree ceilings. All 45 catalog labels resolve. The measurement is code-level prototype data, not full-scene renderer data.
- Added 29 licensed raster assets. Palmate/lobed/oval cards and five impostors were baked from internal offline hero specimens; compound/heart/needle/fan/narrow are original procedural atlas art. Hero GLBs, Blender renders, and vendored Three.js files are excluded from the repository.
- GIS positions and `common_name` labels are measured inputs. Crown size, dimensions, branch shapes, architecture for unresolved labels, and silhouettes are procedural estimates. Full texture texels are estimated at 30.5 MiB before mipmaps / 40.7 MiB with a full mip chain; this is not measured renderer allocation.
- Camera-distance `InstancedMesh` buckets are not connected to the active city yet; the maintainer owns that scene/camera integration. Integrated Low/Medium/High scene metrics, device/browser performance, and requested in-game screenshots remain pending maintainer review. No `sky.js` change was made; the PR requests a `sky.season` or day-of-year value for uniform integration.
- Syntax checks and `node dist/3d/tools/measure_tree_detail_v7.mjs` pass. Blender 4.3.2 completed the atlas and impostor rebake. The integrated browser scene was not run.
