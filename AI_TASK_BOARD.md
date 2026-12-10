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
| Current WebGL renderer line (lidar terrain, `sky.js` weather, sidewalks/curbs, Gedney–Margin square, phone controls) | `claude/eager-bardeen-dom8s4` | Review — PR #10 | Not only terrain data: this is the whole 3D renderer since PR #12, and `main`'s `dist/3d/` equals its older commit `baec7ee`. Updated from `main`; no conflicts. Land first (split the terrain JSON out if wanted). See [docs/AI_DIRECTION_2026-12-10.md](docs/AI_DIRECTION_2026-12-10.md). |
| Characters into the 3D build (V04 `characters.js` + material preservation) | `ai/characters-integration` | Assigned — AI 2 (characters & environment); brief in `docs/briefs/` | Lane 1 in [AI direction](docs/AI_DIRECTION_2026-12-10.md). Vendored three r180 addons only; `Sky.attach`; Lambert on Low; sidewalk-only NPCs. |
| Road surface split and wet-asphalt shading (renderer V5) | `ai/road-surfaces` | Assigned — AI 1 (renderer & weather); brief in `docs/briefs/` | Lane 2. Single owners stay `sky.js` / `meshes.js`; no SSR, composer or WebGPU in this lane. |
| Salem frontages keyed by footprint ID (urban module) | `ai/building-frontages` | Assigned — AI 3 (urban assets); brief in `docs/briefs/` | Lane 3. New `dist/3d/frontages.js` registry; confirmed views only; no business names. |
| Instanced street trees (vegetation generators) | `ai/vegetation` | Assigned — AI 2, after characters merge | Lane 4. One generator; no FBX or unverified-licence derivatives committed. |
| Task-board coordination and docs | `docs/ai-contributor-onboarding-20261209` | Done — PR #8 | Adds [AI onboarding](docs/AI_ONBOARDING.md), copyable worker prompt, and issue/PR templates. |
| Android and desktop runtime decision | `ai/platform-decision` | Ready | [Runtime/vertical-slice issue #3](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/3). |
| Drive asset catalog and rights metadata | `ai/asset-catalog` | Ready | [Asset catalog issue #2](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/2); catalog links and provenance before importing art. |
| Future NPC/RPG data contract | `ai/npc-schedule-schema` | Ready | [Future-scope issue #4](https://github.com/pagesofthetome-art/Salem-Witch-Game/issues/4); engine-neutral design only for this issue. |

## Assignment format

Replace a lane's state with `Active — @name — branch` when starting. Set it to `Review` when a pull request is open, then `Done` after merge. The maintainer integrates branches into `main` one at a time.
