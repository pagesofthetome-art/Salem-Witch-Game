# Claude Start Here — Salem Witchcraft Game

**Updated:** 2026-12-09 (America/New_York)  
**Purpose:** Onboard Claude to the current Salem game, its shared source, Drive references, and work scope. This Drive transfer copy is not a live Git clone and does not publish changes.  
**Claude transfer folder:** https://drive.google.com/drive/folders/1d4yF-rtXJM5CXafvZ8g-XbbpzzRzEW7K

## Shared source and current branch

- Repository: https://github.com/pagesofthetome-art/Salem-Witch-Game
- Latest reviewed `main`: `3c8e3534c6fd85e340d50152d70603f0d6c9d624`.
- Current change for review: [PR #14 — live triangle and draw-call HUD](https://github.com/pagesofthetome-art/Salem-Witch-Game/pull/14), branch `ai/xbox-era-webgl-renderer-20261209`. Read it before starting overlapping WebGL/HUD work.
- The Three.js renderer is already integrated by PR #12 in `dist/3d/`; the shared city cells are under `dist/data/salem/`.
- PR #10 is a separate 609-file terrain expansion with a dirty merge state. Do not fold it into renderer work.
- Use a dedicated branch and pull request for each task. Check `AI_TASK_BOARD.md` and open PRs before claiming work; each AI needs its own authorized write access or can use a fork.

## User's current focus

Work on faithful Salem buildings, models, geographic accuracy, and the walkable area. Keep RPG and survival mechanics out of this phase. Use Salem-specific sources where available and label estimated building heights, roofs, façades, and window details as estimates.

## Published playable routes

- Root Canvas preview: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/
- 3D WebGL preview: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/
- The Site is custom owner-only. Use the ChatGPT account that owns it; do not change its audience.
- Current Site version: **6**, mirror commit `f34c1f3438aff590a8e9946bb4f91783f4f353f3`; deployment `appgdep_6b19c67d5c0081919e9501f6d855743a`.
- The HUD change in PR #14 has not been merged or published yet. GitHub is the collaboration source; Site updates require a separate reviewed mirror deployment.
- The browser game runs on Android and desktop browsers; it is not a native APK or Windows executable.

## Renderer, map, and accuracy

The `/3d/` route uses Three.js/WebGL 2, depth-tested cell meshes, collision, touch and keyboard/mouse controls, first/third-person cameras, quality presets, and adaptive resolution. Low quality aims at an early-2000s console style; no console fidelity or target-device frame-rate parity has been verified.

The current GIS snapshot contains 11,474 building roofprints, 2,340 roads, 5,497 street-tree points, 45 parks/open spaces, and 310 cells. It is in EPSG:26986 at one metre per world unit. The GIS shapes and mapped points do not verify model heights, façades, roofs, or interiors. No surveyed per-building 3D models or complete interiors are included.

The HUD work in PR #14 reads latest-frame triangles and draw calls from Three.js. Those totals represent submitted renderer work, not per-building polygon counts.

## Source files and run instructions

GitHub is the complete source. The three older snapshots in this Drive transfer folder—`.openai/hosting.json`, `dist/index.html`, and `dist/game.js`—are not the full current build. Fetch the latest repository before editing; the WebGL route and city cells live under `dist/3d/` and `dist/data/salem/`.

For local browser preview, serve the repository root over HTTP and open `http://localhost:8000/dist/3d/`. ES modules and JSON fetches do not work reliably when opened directly through `file://`.

## Salem Drive workspace and asset references

Connect Claude to the Google account that owns the following Drive workspace, then read the rights/index materials before reusing or redistributing assets.

- [Salem project Drive root](https://drive.google.com/drive/folders/1ZMkdtHCuFDzaGGfzeGI-aVHBEK55Wmiz)
- [00_START HERE — Index and Rights](https://drive.google.com/drive/folders/1yKGNRkNfXoPNHlNy1dHEN8NWqJSA5F9C)
- [Salem City Map and Index](https://drive.google.com/drive/folders/1Phut9nL2caYTVNF_TIfkkb4kyyjJ64Uc)
- [World — Salem Streets and Buildings](https://drive.google.com/drive/folders/1fZu5fVgNN6HWDCKzh_IFwE7jUTp8h69m)
- [Original 3D Asset Library](https://drive.google.com/drive/folders/1gJxVDPj8Y40hr7CS9A3Pm7hDKzLwNgfK)
- [World — Forest and Terrain](https://drive.google.com/drive/folders/1DClIczLPW6T-H1Mxpq4E-_nI6m1hPsaV)
- [Spaces — Interiors and Facilities](https://drive.google.com/drive/folders/1HD8rOOYwQ1AY5PnWiQXtVUr7evO_CBAr)
- [Characters and NPCs](https://drive.google.com/drive/folders/1xwPiUH8INSuWBv_ZqUDLMPhMvXf5_sFR)
- [Props — Furniture and Clutter](https://drive.google.com/drive/folders/17SwHzi53TFJ6xq79xmNKLfrR-XKKkLE7)
- [Visuals — Textures, Skyboxes and UI](https://drive.google.com/drive/folders/1yNovKpqcMLznzletn-X8J57bBXKU8-y0)
- [Combat — Weapons and First Person](https://drive.google.com/drive/folders/1GH0vc0NTyUE27BaaEsdrY3YV3jXKVTC_)
- [Mixed Packs and Prototypes](https://drive.google.com/drive/folders/1407ooikOOxsT3DPHca22ls10ZSPWnaLr)
- [Source Files and Exports](https://drive.google.com/drive/folders/1wzqpCI7i45RE3GQ5lcZWnqAOtnNI0dT3)
- [AI collaborator handoff](https://docs.google.com/document/d/1D71pkPo5O543DmYfhtQloO6TGBx9saVW/edit)
- [Live project work log](https://drive.google.com/file/d/1wkB1xvrpp4aet857iBmUL3eXTJgqgSFg/view)

## Prompt for Claude

Read this handoff, the current GitHub `main`, `AGENTS.md`, `CONTRIBUTING.md`, and `AI_TASK_BOARD.md`. Check open branches and PRs before taking one distinct task. PR #12 already integrated the Three.js renderer; PR #14 owns the live mesh HUD follow-up; PR #10 is a separate large terrain-data change. Do not duplicate those tasks.

Focus on detailed Salem models, geographic accuracy, and walkable streets. Review the Drive rights/index and Salem City Map and Index before selecting assets. Keep RPG/survival systems out of scope for now. Use an isolated branch and open a PR to `main`; do not push directly to `main`. Keep all credentials out of files. After a reviewed merge, a maintainer may sync the exact commit to the existing owner-only Site. Update the Drive work log after each project session.
