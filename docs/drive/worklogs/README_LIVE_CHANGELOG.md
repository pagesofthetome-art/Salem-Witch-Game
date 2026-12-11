# Salem 3D Walk — Live Master README & Changelog

**Active Single-File Master:** [Salem\_3D\_Walk\_Master.html](https://drive.google.com/file/d/1Q3eXb6k-y6m3WIJ-yB3Ogh54x-RHmBcr/view?usp=drivesdk) (`1.85 MB` — self-contained, zero external files required, works offline or hosted) **Modular Source Mirror:** [Sky\_and\_Weather\_Modules](https://drive.google.com/drive/folders/1CYVDwSUZSip3azO18mwpBJ6t57rUdRf7) & [Salem\_3D\_Walk\_Weather\_v1.0.zip](https://drive.google.com/file/d/11j91wOtPcGg5yQHlpn6h92pCiDGdOqdG/view?usp=drivesdk) **Shared Folder:** [Playable Copy](https://drive.google.com/drive/folders/1d4yF-rtXJM5CXafvZ8g-XbbpzzRzEW7K) **Last Updated:** 2026-12-09 (America/New\_York)

---

## How to Run

1. Download or open [Salem\_3D\_Walk\_Master.html](https://drive.google.com/file/d/1Q3eXb6k-y6m3WIJ-yB3Ogh54x-RHmBcr/view?usp=drivesdk) in any modern desktop or mobile browser (Chrome, Edge, Firefox, Safari, Android Chrome) — no local web server or unzipping required.  
2. **Controls:**  
   - **Move:** `WASD` or Arrow keys (`Shift` to jog; left-thumb touch joystick on mobile)  
   - **Look:** Drag mouse or right side of screen (`Q`/`E` or Left/Right arrows also turn)  
   - **Sky & Weather:** Click **Sky** (top-right) to open the Sky, Weather & Magic drawer, press **`V`** to cycle presets, or press **`L`** to trigger lightning.

---

## Single-File Modular Architecture (For Gemini, Claude & ChatGPT)

`Salem_3D_Walk_Master.html` consolidates the entire playable Salem engine into **one file** without losing modularity:

- **Static Compressed Payloads (do not hand-edit):**  
  - `#payload-three-core` & `#payload-three-mod` — gzip+base64 Three.js runtime  
  - `#payload-salem-gis` — gzip+base64 citywide Salem GIS snapshot (`manifest.json`, `boundary.json`, and all **31** 256m×256m Salem chunks), decompressed in-browser via native `DecompressionStream("gzip")` and served through a virtual `window.fetch` shim.  
- **Plain-Text Editable Modules (edit directly inside `<script type="text/plain">` blocks):**  
  1. `#mod-data` (`data.js`) — renderer-neutral GIS cell loader, height estimator, boundary polygon checks.  
  2. `#mod-meshes` (`meshes.js`) — merged per-cell Direct3D 8.1–style Lambert geometry \+ mipmapped procedural façade/roof/ground textures.  
  3. `#mod-weather-presets` (`weather-presets.js`) — renderer-neutral registry of **8 Sky/Weather presets** (`coastal_day`, `autumn_dusk`, `salem_fog`, `noreaster_rain`, `winter_snow`, `moonlit_night`, `blood_moon`, `aether_veil`) and **5 Weather Magic Spells** (`banish_storm`, `summon_fog`, `call_tempest`, `blood_eclipse`, `open_veil`), plus `registerWeatherPreset()` / `registerWeatherSpell()`.  
  4. `#mod-skybox` (`skybox.js`) — single-draw-call GLSL skydome (3-band sky gradient, wind-driven clouds, sun/moon/blood moon disc, stars, arcane auroras, lightning sheet flash, optional `setCustomTexture()` hook).  
  5. `#mod-weather` (`weather.js`) — `WeatherSystem` controller with smooth preset crossfading, single-draw-call camera-wrapped 3D particle volume (`rain`, `snow`, `mist`, rising `embers`, arcane `spores`), lightning controller, `castSpell()`, non-destructive timed `pushOverride()` / `clearOverride()`, live `getGameplayModifiers()`, and event bus (`change`, `lightning`, `spell`, `override`).  
  6. `#mod-main` (`main.js`) — scene boot, streaming, collision, movement (already scaled by `weather.getGameplayModifiers().moveSpeedMult`), camera, HUD, and `window.salem3d` debugging hook.

---

## Multi-AI Consolidation & Editing Rules

2. **Treat `Salem_3D_Walk_Master.html` as the canonical single-file playable master.**  
3. **Edit only the relevant `#mod-*` block** (or add a new `#mod-<feature>` block and register it in the bootstrapper) so systems stay decoupled and easy to swap.  
4. **Append every change to the Live Changelog below** with date, model/author, summary of changes, and any new `window.salem3d` API hooks.

---

## Live Changelog

### 2026-12-09 — v1.1 Single-File Master Consolidation (Gemini)

- Packaged the full `Salem 3D Walk` Three.js engine, all **31** citywide Salem GIS chunks, `manifest.json`, `boundary.json`, and all 6 modular JS files into one self-contained `1.85 MB` playable file: [Salem\_3D\_Walk\_Master.html](https://drive.google.com/file/d/1Q3eXb6k-y6m3WIJ-yB3Ogh54x-RHmBcr/view?usp=drivesdk).  
- Used native browser `DecompressionStream("gzip")` for the static Three.js \+ GIS payloads while keeping all 6 game modules (`data.js`, `meshes.js`, `weather-presets.js`, `skybox.js`, `weather.js`, `main.js`) in plain, human/AI-readable `<script type="text/plain">` blocks.  
- Created this living `README_LIVE_CHANGELOG.md` inside `Playable Copy` for cross-AI tracking.

### 2026-12-09 — v1.0 Modular Skybox, Weather & Magic System on `Salem 3D Walk` (Gemini)

- Added `weather-presets.js` (8 natural & occult presets \+ 5 weather spells \+ gameplay/magic modifiers).  
- Added `skybox.js` (procedural GLSL skydome with clouds, sun/moon/blood moon, stars, arcane auroras, lightning).  
- Added `weather.js` (smooth crossfading, 3D particle volume for rain/snow/mist/embers/spores, lightning controller, magic override API, event bus).  
- Wired `WeatherSystem` into `main.js` and added the collapsible Sky & Weather drawer \+ `V`/`L` hotkeys to `index.html`.  
- Connected live weather `moveSpeedMult` directly to player walking/jogging speed and exposed `window.salem3d.weather` & `window.salem3d.sky`.

### 2026-12-09 — Earlier Prototype Milestones (Archived in `_Archive_Previous_Versions`)

- Fixed broken `requestAnimationFrame` WASD loop on original Canvas 2D prototype (`v1.1`).  
- Built PSX WebGL (`v2.0`) and Silent Hill 4 / Direct3D 8.1 WebGL (`v3.0`, `v3.1` with Daytime/Dusk/Night cycle) explorations prior to consolidating onto the Three.js 31-chunk `Salem 3D Walk` engine.