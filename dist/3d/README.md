# Salem 3D (WebGL) renderer

A separate, real-3D renderer for the Salem map. It lives beside the Canvas 2D prototype (`dist/index.html` + `dist/game.js`), which it does not change. On the Site it is served at `/3d/`.

## Graphics floor and performance targets

- **The minimum look is Direct3D 8.1-era graphics.** "Low" quality is the floor: per-vertex colour × small tiling textures (mipmapped, bilinear), Lambert lighting from a hemisphere light plus one directional light, linear fog, and no real-time shadows or post-processing. Higher presets only draw farther and sharper; they add no new effects.
- **It must stay playable on a current Android phone.** Phones start on Low:
  - 3 × 3 cells of 256 m each.
  - Pixel ratio 1, no MSAA.
  - About five draw calls per cell: ground and roads, walls, roofs, and instanced trees.
- Resolution is not lowered automatically (quality first). Choose a lower preset if a device struggles.

| Preset | Cells loaded | Fog end | Max pixel ratio |
|---|---|---|---|
| Low (Direct3D 8.1-class floor) | 3 × 3 | 230 m | 1 |
| Medium (phone default) | 5 × 5 | 380 m | 1.5 |
| High (desktop default) | 7 × 7 | 620 m | 2 |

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
  - Low: 4 m everywhere.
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

## Textures

All textures are drawn procedurally at load. They hold detail in near-white tones and multiply each surface's colour.

| Texture | Size | Content |
|---|---|---|
| Clapboard façade | 512 × 256 | Painted siding with board shadows, 6-over-6 sash windows, trim, sills, louvred shutters |
| Brick façade | 512 × 256 | Running-bond brick, varied tones, stone lintels |
| Window glow | 512 × 256 | Warm lit panes, some with half-drawn curtains; matches both façades |
| Roof | 128² | Staggered shingles |
| Asphalt | 256² | Aggregate, patches, cracks |
| Sidewalk | 256² | 1.3 m concrete slabs |
| Grass | 256² | Mottled turf with blade strokes; tints the terrain |

Brick-coloured buildings use the brick façade; the others use clapboard. Anisotropic filtering: Low 1×, Medium 8×, High 16× (capped by the GPU).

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
- **Weather button:** a new choice applies instantly. Sky, fog, light and particles switch at once, and so does the ground: Rain wets the streets, Snow lays snow cover, Clear dries everything. Auto rebuilds the ground from the last three game days of weather.
- **Sky (Medium/High):** a dome shader samples a generated tileable noise texture (billowy fbm, Worley puffs, stretched cirrus).
  - Cumulus clouds are self-shadowed toward the sun, with silver linings and orange/pink sunset tints.
  - Overcast and storm skies get dark, dense cloud bases. Cirrus wisps appear in fair weather.
  - Stars twinkle. The moon has a disc and a glow.
  - Rain and fog haze the horizon.
  - Lightning: jagged bolts drawn just inside the dome, behind buildings, that light the clouds near the strike, plus scene-wide flashes.
- **Lighting:**
  - Sun/moon directional light with a **dynamic shadow map** that follows the player. Medium: 1024², ±55 m; High: 2048², ±95 m. It is snapped to shadow texels so edges don't shimmer.
  - Buildings, trees, lamp posts and the avatar cast shadows. Shadows soften away under cloud and fog, and turn into faint moon shadows at night.
  - Neutral tone mapping, which keeps texture contrast in bright sun, with exposure that adapts from day to night.
  - Baked ambient occlusion darkens the bottom ~1.6 m of every wall.
  - Fog picks up sunlight in the sun's direction (golden-hour haze, matched by the sky dome). In fog weather, mist pools in low ground near sea level.
  - Wet roads, terrain and roofs darken and reflect the sky, with a sun glint.
- **Street lamps:**
  - Gas-lamp style posts every ~32 m along streets with sidewalks, alternating sides.
  - After dusk, and in dark storms, the lanterns glow, warm light pools appear on the street (brighter when wet), and halos grow in fog and rain.
- **Particles:**
  - GPU-animated rain streaks (varied speed and brightness) with splashes on the ground around you.
  - Snowflakes of varied sizes that sway in the wind.
  - Each particle type is one draw call.
- **Low (phone floor):**
  - No sky dome (flat sky colour), no shadows, no tone mapping, plain fog and no lamp halos.
  - Snow cover, wet streets, lamps, rain and snow still work.
  - Pixel 7 software emulation runs at about 32–36 fps, down from about 45 before lamps and wall shading. A real phone GPU should do better than the CPU-rendered emulation; this has not been measured on a real device.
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

