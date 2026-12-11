# AI Handoff — Salem Site Atlas 3D

**Updated:** 2026-12-09 (America/New_York)  
**Purpose:** Identify the current playable builds, GitHub source, Drive references, and safe collaboration workflow. This file contains no credentials.

## Current source and live builds

- Shared source: https://github.com/pagesofthetome-art/Salem-Witch-Game
- Latest reviewed `main`: `3c8e3534c6fd85e340d50152d70603f0d6c9d624`.
- Pull request #14: [Live triangle and draw-call HUD](https://github.com/pagesofthetome-art/Salem-Witch-Game/pull/14), branch `ai/xbox-era-webgl-renderer-20261209`, ready for review. It adds frame-level mesh cost counters; it is not merged or deployed.
- Published root Canvas preview: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/
- Published 3D preview: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/
- Both routes are owner-only. Open them while signed in to the ChatGPT account that owns the Site. Do not change the audience.
- Current published Site version: **6**, from deployment-mirror commit `f34c1f3438aff590a8e9946bb4f91783f4f353f3`; deployment `appgdep_6b19c67d5c0081919e9501f6d855743a`.
- The Site project ID is `appgprj_6b199f801d4c8191aa5a0b75b81dc995`. Preserve the existing Site identity.

## Shared AI workflow

- Read `AGENTS.md`, `CONTRIBUTING.md`, and `AI_TASK_BOARD.md` before taking a task.
- Claim one bounded lane, use a separate topic branch and workspace, and open a pull request to `main`. Do not push directly to `main`.
- PR #12 integrated the Three.js route at `dist/3d/`; it reads the shared GIS cells under `dist/data/salem/`.
- PR #14 owns the current HUD improvement. Avoid duplicating or editing its files without coordinating with that branch.
- PR #10 is a separate terrain-data expansion with 609 changed files and a dirty merge state. Review or split it separately; it is not part of the playable renderer.
- Each AI needs authorized GitHub write access or can work in a fork. Never share credentials.
- GitHub is the collaboration source. The Site-bound Git repository is only a deployment mirror. GitHub changes do not publish automatically.
- After a reviewed merge, prepare the exact mirror source, preserve owner-only access, and record the GitHub commit, Site version, deployment result, and URL in the live activity log.

## Salem build and model limits

- The Site root preserves the Canvas 2D fallback. The `/3d/` route uses Three.js/WebGL 2, depth-tested meshes, streamed 256 m cells, collision, keyboard/mouse/touch input, first/third-person cameras, quality presets, adaptive resolution, and procedural materials.
- The current map snapshot contains 11,474 building roofprints, 2,340 road features, 5,497 street-tree points, 45 park/open-space polygons, and 310 cells. It uses EPSG:26986 at one world unit per metre.
- Footprints, roads, mapped trees, parks, and municipal boundary are sourced GIS features. Building heights, roof forms, façade colors, windows, and many tree forms are estimates. The build is not a surveyed per-building model and has no verified interiors.
- Low quality aims for an early-2000s console visual style. No Xbox-level fidelity or Android/desktop frame-rate parity is claimed.
- The new HUD in PR #14 will show latest-frame submitted triangles and draw calls. These totals are not unique per-building polygon counts and do not measure only visible pixels.
- The current game is browser-playable on Android and desktop; it is not a native APK or EXE.

## Current work scope

Focus on Salem-specific buildings, models, map accuracy, and walkable streets. Keep RPG and survival systems out of the current milestone. Prioritize measured or rights-cleared Salem references and label generated details as estimates.

To preview the GitHub source locally, serve the repository root over HTTP and open `http://localhost:8000/dist/3d/`. ES modules and map JSON need an HTTP origin; a direct `file://` open will not work.

## Drive references

- [Salem Drive workspace](https://drive.google.com/drive/folders/1ZMkdtHCuFDzaGGfzeGI-aVHBEK55Wmiz)
- [Salem City Map and Index](https://drive.google.com/drive/folders/1Phut9nL2caYTVNF_TIfkkb4kyyjJ64Uc)
- [Original 3D Asset Library](https://drive.google.com/drive/folders/1gJxVDPj8Y40hr7CS9A3Pm7hDKzLwNgfK)
- [Claude transfer folder](https://drive.google.com/drive/folders/1d4yF-rtXJM5CXafvZ8g-XbbpzzRzEW7K)
- [Canonical Salem 3D Walk archive](https://drive.google.com/file/d/1uxRYRJHCRIsL0pxnmFFlztaBYF0T8tsG/view) — SHA-256 `ea41911dd4e0b2a0cbbca8cb0f4fa8d4b09551d607332abe9c887eac6ac9d769`.
- [Live work log](https://drive.google.com/file/d/1wkB1xvrpp4aet857iBmUL3eXTJgqgSFg/view)
- [Site activity log](https://drive.google.com/file/d/18mGJv4Sfsip7hayG68vnuiifmwfw0hN5/view)
