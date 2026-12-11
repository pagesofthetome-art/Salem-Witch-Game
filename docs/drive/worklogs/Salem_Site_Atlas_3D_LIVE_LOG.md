# Salem Site Atlas 3D — Live Activity Log

**Last updated:** 2026-12-09 (America/New_York)  
**Purpose:** Running record of setup, design, implementation, verification, and publishing work for the Salem browser-game prototype. Continue updating this file as the project changes. Do not place credentials or private user data here.

## Current state

- Current published Site version 6 includes the owner-only 3D route at https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/; the root remains the Canvas fallback.
- The Salem Drive quick-access folder and its public-computer guide are in place.
- The Salem Site Atlas 3D Site has been published successfully with owner-only access.
- The published URL opens a ChatGPT sign-in gate when not signed in; use the ChatGPT account that owns the Site. The local preview loaded the game view and GIS atlas.

## Activity log

### 2026-12-09 — Public-computer access setup

- Created `00_AI Workflow - Public Library Quick Access` at the root of the Salem project Drive workspace.
- Added `READ FIRST - Salem AI Workflow Access`, with ChatGPT and Drive entry links, sign-in and sign-out steps, public-computer guidance, and access notes.
- Added `Open_Salem_AI_Workflow.cmd`. It only opens ChatGPT and the quick-access Drive folder in the default browser; it does not install software, change system settings, or sign in.
- Drive metadata reports anyone-with-the-link viewer access on the workspace and the quick-access folder. The links are not listed in Drive search. Anyone who receives the link can view files; editing and ChatGPT project use still require an authorized account.

### 2026-12-09 — Salem Site Atlas 3D prototype

- Created a private ChatGPT Site titled `Salem Site Atlas 3D` with slug `salem-site-atlas-game`. Site project ID: `appgprj_6b199f801d4c8191aa5a0b75b81dc995`.
- Used the existing Salem City Map and Index v0.3 as the GIS reference. The browser prototype queries public City of Salem GIS building-footprint and road services around downtown Salem, centered near 42.5195, -70.8967.
- The selected local test bounds cover roughly 0.8 km by 0.8 km. The preview loaded 680 building footprints and 230 street-line features. These counts reflect the live GIS response during preview and may change with source updates.
- Implemented a custom Canvas 2D perspective renderer that turns those real footprints into walkable low-poly building masses. The managed preview browser could not create a WebGL context, so the prototype uses a software 3D renderer that also works on browsers without WebGL.
- Added WASD movement, Shift speed, drag-to-look, touch movement buttons, first/third-person camera switching, a day/night lighting palette, procedural façade remixing, a minimap, and a Leaflet/OpenStreetMap atlas with clickable movement destinations.
- Added procedural roofs, windows, trees, streetlights, cars, and simple walking pedestrians. Building heights and façade details are estimates; they are not surveyed or verified building attributes. Collision prevents walking through footprint polygons.
- Visually reviewed the local game and atlas views. The GIS-backed renderer and map loaded; the atlas displayed the Salem street plan and building footprints. The current preview URL (`http://127.0.0.1:4173/`) is local to the build environment and is not the published Site URL. The published Site URL is recorded below.

## Next work

1. Open the published Site while signed into the ChatGPT account that owns it; the public browser view stops at the expected sign-in gate for this owner-only Site.
2. Later stages: georeference larger parts of Salem, connect unique assets to individual building IDs, improve façade matching, and plan interiors. The current prototype does not include full city coverage or interiors.

### 2026-12-09 — Preview refinement and live log

- Added this live Markdown log to the Salem quick-access Drive folder so future work can be recorded in one place.
- Confirmed that the managed browser cannot create a WebGL context. Replaced the WebGL-only preview with a custom Canvas 2D perspective renderer, so the scene can run in browsers without WebGL.
- Verified the browser preview loaded 680 City GIS building footprints and 230 street lines, and opened the interactive Salem atlas with OpenStreetMap tiles and building overlays.
- Adjusted the starting camera angle and added a low-contrast procedural paving grid to make the walkable ground easier to read. These refinements were included in the deployed Site source.

### 2026-12-09 — Private Site publication

