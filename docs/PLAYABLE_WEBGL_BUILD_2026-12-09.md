# Salem 3D Walk — playable WebGL snapshot (2026-12-09)

**Status:** The exact user-supplied archive is the canonical playable snapshot. Its renderer files are integrated in GitHub under `dist/3d/` by issue #11; the private Site deployment is being prepared at `/3d/`. The existing Canvas preview at the Site root remains available as a fallback.

## Canonical snapshot

- Archive: [Salem_3D_Walk_Playable_2026-12-09.zip](https://drive.google.com/file/d/1uxRYRJHCRIsL0pxnmFFlztaBYF0T8tsG/view)
- Google Drive workspace: [Salem Witch Game](https://drive.google.com/drive/folders/1ZMkdtHCuFDzaGGfzeGI-aVHBEK55Wmiz)
- Original upload filename: `Salem 3D Walk.zip`
- SHA-256: `ea41911dd4e0b2a0cbbca8cb0f4fa8d4b09551d607332abe9c887eac6ac9d769`
- ZIP size: 7,631,316 bytes, containing 42 files.

## GitHub integration

- Renderer and controls: `dist/3d/index.html`, `dist/3d/main.js`, `dist/3d/meshes.js`, and `dist/3d/data.js`.
- Bundled Three.js files and MIT license: `dist/3d/vendor/`.
- Salem’s 310 individual GIS cells remain shared in `dist/data/salem/`; the 3D route reads that existing manifest/data layout. The ZIP's chunk shim is for file-limited preview hosts and is not needed by the Site.
- `tools/stage_artifact.py` can generate the chunked artifact for preview hosts with file-count limits.
- The core renderer/data/vendor files were checked against the Drive ZIP; their Git blob hashes match byte-for-byte. The 3D HTML changes only the data path for the `/3d/` route.

## Live preview

- Main preview: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/
- 3D preview: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/
- Site project ID: `appgprj_6b199f801d4c8191aa5a0b75b81dc995`.
- Keep the Site owner-only. Confirm the deployed version in the current activity handoff after publication.

## Parallel AI work

- The task board and Issues #1–#5 define independent renderer, asset, platform, RPG-data, and GIS lanes.
- A Claude-authored branch contains the 3D renderer and a later, separate terrain-data expansion. The renderer core is being integrated in a focused change; the expanded terrain files remain in the separate open PR for review.
- Keep the existing Canvas code and the new `dist/3d/` route in separate ownership lanes. Use one writer per shared file, a unique branch per AI, and reviewed PRs to `main`.

## Geographic accuracy

Building footprints, street lines/widths, street-tree points, parks, and the municipal outline come from public GIS layers. Heights, roof forms, façade colours, windows, and tree forms are procedural estimates, not surveyed per-building 3D models. There are no verified property floorplans or complete interiors in this build.
