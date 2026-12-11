# Salem current playable copy and AI work handoff

Updated: 2026-12-09

## Canonical playable copy

- Exact archive in Drive: [Salem_3D_Walk_Playable_2026-12-09.zip](https://drive.google.com/file/d/1uxRYRJHCRIsL0pxnmFFlztaBYF0T8tsG/view)
- Workspace folder: https://drive.google.com/drive/folders/1ZMkdtHCuFDzaGGfzeGI-aVHBEK55Wmiz
- Original upload name: `Salem 3D Walk.zip`
- SHA-256: `ea41911dd4e0b2a0cbbca8cb0f4fa8d4b09551d607332abe9c887eac6ac9d769`
- Size: 7,631,316 bytes; 42 files.
- GitHub source: https://github.com/pagesofthetome-art/Salem-Witch-Game
- Current GitHub handoff: https://github.com/pagesofthetome-art/Salem-Witch-Game/blob/main/docs/CURRENT_PLAYABLE_HANDOFF.md

The Drive ZIP is the exact playable archive. GitHub contains the renderer source under `dist/3d/` and points to the archive; the ZIP binary itself remains in Drive.

## Current code and live preview

- Renderer commit: `52000211c2d7b762dc307d887cc139f094ef88f6` (PR #12; issue #11 closed).
- Current GitHub main after the deployment handoff: `3c8e3534c6fd85e340d50152d70603f0d6c9d624` (docs PR #13).
- Shared GIS cells: `dist/data/salem/`.
- New 3D preview: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/
- Root preview remains the Canvas fallback: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/
- Published Site version: 6; deployment succeeded.
- Site-mirror source commit: `f34c1f3438aff590a8e9946bb4f91783f4f353f3`.
- Deployment ID: `appgdep_6b19c67d5c0081919e9501f6d855743a`.
- Site project ID: `appgprj_6b199f801d4c8191aa5a0b75b81dc995`; preserve its custom owner-only access policy.

## Parallel AI work

| Workstream | Current record | Integration rule |
| --- | --- | --- |
| WebGL renderer | Claude-authored renderer core integrated by PR #12. | Keep the new modules in `dist/3d/`; use the shared GIS cell schema. |
| Terrain data expansion | PR #10 remains open on `claude/eager-bardeen-dom8s4`; it currently has 609 changed files and a dirty merge state. | Rebase/split and review the terrain additions separately; do not merge the full changeset as the renderer release. |
| Canvas renderer refactor | Issue #1. | One writer at a time for `dist/game.js`. |
| Asset provenance/catalog | Issue #2. | Keep sources and reuse notes with each asset. |
| Android/desktop runtime decision | Issue #3. | The current app is browser-playable; native APK/EXE packaging is future work. |
| NPC/RPG data contract | Issue #4. | Keep schemas engine-neutral until the runtime decision. |
| Salem GIS coverage audit | Issue #5. | Keep mapped facts separate from generated estimates. |

Several AIs can contribute at once through separate issues, branches, and PRs. The task board records known work; an open branch alone cannot confirm whether an AI session is still active.

## Accuracy limits

The build uses public Salem GIS footprints, roads, street trees, parks, and municipal boundary. Building heights, roof forms, façade details, windows, and tree shapes are estimates. It does not include verified building-by-building exteriors or complete floorplans/interiors.