- Synced the static Site source to its Site repository on branch `main` at commit `42a5eb4b0a331b732f25724ec428951f7841e7c4`.
- Packaged `.openai/hosting.json` and the `dist/` files for deployment.
- Published the Site privately. The Sites service returned `succeeded` for the deployment, with owner-only access confirmed immediately before publishing.
- Published Site URL: https://salem-site-atlas-game.mailyisthebest.chatgpt.site
- Opened the published URL in a browser. It displayed ChatGPT's “Sign in required” gate with a “Continue with ChatGPT” action; this is consistent with the Site's owner-only audience. No credentials were entered and no sign-in was attempted.
- The local preview remains available in the build environment and shows the interactive game and atlas; the production page itself cannot be inspected without an authenticated owner session.
- User access: open the published URL while signed into the ChatGPT account that owns the Site. The Site is not currently public to unauthenticated visitors.

### 2026-12-09 — Published URL access check

- Marked the live Site tab for the user to review. The page title was “Sign in required” and the page offered “Continue with ChatGPT.”
- Confirmed the distinction between a successful private deployment and anonymous viewing: deployment status is `succeeded`, but viewing requires the owning ChatGPT account.
- User-facing live URL: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/
- The local preview tab remained on `http://127.0.0.1:4173/` and reported no accessibility-tree change; previous preview observations showed the GIS-backed game and atlas loaded.

### 2026-12-09 — AI collaborator handoff

- Created `AI_HANDOFF_SALEM_SITE_ATLAS_3D.md` in the Salem Drive workspace to identify the playable Site, owner-only access, the Site-bound Git remote, the `main` commit branch, the current baseline commit, and the safe update/deploy workflow.
- Retrieved current repository metadata through the Sites integration. The shared handoff records only non-secret project and Git location details; no temporary repository token or credential was written to Drive.
- Included prototype limits and GIS/map references so future AI collaborators do not mistake the small downtown preview for a complete verified 1:1 city build.
- The handoff directs future collaborators to update this live activity log after each work session.

### 2026-12-09 — GitHub mirror fallback package

- User requested a private `pagesofthetome-art/salem-site-atlas` GitHub mirror and clarified that it should use the GitHub account associated with the Yu-Gi-Oh game. The connected GitHub profile is `pagesofthetome-art`; the connected repository list showed `lazarus-ai`, `Oblivion`, and `Lazarus`, with no Yu-Gi-Oh-named repository visible. Interpreted the clarification as the same account.
- Confirmed that the GitHub connector has repository read/write-content tools but does not expose repository creation or full-history Git push. No repository was created; the Sites repository was not changed.
- Confirmed the local Sites checkout is clean on `main` at `42a5eb4b0a331b732f25724ec428951f7841e7c4`. The checkout has one commit and three tracked source files: `.openai/hosting.json`, `dist/game.js`, and `dist/index.html`. A scan of these tracked files found no common GitHub, bearer, AWS, or OpenAI credential patterns.
- Created `Salem_Site_Atlas_3D_GitHub_Mirror_42a5eb4.zip` containing the exact source snapshot and a verified Git bundle with all available refs/history (one commit), plus import instructions. The bundle omits `.git/config`; no credentials were included.
- Archive SHA-256: `a3afe7ed43cf04d02edeea34e4c9fca484fa4828961e57f6f404529a928dc52f`. The ZIP is provided in the ChatGPT workspace for the user to download and add.
- Updated the AI handoff note to make clear that the GitHub mirror is not yet created and that the Sites repository remains authoritative until a mirror is verified.

### 2026-12-09 — Claude transfer preparation

- Prepared `CLAUDE_START_HERE_SALEM_WITCHCRAFT_GAME.md` with the playable preview, owner-only access note, exact current source baseline, Sites repository commit target, prototype limits, Salem Drive asset links, and a ready-to-paste Claude prompt aligned to the user's current focus on faithful models and walkable Salem.
- This transfer document distinguishes the three current web source files from the wider Salem Drive asset libraries and clarifies that Drive copies do not synchronize changes into the published Site.
- Official Claude Help Center guidance confirms that Projects can hold reference files, Google Drive can be connected and files added to a private Project, and Project uploads have a per-file limit. The user still needs to connect their Google account and choose the desired Drive files inside Claude.

### 2026-12-09 — Claude transfer source bundle staged in Drive

