# Salem 3D Walk — playable WebGL snapshot (2026-12-09)

**Status:** uploaded as the latest user-supplied playable build archive. This GitHub commit records the release source and its verified archive reference. The archive's 42 constituent files have **not yet** been committed individually to this GitHub repository.

## Canonical snapshot

- Archive: [Salem_3D_Walk_Playable_2026-12-09.zip](https://drive.google.com/file/d/1uxRYRJHCRIsL0pxnmFFlztaBYF0T8tsG/view)
- Google Drive workspace: [Salem Witch Game](https://drive.google.com/drive/folders/1ZMkdtHCuFDzaGGfzeGI-aVHBEK55Wmiz)
- Original upload filename: `Salem 3D Walk.zip`
- SHA-256: `ea41911dd4e0b2a0cbbca8cb0f4fa8d4b09551d607332abe9c887eac6ac9d769`
- ZIP size: 7,631,316 bytes, containing 42 files.

## Bundle layout

- `index.html` — browser entry point / player HUD and controls.
- `main.js` — Three.js scene, streaming, camera, walking and collisions.
- `meshes.js` — city geometry/materials.
- `data.js` — renderer-independent spatial data loader.
- `chunk-shim.js` — routes cell requests to 4×4 chunk JSON files.
- `vendor/` — bundled Three.js browser modules and license.
- `data/salem/` — geographic manifest, boundary, README and 34? chunk-group JSON files.

**Note:** The existing `dist/` folder in this repository is an earlier Canvas renderer and is intentionally preserved until the complete new WebGL bundle is integrated and smoke-tested. Do not confuse this archive with the older published Site preview.

## Local launch

1. Download and extract the ZIP, keeping its directory structure.
2. Start an HTTP server in the extracted root directory, e.g. `python -m http.server 8000`.
3. Open `http://localhost:8000/` in a desktop or mobile browser on the same network. Opening `index.html` as a `file://` URL may block module imports or map fetches.

## Next integration step

Import **all** files from the ZIP into a distinct `webgl/` directory (or a reviewed replacement for `dist/`) on a feature branch, then verify chunk loading, camera movement, phone controls, collision, and Three.js licensing before switching the hosted build. Continue using PRs for parallel AI contributions; preserve repository history and owner-only published preview settings.

## Geographic accuracy

The archive's geographic README reports public Salem building footprints, road features, trees, parks, municipal boundary and locally chunked data. Its roofs, façades and estimated heights are *procedural*, not surveyed individual 3D models.
