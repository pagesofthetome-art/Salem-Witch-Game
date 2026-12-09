# Salem 3D (WebGL) renderer

A separate, real-3D renderer for the Salem map. It lives beside the Canvas 2D prototype (`dist/index.html` + `dist/game.js`), which it does not change. On the Site it is served at `/3d/`.

## Graphics floor and performance targets

- **The minimum look is Direct3D 8.1-era graphics.** "Low" quality is the floor: per-vertex colour × small tiling textures (mipmapped, bilinear), Lambert lighting from a hemisphere light plus one directional light, linear fog, and no real-time shadows or post-processing. Higher presets only draw farther and sharper; they add no new effects.
- **It must stay playable on a current Android phone.** Phones start on Low:
  - 3 × 3 cells of 256 m each.
  - Pixel ratio 1, no MSAA.
  - About five draw calls per cell: ground and roads, walls, roofs, and instanced trees.
- If the frame rate stays under about 28 fps, the render resolution drops automatically, to 60% at the lowest.

| Preset | Cells loaded | Fog end | Max pixel ratio |
|---|---|---|---|
| Low (floor, phone default) | 3 × 3 | 230 m | 1 |
| Medium (desktop default) | 5 × 5 | 380 m | 1.5 |
| High | 7 × 7 | 620 m | 2 |

## Files

| File | Role |
|---|---|
| `data.js` | Loads `manifest.json`, `boundary.json` and cell files, and converts features to game coordinates (x = east, z = −north, metres). Has no three.js dependency. |
| `meshes.js` | Builds one cell into merged meshes, generates the procedural textures, and builds gable and hip roofs. |
| `main.js` | Scene, cell streaming, input (keyboard, mouse, touch joystick), 2D collision, HUD, quality presets. |
| `vendor/` | three.js r180 (MIT), vendored so nothing loads from a CDN. |

Splitting the renderer into these files is meant to let data, model and UI work proceed on separate branches.

## Terrain

- **Source:** USGS 3DEP bare-earth DEM. Over Salem it is built from the 1 m lidar survey MA_CentralEastern_2021. Heights are NAVD88 metres.
- **Capture:** `tools/snapshot_salem_terrain.py` fetches the DEM and keeps every 2 m point sample, unfiltered. The result goes to `dist/data/salem/terrain/` as row-delta-coded centimetres:
  - 594 cells: the city plus a 512 m buffer.
  - 129 × 129 nodes per cell, about 47 KB per cell, 28 MB in total.
- **Level of detail:** cells near you use every 2 m node; farther cells use every second node (4 m). The mesh swaps as you walk.
  - Low (phone default): 4 m everywhere.
  - Medium: 2 m in your cell and the 8 around it.
  - High: 2 m out to two cells away.
- **Walking on slopes:** speed follows Tobler's hiking function, normalised to 1 on the flat: about 0.6× up a 10% grade, slightly faster on a gentle descent. Climbs steeper than 45° (ledges, retaining walls) block you. The HUD shows the grade ahead.
- **Checked against the 1 m lidar** in five test cells (downtown, Gallows Hill, Winter Island, the Willows, North River):
  - Height RMSE 0.02–0.03 m.
  - Peaks and dips match.
  - Slope distribution matches to the 99th percentile.
  - The earlier 4 m filtered grid shaved up to 1.8 m off narrow dips and flattened the steepest slopes by 3–4°.
- **Scale is 1:1:**
  - Coordinates are Massachusetts State Plane metres (EPSG:26986). That projection's scale error over the city is about −20 ppm, about 14 cm across 7 km.
  - The boundary polygon covers 21.0 km² (8.1 sq mi), which matches the Census land area.
  - Building footprint areas match the city's `area_sq_ft` field (median ratio 1.000).
- **Water:** the lidar flattens each water body to a single elevation. Pixels in exactly-flat patches of at least 600 m² are marked as water.
  - The sea plane sits at the flattened harbour surface, −1.63 m NAVD88. That reflects the tide on the survey day, not mean sea level.
  - Inland ponds and rivers get their own flat surfaces at their own levels.
