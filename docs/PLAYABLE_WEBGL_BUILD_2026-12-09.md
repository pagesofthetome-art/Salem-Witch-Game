# Salem 3D Walk — playable WebGL snapshot (2026-12-09)

**Status:** The exact user-supplied archive is the canonical playable snapshot in Drive. Its renderer is integrated in GitHub under `dist/3d/` and published on the existing owner-only Site at `/3d/`. The Canvas preview remains available at the Site root.

## Canonical snapshot

- Archive: [Salem_3D_Walk_Playable_2026-12-09.zip](https://drive.google.com/file/d/1uxRYRJHCRIsL0pxnmFFlztaBYF0T8tsG/view)
- Google Drive workspace: [Salem Witch Game](https://drive.google.com/drive/folders/1ZMkdtHCuFDzaGGfzeGI-aVHBEK55Wmiz)
- Original upload filename: `Salem 3D Walk.zip`
- SHA-256: `ea41911dd4e0b2a0cbbca8cb0f4fa8d4b09551d607332abe9c887eac6ac9d769`
- ZIP size: 7,631,316 bytes, containing 42 files.

## GitHub integration

- Renderer and controls: `dist/3d/index.html`, `dist/3d/main.js`, `dist/3d/meshes.js`, and `dist/3d/data.js`.
- Bundled Three.js files and MIT license: `dist/3d/vendor/`.
- Salem’s 310 GIS cells remain shared in `dist/data/salem/`; the 3D route reads that manifest/data layout. The ZIP's chunk shim is for file-limited preview hosts and is not needed by the Site.
- `tools/stage_artifact.py` can create the chunked artifact for preview hosts with file-count limits.
- Renderer, mesh, data and vendor file hashes match the Drive ZIP; the HTML adapts the map path for the `/3d/` route.
- GitHub renderer commit: `52000211c2d7b762dc307d887cc139f094ef88f6`, merged by PR #12.

## Live preview

- Main preview: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/
- 3D preview: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/
- Published Site version: 6, deployment succeeded from Site-mirror commit `f34c1f3438aff590a8e9946bb4f91783f4f353f3`.
- Site project ID: `appgprj_6b199f801d4c8191aa5a0b75b81dc995`.
- Keep the Site owner-only.

## Parallel AI work

- Issues #1–#5 provide separate lanes for Canvas renderer modularization, asset provenance, runtime planning, RPG/NPC data contracts, and GIS coverage.
- The Claude-authored renderer core is integrated through PR #12.
- PR #10 remains open with 609 changed files and a dirty merge state, including a terrain-data expansion. Review that separately from the playable renderer.
- Keep the Canvas code and `dist/3d/` in separate lanes; use unique branches and PRs to `main`.

## Mesh counters follow-up

A separate branch adds the latest frame's submitted triangle and draw-call totals to the lower-left status plaque. These are Three.js renderer-wide counts, not unique per-building budgets or visible-pixel counts. The code change is pending review and has not been deployed to the current Site version 6.

## Geographic accuracy

Building footprints, road features, street-tree points, parks, and the municipal outline come from public GIS layers. Building heights, roofs, façades, windows, and tree shapes are procedural estimates, not surveyed per-building 3D models. There are no verified property floorplans or complete interiors in this build.
