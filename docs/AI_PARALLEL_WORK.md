# Parallel AI work on Salem Witch Game

Updated: 2026-12-09

## The collaboration model

GitHub `main` is the shared source of truth. `AI_TASK_BOARD.md` lists work lanes; GitHub Issues hold the detailed task, owner, scope, files, acceptance criteria, and dependencies. Each AI gets a bounded issue and a separate branch. A human or designated integration AI merges work after reviewing conflicts and keeping the task board and project status current.

This lets several AIs work during the same period without racing to overwrite one live folder. They can read the same `main` snapshot, work independently, and propose changes for review. Shared checkouts and direct-to-main edits are not the collaboration mechanism.

## Suggested work lanes

| Lane | Owns | Can work in parallel with | Contract |
| --- | --- | --- | --- |
| Salem map and data | `tools/`, `dist/data/salem/`, `docs/map/` | RPG data, asset catalog | Preserve metre scale, projection origin, stable GIS IDs, source/date/confidence metadata. |
| Browser renderer | `dist/game.js`, `dist/index.html` | map data, RPG design | Consume the published map schema; keep the existing preview functional and label estimated geometry honestly. |
| RPG and NPC design | `gameplay/`, `data/rpg/`, RPG docs | map data, asset catalog | Define engine-neutral schemas and schedules; do not make unreviewed edits to the renderer. |
| Native Android/PC runtime | `runtime/` and a later engine-specific subtree | map data, RPG design | First settle the engine/runtime issue. Keep data contracts shared; avoid simultaneous engine spikes in one directory. |
| 3D asset pipeline | `assets/`, `tools/assets/`, asset docs | map data, RPG data | Prefer modular, optimized 3D assets; record provenance and reuse rights; link building instances to stable map IDs. |

The lanes are starting boundaries, not permission to duplicate work. A task touching two lanes should be split into an agreed schema/interface first, then separately implemented.

## Issue template for a parallel task

```text
Owner / AI:
Goal:
Files this task owns:
Files it must not edit:
Inputs and dependencies:
Acceptance criteria:
Data or asset sources:
Branch:

Before coding: read AGENTS.md, docs/STATUS.md, and the relevant schema/source notes.
After coding: open a PR, update this issue, and record verification actually performed.
```

## Branch and merge sequence

1. Read `AI_TASK_BOARD.md`, check open Issues and PRs, claim one lane, and record its owner/branch there. Check file ownership against other active work.
2. Start from the newest `main`, create `ai/<worker>/<issue>-<topic>`, and make small commits.
3. If `main` moves, merge or rebase it into the task branch and resolve conflicts in the branch. Never force-push over another worker's branch.
4. Open a PR to `main`; link the issue and note changed files, source/date, compatibility effects, and anything not verified.
5. Integration owner reviews for overlap, shared schema changes, Android/desktop constraints, and preview impact, then merges.
6. If the merged work changes `dist/`, mirror those files into the existing owner-only Site source and publish it. Record both source and deployment commits in `docs/STATUS.md` and the Drive activity log.

## Shared files that need coordination

- `AGENTS.md`, this workflow, and `docs/STATUS.md`: integration owner edits only.
- `dist/game.js`: single renderer lane; coordinate changes through one issue/PR at a time.
- `dist/data/salem/manifest.json` and generated map cells: map-data lane; regenerate with project scripts rather than hand-editing derived records.
- Engine-neutral schemas: propose changes in a separate PR and merge them before dependent implementations.

## Practical setup for different AI products

Give each AI the repository URL, one issue URL, and the instruction to follow `AGENTS.md`, create its own branch, and open a PR. If an AI cannot push branches, it can return a patch or commit for a user/integration AI to apply. Do not share account credentials between AIs. Review repository permissions and protect `main` in GitHub settings so contributors cannot bypass pull requests.
