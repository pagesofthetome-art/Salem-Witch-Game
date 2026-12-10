# Salem Witch Game — agent handoff

Read this file before changing the game. The user wants multiple AI collaborators to work in parallel on the same Android/PC browser game.

## Source of truth

- Shared collaboration source: https://github.com/pagesofthetome-art/Salem-Witch-Game
- Default branch: `main`. Treat it as the reviewed baseline.
- Live playable preview: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/
- The preview remains owner-only. Do not change its audience.
- The Site is still bound to its original `cloudflare_artifact` repository and project ID. That repository is a deployment mirror; GitHub is the shared source for collaboration.
- Current published Site version: 5. Site mirror commit: `17cfaa39a6a7efd0acb727fedcee85cebb291c7e`.
- The current app is static HTML and JavaScript. It plays in a browser on Android and PC; it is not an APK or EXE.

## Parallel work rules

1. When onboarding an AI, give it one issue and one unique branch using [docs/AI_ONBOARDING.md](docs/AI_ONBOARDING.md). Before work, fetch the newest `main` and read this file, the task board, and the current code.
2. Give each AI/contributor a distinct task and branch, for example `ai/building-models`, `ai/city-streaming`, or `ai/mobile-performance`.
3. Keep work on topic branches. Open a pull request to `main`; do not push directly to `main`.
4. Work in parallel when tasks touch separate files or modules. The current renderer and GIS logic are concentrated in `dist/game.js`, so two AIs editing that file at once can conflict. Coordinate ownership or make a focused source-module split before parallel edits there.
5. Merge one reviewed pull request at a time. Rebase/update remaining branches from the new `main` before merging.
6. Update `AI_TASK_BOARD.md` with the assigned branch and state when taking or finishing a task. Do not have two workers claim the same lane.
7. In each pull request, identify edited files, GIS sources, which details are measured versus estimated, phone/desktop impact, what was checked, and any missing visual review.
8. Update the live Drive activity log for each work session: [Salem Witchcraft Game Work Log](https://docs.google.com/document/d/1wkB1xvrpp4aet857iBmUL3eXTJgqgSFg/edit?usp=drivesdk&ouid=113482927794021456295&rtpof=true&sd=true).

## Active scope

For the 3D route, the current lanes, single owners and phone/licence rules are in [docs/AI_DIRECTION_2026-12-10.md](docs/AI_DIRECTION_2026-12-10.md).


Focus on Salem's mapped buildings, model variety, accurate walkable streets, collision, and mobile rendering. Keep survival and RPG mechanics out of this milestone unless the user changes scope.

## Current data and renderer limits

- City footprints and street lines are source GIS geometry.
- Public municipal boundary, street-tree, and hydrography layers are queried for city extent, trees, and water when available.
- Building height/story attributes are used when present; otherwise heights and façade details are procedural estimates.
- The current renderer is lightweight Canvas 2D with projected low-poly shapes, not a full 3D engine.
- Public GIS endpoints can be unavailable or incomplete; preserve the sample fallback and do not describe estimates as surveyed facts.

## Publishing

After a GitHub pull request is merged, sync that reviewed tree to the existing Site-bound repository before publishing. Package from the exact Site-mirror commit and use the private Sites deploy workflow. Verify the Site stays owner-only and record both GitHub and Site commit/version details in the Drive log. Never copy short-lived credentials into the repo, Drive, issues, or logs.
