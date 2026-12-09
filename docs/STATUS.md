# Salem Witch Game status

Updated: 2026-12-09

## Canonical source

- GitHub source of truth: `https://github.com/pagesofthetome-art/Salem-Witch-Game`, branch `main`.
- Playable browser preview: `https://salem-site-atlas-game.mailyisthebest.chatgpt.site/` (owner-only access).
- The Sites-bound repository remains a deployment mirror for the preview; preserve its project ID and access policy.
- Project activity log in Drive: `https://docs.google.com/document/d/1wkB1xvrpp4aet857iBmUL3eXTJgqgSFg/edit?usp=drivesdk`.

## Current build scope

The preview is a streamed Canvas 2D perspective prototype. Its building masses use Salem GIS roofprints with generated height and façade estimates. It has first/third person camera modes, touch/keyboard movement, a minimap, OSM atlas base, road and tree layers, and mapped parks/open spaces. It is not a fully meshed 3D city, does not have verified per-building exteriors or interiors, and does not yet package for Android or desktop.

The bundled map snapshot is intended to cover Salem citywide and stream local 256 m cells. Snapshot counts and limitations are documented in `dist/data/salem/README.md`.

## Runtime and coordination

The cross-platform engine choice is open. Keep shared world data and later RPG schemas engine-neutral until the vertical-slice decision is recorded. Use `AI_TASK_BOARD.md` for lane ownership and GitHub Issues plus branch/PR work as described in `docs/AI_PARALLEL_WORK.md`.

## Next work

1. Reconcile and publish the citywide static map cells in the browser preview; document snapshot provenance and limits.
2. Decide the Android/desktop runtime using the criteria in `docs/CROSS_PLATFORM_RUNTIME_DECISION.md` and build one vertical slice.
3. Define stable building, interior, NPC schedule, and route schemas before creating large per-building or NPC data sets.
4. Design a rights-reviewed modular low-poly asset pipeline and attach asset references to mapped building IDs.
5. Add preview-only map overlays for street furniture and clutter from verified/public sources, with provenance and confidence labels.