- **Draping:** buildings start just below the lowest ground point under their footprint and keep their estimated height above the average ground level, so downhill sides show exposed foundations. Streets, sidewalks and trees follow the ground.
- **Limits:**
  - Bare-earth data has no bridge decks.
  - Retaining walls and steps become steep slopes.
  - Flat-patch water detection can occasionally catch a very level paved lot.
  - Where no terrain cell is loaded you see the sea plane. That includes open harbour, which is correct, but also far inland beyond the 512 m buffer.

## Time and weather (`sky.js`)

- **Clock:** starts at the real local time in Salem on first visit, then runs at 24× (one game day per real hour).
  - It is saved in `localStorage` (`salem3d.sky`) and keeps running while the page is closed.
  - **+2 h** skips ahead.
  - The calendar advances one day per game day, so the seasons turn over about every 15 real days.
- **Sun and moon:** solar position for 42.52° N, with daylight saving time. The moon follows its phase (synodic month from a known new moon), and moonlight scales with illumination.
- **Weather:** automatic weather is a deterministic function of game time, so a reload shows the same sky.
  - Fronts arrive in 6-game-hour slots and blend over 1.5 game hours.
  - Odds come from Salem's monthly climate: clear, cloudy, sea fog (spring and early summer), rain, and storms (summer thunderstorms; nor'easters in winter).
  - Temperature follows Salem/Beverly monthly normals, with a daily cycle and day-to-day swings. Precipitation turns to sleet and snow near freezing.
  - **Weather** forces Clear, Cloudy, Fog, Rain, Snow or Storm, or returns to Auto.
- **Effects:**
  - Sky colour, fog distance and colour, sun/moon light, and lit windows at dusk and in gloomy weather.
  - GPU-animated rain streaks and snowflakes, with wind slant.
  - Lightning flashes in warm storms.
  - Snow cover that builds up and melts with temperature, and wet, darker streets that dry over a few game hours.
- **Cost:**
  - Rain and snow are one draw call each, animated in the vertex shader.
  - Medium and High add a sky dome with procedural clouds, sun disc, moon and stars.
  - Low skips the dome and uses a flat sky colour, so the phone floor keeps its frame rate (about 45 fps in the Pixel 7 emulation, the same as before weather).
- **Estimated, not measured:** the weather sequence is simulated from climate odds, not a forecast or historical record. Temperatures are normals plus random variation.
- **Debugging:** `salem3d.sky.saved.mode = "snow"`, `salem3d.sky.snow = 0.8`, `salem3d.sky.skip(6)`.

## Measured vs estimated

- **From source GIS:**
  - Ground elevation and shoreline (lidar).
  - Building footprints.
  - Street centerlines.
  - Street surface widths (`surface_width_source_value`, in feet). The default is 7.3 m when the field is missing.
  - Sidewalk widths.
  - Street-tree points.
  - Park polygons.
  - Municipal boundary.
- **Estimated:**
  - Building heights. The snapshot has no height or story fields, so this uses the same rule as the 2D prototype.
  - Roof form: gable or hip roofs on near-rectangular footprints under 520 m², flat elsewhere.
  - Wall colours and window layout.
  - Tree size and shape.
- Terrain within 512 m outside the municipal boundary is real lidar ground, drawn slightly darker. Walking is still limited to the city.

## Debugging

`window.salem3d` exposes the runtime state. For example, `salem3d.player.x = -768; salem3d.player.z = -700` teleports you, and `salem3d.debugCam = [x, y, z, lookX, lookY, lookZ]` freezes the camera for an aerial check.

## Preview hosts with file limits

`python3 tools/stage_artifact.py 3d OUT_DIR` packs the 310 map cells and 594 terrain cells into 81 chunk files (4 × 4 cells each) and adds a fetch shim. Use it for hosts that limit the number of files per upload. The Site build uses `dist/` unchanged.

## Single-file download

`python3 tools/build_single_file.py [OUT.html]` builds `build/salem-3d-standalone.html`, about 12.7 MB. It holds the bundled code, three.js, and all map and terrain data, gzip-compressed and embedded. Terrain heights are packed as raw binary so the 2 m grid fits under the 16 MB limit of a hosted page.

- It opens straight from disk, with no server or network needed.
- It needs esbuild and a browser with DecompressionStream: Chrome/Edge 80+, Firefox 113+, Safari 16.4+.
- `build/` is git-ignored. Rebuild the file rather than committing it.

