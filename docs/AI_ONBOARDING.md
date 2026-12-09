# Onboard another AI contributor

Updated: 2026-12-09

## Shared project facts

- Canonical game-code repository: https://github.com/pagesofthetome-art/Salem-Witch-Game
- The current playable build has a Canvas route and a separate Three.js/WebGL 2 route; both are browser games for Android and desktop, not native Android APK or Windows executable releases.
- GitHub `main` is the reviewed source baseline. The playable Site is a separate deployment mirror; contributors should propose source changes through GitHub pull requests.
- The game uses Salem GIS data for mapped geometry. Building height and façade details can be estimates; label generated or inferred details clearly.
- Read `AGENTS.md`, `CONTRIBUTING.md`, `AI_TASK_BOARD.md`, and this guide before making changes.

## Give each AI one bounded task

Choose one open issue from the task board for each AI. Send the AI the repository URL, the issue URL, and the prompt below. Give each worker a unique branch and a separate checkout or workspace.

| Work lane | Main files | Can proceed in parallel? |
| --- | --- | --- |
| Map coverage and GIS audit | `tools/`, `dist/data/salem/`, `docs/map/` | Yes, separate from renderer and asset catalog work |
| Asset catalog and provenance | `assets/`, `tools/assets/`, asset documentation | Yes, separate from GIS and gameplay schema work |
| Canvas renderer | `dist/game.js`, `dist/index.html` | One active writer until its renderer is split into modules |
| WebGL 3D renderer | `dist/3d/`, shared `dist/data/salem/` | Separate modules; coordinate changes with the active HUD/renderer lane |
| Platform/runtime planning | `docs/`, issue #3 | Yes, if it stays out of renderer files |
| RPG/NPC data contracts | `gameplay/`, `data/rpg/`, issue #4 | Yes, if it stays out of renderer files |

These are ownership boundaries, not a request to create placeholder folders. If a needed directory does not exist, propose its structure in the issue or PR first. Ask the integration owner to split a task when it crosses two lanes.

## Copyable assignment prompt

```text
You are contributing to Salem Witch Game.

Repository: https://github.com/pagesofthetome-art/Salem-Witch-Game
Assigned issue: [paste one issue URL]
Your branch: ai/<your-name>/issue-<number>-<short-topic>

Read AGENTS.md, CONTRIBUTING.md, AI_TASK_BOARD.md, and docs/AI_ONBOARDING.md. Fetch the newest main and check open branches and pull requests before editing. Work only on the assigned issue and its listed files. Use your own branch and checkout; never push directly to main, overwrite another worker's branch, or edit the same owned files as another active worker.

Keep the current Android/PC browser game working. Do not describe it as a native APK or EXE. Preserve Salem map coordinates and GIS source attribution. Mark measured facts separately from estimates. Do not add secrets or ask anyone to paste tokens.

Make a focused change, commit it, and open a pull request to main that links this issue. In the PR, list changed files, data/assets and provenance, Android/desktop impact, what you actually checked, and any unresolved conflicts. Do not claim checks you did not perform.

If your GitHub connection cannot push a branch or open a PR, return a clean patch/diff and the exact base commit instead. Do not request shared credentials.
```

## How concurrent work is integrated

- Separate branches let AIs work at the same time; each contributor must use an isolated checkout so one AI cannot overwrite another's local changes.
- Keep changes small and avoid shared files. The integration owner reviews and merges pull requests into `main` one at a time, then asks remaining branches to update from the new `main`.
- Use issue comments to agree on shared data formats before separate implementations depend on them.
- Update `AI_TASK_BOARD.md` when a lane is claimed, in review, or done. The integration owner edits this shared board to avoid competing edits.
- If a worker cannot write to this repository, it can work in a fork and open a pull request, or return a patch for an authorized contributor to apply.

## Protecting the shared baseline

As of this guide's update, GitHub reports `main` as unprotected and no repository rulesets are configured. The branch/PR process is documented but is not enforced by GitHub yet. The repository owner can enable it at **Settings → Branches → Add branch protection rule**, set the branch name to `main`, and require pull requests before merging. Avoid requiring status checks until the repository has checks configured. The GitHub connection available to this project cannot change repository administration settings.

Never share GitHub passwords, access tokens, or deployment credentials between AI products.