- Created the Drive folder `Claude Transfer - Salem Site Atlas Source` at https://drive.google.com/drive/folders/1d4yF-rtXJM5CXafvZ8g-XbbpzzRzEW7K.
- Added `CLAUDE_START_HERE_SALEM_WITCHCRAFT_GAME.md` with a ready-to-paste Claude prompt, current user scope (models and walkable Salem first), prototype limits, access notes, Git/Sites source-of-truth details, and links to the Salem map, rights index, and existing asset folders.
- Copied the complete current tracked Site source into the matching paths: `.openai/hosting.json`, `dist/index.html`, and `dist/game.js`. Verified the transfer folder and all three source-file locations through Drive readback.
- This folder contains the complete current playable web-app source, not a duplicate of the entire 3D asset library. The original assets remain in the Salem Drive workspace; the start note points Claude to them. The handoff does not create a live sync or a Claude-to-Sites publishing path.
- The user's new Claude-transfer request paused the earlier GitHub sign-in/mirror attempt. No GitHub repository was created and the Sites source remains unchanged.


### 2026-12-09 — Shared GitHub workflow and current source copies

The earlier note saying no GitHub repository had been created is superseded. The user selected https://github.com/pagesofthetome-art/Salem-Witch-Game as the shared game source. Its current `main` is `63f0471bcea8ccfa07afffb7819d3e03d5bc9034`; five parallel task branches are ready: `ai/building-records`, `ai/building-models`, `ai/city-walkability`, `ai/mobile-performance`, and `ai/renderer-modules`.

Refreshed the Claude Drive transfer folder's `.openai/hosting.json`, `dist/index.html`, and `dist/game.js` snapshots from that main commit. Updated the AI handoff and Claude start note to use the shared repo and branch/PR process. The browser game runs on Android and PC; it is not an APK or EXE. The live Site remains owner-only at version 4 and requires a deliberate sync/publish after merge. Other AIs need their own GitHub write access; otherwise they can fork and open pull requests. The large `dist/game.js` renderer should have one active coding owner until it is split into modules. No new game code commit or Site deployment was made in this session.



### 2026-12-09 — Latest main and branch alignment

GitHub main advanced to `dc5059bc57edca229d19974e1fd9bbd0770e38d2` with the citywide Salem map-data set and AI work-issue template. All five existing AI task branches had no unique commits; they were fast-forwarded without force and verified identical to current main. The Claude transfer folder now has the three core app files from this exact commit. It is a source snapshot, not a complete repository; use GitHub for the full tree, including `dist/data/salem/`. Updated both handoff notes and this activity log to point to the new baseline. The live Site remains version 4 and owner-only; no deployment occurred.

## 2026-12-09 — Salem 3D Walk live route

- Current archive: `Salem_3D_Walk_Playable_2026-12-09.zip` in the Salem Witch Game Drive folder; SHA-256 `ea41911dd4e0b2a0cbbca8cb0f4fa8d4b09551d607332abe9c887eac6ac9d769`.
- GitHub renderer source: `dist/3d/`, PR #12; project handoff: https://github.com/pagesofthetome-art/Salem-Witch-Game/blob/main/docs/CURRENT_PLAYABLE_HANDOFF.md.
- Live WebGL preview: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/ (Site version 6, owner-only). Root preview still serves the Canvas fallback.
- Claude's renderer core is integrated. PR #10 terrain expansion remains a separate, dirty 609-file change set for review.


### 2026-12-09 — Mesh HUD follow-up PR #14

- The current renderer is already integrated and published at Site version 6. Its source remains in GitHub under `dist/3d/`; shared Salem cells remain in `dist/data/salem/`.
- Opened ready-for-review PR #14 on `ai/xbox-era-webgl-renderer-20261209`, head commit `da9ab26598f35272ce34150ff6f790fa205ffd51`. It adds latest-frame triangle and draw-call counters to the lower-left HUD and updates the GitHub/Drive handoffs.
- This PR has not been merged or deployed. Site version 6, Site mirror commit `f34c1f3438aff590a8e9946bb4f91783f4f353f3`, remains the published owner-only build.
- No tests, browser smoke test, visual review, or phone/desktop performance profile were run. Heights, roofs, façades, windows, and tree forms remain estimates.
