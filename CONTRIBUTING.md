# Contributing with multiple AIs

## For each worker

Start with [the AI onboarding guide](docs/AI_ONBOARDING.md), which includes a copyable assignment prompt for another AI. Then:

1. Read [AGENTS.md](AGENTS.md) and inspect the latest `main`.
2. Claim one open task in [AI_TASK_BOARD.md](AI_TASK_BOARD.md).
3. Create a uniquely named branch from `main`, such as `ai/mobile-performance`.
4. Make one focused change. Commit it on that branch and open a pull request to `main`.
5. In the pull request, describe the change, the files edited, source data used, device impact, and what you actually checked.
6. Wait for the owner/maintainer to review and merge. Do not overwrite another worker's branch or push directly to `main`.

## Working at the same time

Separate branches let contributors make progress concurrently. They do not make simultaneous edits to the same file conflict-free. Until the renderer is split into smaller modules, assign only one active coding lane to `dist/game.js`; other contributors can work on `dist/index.html`, documentation, GIS reference, or separate asset/data modules. If a change overlaps another branch, fetch the new `main` and reconcile it before updating the pull request.

If you do not have push access, fork this public repository, work on a branch in your fork, and open a pull request. Never share passwords, GitHub tokens, Sites credentials, or API keys in chat or commits.
