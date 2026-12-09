# Parallel AI task board

Update this file when claiming or completing a lane. Give every worker a separate branch and avoid duplicate ownership.

| Lane | Suggested branch | State | Notes |
|---|---|---|---|
| Salem building records and measured heights | `ai/building-records` | Ready | Verify local source fields; keep unverified details labeled. |
| Building shell and façade variety | `ai/building-models` | Ready | Current procedural renderer is in `dist/game.js`; coordinate edits to that file. |
| City-cell coverage, water, and collision | `ai/city-walkability` | Ready | Review municipal mask and streamed GIS layers across Salem. |
| Mobile frame rate and controls | `ai/mobile-performance` | Ready | Check Android and desktop behavior; report device/browser. |
| Split the renderer into maintainable modules | `ai/renderer-modules` | Ready | Good first refactor to reduce merge conflicts and let model/data/UI work happen in separate files. |
| WebGL 3D renderer (`dist/3d/`, Direct3D 8.1-class floor, Android-first) | `claude/eager-bardeen-dom8s4` | Active — Claude — `claude/eager-bardeen-dom8s4` | New renderer beside the Canvas 2D one; no edits to `dist/game.js`. Includes 2 m lidar terrain, a persistent day/night + weather system (`sky.js`), raised sidewalks with curbs, and a hand-built Gedney / Margin square (`square.js`). See `dist/3d/README.md`. |
| Task-board coordination and docs | `ai/collaboration-docs` | Done | Initial workflow and review template are on main. |

## Assignment format

Replace a lane's state with `Active — @name — branch` when starting. Set it to `Review` when a pull request is open, then `Done` after merge. The maintainer integrates branches into `main` one at a time.
