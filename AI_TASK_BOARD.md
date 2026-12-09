# Parallel AI task board

Update this file when claiming or completing a lane. Give every worker a separate branch and avoid duplicate ownership.

| Lane | Suggested branch | State | Notes |
|---|---|---|---|
| Salem building records and measured heights | `ai/building-records` | Ready | [Map snapshot coverage issue #5](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/5); verify fields and keep unmeasured details labeled. |
| Building shell and façade variety | `ai/building-models` | Ready | Current procedural renderer is in `dist/game.js`; coordinate edits to that file. |
| City-cell coverage, water, and collision | `ai/city-walkability` | Ready | [Coverage issue #5](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/5); review boundary, 256 m cells, and water/collision behavior. |
| Mobile frame rate and controls | `ai/mobile-performance` | Ready | Queue after renderer modularization to avoid editing the same file concurrently. Check Android/desktop behavior and report device/browser. |
| Split the Canvas renderer into maintainable modules | `ai/renderer-modules` | Ready | [Renderer modularization issue #1](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/1); separate follow-up from the new WebGL route. |
| WebGL 3D renderer from the current playable archive | `integration/webgl-preview-20261209` | Done — PR #12 | Live at [the private 3D preview](https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/) on Site version 6; uses shared cells in `dist/data/salem/`. |
| Live mesh-budget HUD | `ai/xbox-era-webgl-renderer-20261209` | Active — @Chimera — `ai/xbox-era-webgl-renderer-20261209` | Shows latest-frame triangle and draw-call counts; totals are renderer-submitted work, not per-building polygon budgets. |
| Terrain-cell data expansion | `claude/eager-bardeen-dom8s4` | Needs rebase/scope review — PR #10 | PR currently has 609 changed files and a dirty merge state; renderer core is already integrated via PR #12. Review terrain data separately. |
| Task-board coordination and docs | `docs/ai-contributor-onboarding-20261209` | Done — PR #8 | Adds [AI onboarding](docs/AI_ONBOARDING.md), copyable worker prompt, and issue/PR templates. |
| Android and desktop runtime decision | `ai/platform-decision` | Ready | [Runtime/vertical-slice issue #3](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/3). |
| Drive asset catalog and rights metadata | `ai/asset-catalog` | Ready | [Asset catalog issue #2](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/2); catalog links and provenance before importing art. |
| Future NPC/RPG data contract | `ai/npc-schedule-schema` | Ready | [Future-scope issue #4](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/4); engine-neutral design only for this issue. |

## Assignment format

Replace a lane's state with `Active — @name — branch` when starting. Set it to `Review` when a pull request is open, then `Done` after merge. The maintainer integrates branches into `main` one at a time.
