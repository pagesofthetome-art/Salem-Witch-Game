# Salem Witch Game

A browser-playable, low-poly Salem map with real GIS building footprints and walkable city-scale streaming. This project is a web game for Android and desktop browsers; it is not currently an APK or EXE.

## Shared source

This public GitHub repository is the shared collaboration source. Start with [AGENTS.md](AGENTS.md), then use a separate branch and pull request for each AI or contributor. The quick-start handoff is [docs/AI_ONBOARDING.md](docs/AI_ONBOARDING.md); detailed workflow is in [CONTRIBUTING.md](CONTRIBUTING.md), and parallel task lanes are listed in [AI_TASK_BOARD.md](AI_TASK_BOARD.md).

The Site root remains a Canvas 2D fallback in `dist/`. A separate Three.js/WebGL 2 renderer is integrated in `dist/3d/` and uses the shared GIS cells in `dist/data/salem/`. Its private 3D preview is at https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/. The Site hosting manifest is `.openai/hosting.json`; the code is static and has no compile step.

## Play

- Live preview: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/
- New WebGL preview: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/
- The preview currently uses owner-only access. Its audience is intentionally unchanged.
- Open the preview in a browser on Android or PC while signed into the owning ChatGPT account.
- The game needs an internet connection for live GIS, Leaflet, and map tiles. The code repository is public; that does not make the preview public.

## Current project scope

The active milestone is Salem-specific building models and walkable map coverage. GIS outlines, roads, municipal boundary, street trees, and mapped water ground the scene when those public layers respond. Building heights and façade details remain estimates where source measurements are missing. RPG and survival systems are future scope.

## Deployment note

The playable Site remains attached to its existing Site-bound repository and project ID. That repository is now a deployment mirror; keep the GitHub repository above as the shared collaboration source, then sync merged source to the Site mirror when publishing. Preserve the existing owner-only Site access policy. Never commit repository credentials, API tokens, or secrets.
