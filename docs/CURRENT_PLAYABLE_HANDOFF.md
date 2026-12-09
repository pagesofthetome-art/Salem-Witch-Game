# Salem current playable copy and AI work handoff

Updated: 2026-12-09

## Canonical playable copy

- Exact archive in Drive: [Salem_3D_Walk_Playable_2026-12-09.zip](https://drive.google.com/file/d/1uxRYRJHCRIsL0pxnmFFlztaBYF0T8tsG/view)
- Workspace folder: https://drive.google.com/drive/folders/1ZMkdtHCuFDzaGGfzeGI-aVHBEK55Wmiz
- Original upload name: `Salem 3D Walk.zip`
- SHA-256: `ea41911dd4e0b2a0cbbca8cb0f4fa8d4b09551d607332abe9c887eac6ac9d769`
- Size: 7,631,316 bytes; 42 files.
- GitHub release note: [PLAYABLE_WEBGL_BUILD_2026-12-09.md](PLAYABLE_WEBGL_BUILD_2026-12-09.md).

## Current code and preview

- GitHub source of truth: https://github.com/pagesofthetome-art/Salem-Witch-Game, branch `main`.
- Renderer source is integrated at `dist/3d/`; existing GIS cells stay at `dist/data/salem/`.
- The new route is `https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/`; the root Canvas preview remains available.
- Site project: `appgprj_6b199f801d4c8191aa5a0b75b81dc995`. Preserve its owner-only access.
- Deployment is pending until the renderer integration is merged and published. Record the resulting Site version and deployment commit here.

## Parallel AI work

| Workstream | Current record | Integration rule |
| --- | --- | --- |
| WebGL 3D renderer | Claude branch `claude/eager-bardeen-dom8s4`; renderer core is being integrated under issue #11. | Keep it separate from `dist/game.js`; use current GIS cells. |
| Terrain-cell expansion | Separate open PR #10 from the same branch; it includes hundreds of terrain JSON files and currently needs scope/conflict review. | Do not merge it as part of the renderer preview without a separate review. |
| Canvas renderer refactor | Issue #1. | One writer at a time for `dist/game.js`. |
| Asset provenance/catalog | Issue #2. | Keep source, rights, and reuse notes with each asset. |
| Android/desktop runtime decision | Issue #3. | Keep the browser build distinct from future APK/EXE packaging. |
| NPC/RPG data contract | Issue #4. | Keep schemas engine-neutral until the runtime decision. |
| Salem GIS coverage audit | Issue #5. | Keep mapped facts separate from generated estimates. |

Several AIs can work at once on distinct issues and branches. Check the task board and open PRs before assigning a lane; branch status proves the work exists, but does not prove an AI is still actively running.

## Accuracy limits

The playable world uses public Salem GIS footprints and streets. Building heights, roof forms, façade details, window layouts, and tree shapes are estimates. It does not include verified building-by-building exteriors or complete floorplans/interiors.
