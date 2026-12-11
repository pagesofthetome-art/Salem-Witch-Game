# Commit: Fix Dead WASD Movement (`render` vs. `tick` Animation Loop)

- **Date:** 2026-12-09 (America/New\_York)  
- **Target File:** `dist/game.js` (patched copy uploaded as [game\_v1.1\_wasd\_fix.js](https://drive.google.com/file/d/1I2TlUkIglaRA8n-aSVnWGKrcRopIL4mA/view?usp=drivesdk); original `dist/game.js` preserved)  
- **Syntax Verified:** `node --check game_v1.1_wasd_fix.js` passed cleanly.

## Root Cause

In `dist/game.js`:

- `setup()` started the loop with `requestAnimationFrame(tick)`.  
- `tick(time)` called `move(dt)` and then `render(time)` **without** scheduling the next `tick`.  
- `render(now)` called `requestAnimationFrame(render)` instead of `tick`.

As a result, `move(dt)` ran **only once on Frame 1** and never ran again—so `W`, `A`, `S`, `D`, and the touch pad could not move the player.

## Changes Applied in `game_v1.1_wasd_fix.js`

1. **Fixed the main loop (`render` / `tick`):** Removed `requestAnimationFrame(render)` from `render(now)` and moved `requestAnimationFrame(tick)` to the top of `tick(time)` so `move(dt)` executes every frame.  
2. **Added Arrow-key support & blur reset:** Added `ArrowUp`, `ArrowDown`, `ArrowLeft`, and `ArrowRight` alongside `KeyW`/`KeyA`/`KeyS`/`KeyD`, plus `addEventListener("blur", () => keys.clear())` so held keys never stick when switching tabs.  
3. **Added smooth X/Z wall-sliding:** Replaced the single all-or-nothing `!blocked(nx, nz)` check with separate `!blocked(nx, player.z)` and `!blocked(player.x, nz)` checks so walking diagonally near buildings glides smoothly along walls.

## How to Apply to the Live Preview (`salem-site-atlas-game`)

1. Replace `dist/game.js` in the ChatGPT Sites repo (`main`) or `pagesofthetome-art/Salem-Witch-Game` with `game_v1.1_wasd_fix.js`.  
2. Commit and push to `main`, then redeploy the Site (preserving the existing `.openai/hosting.json` project ID).