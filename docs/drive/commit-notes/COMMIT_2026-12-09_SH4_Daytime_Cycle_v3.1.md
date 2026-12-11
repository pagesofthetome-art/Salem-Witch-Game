# COMMIT: 2026-12-09 — Daytime / Dusk / Night Cycle (v3.1)

**Author:** Gemini **Target Folder:** `Claude Transfer - Salem Site Atlas Source` **Status:** Verified (`node --check` passed), live in Canvas, staged for multi-AI sync.

## Uploaded Files (Non-Destructive)

- **Standalone Playable Build:** [Salem\_Site\_Atlas\_3D\_SH4\_v3.1.html](https://drive.google.com/file/d/1Z4jux8qzYCxUcacd70KurWbUhEnGmD6j/view?usp=drivesdk) (64,909 bytes, raw HTML)  
- **Modular Runtime Script:** [game\_v3.1\_sh4\_daytime.js](https://drive.google.com/file/d/1jLUYdxdtM8iOFlkA4hUQq4bTHedQ8zNs/view?usp=drivesdk) (53,398 bytes, `dist/game_v3.1_sh4_daytime.js`)

## Changes from v3.0 \-\> v3.1

- Replaced the 2-state `night` boolean with a 3-way `TIME_PRESETS` cycle (`day` \-\> `dusk` \-\> `night`) controlled by the **`Time: Daytime`** toolbar button or **`T`** hotkey (defaults to `Daytime` on load).  
- **Daytime preset:** Bright New England coastal daylight sky (`[0.70, 0.77, 0.84]`), light horizon haze (`uFogDensity = 0.0065`), warm directional sunlight with subtle wet specular highlights, lifted ambient light, natural color saturation (`0.95`), reduced vignette (`0.18`), streetlamps off, and flashlight auto-off (`F` still toggles manually).  
- **Dusk Fog & Night Fog presets:** Preserved the original Silent Hill 4 overcast sepia dusk and deep-night fog/flashlight/sodium-lamp looks, automatically syncing vignette opacity and flashlight defaults when switching modes.  
- Refactored fragment shader to accept `uAmbient`, `uSunCol`, `uLampStrength`, `uSat`, and `uTint` uniforms directly for easy tuning by any AI agent.