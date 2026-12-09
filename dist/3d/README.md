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
- **Capture:** `tools/snapshot_salem_terrain.py` fetches the DEM at 2 m. Each 4 m node gets a [1 2 1] weighted average of the 3 × 3 pixels around it, and the result goes to `dist/data/salem/terrain/`:
  - 595 cells: the city plus a 512 m buffer.
  - About 12 KB per cell, 7 MB in total.
- **Phones:** Low quality uses every second node (8 m spacing).
- **Water:** the lidar flattens each water body to a single elevation. Pixels in exactly-flat patches of at least 600 m² are marked as water.
  - The sea plane sits at the flattened harbour surface, −1.63 m NAVD88. That reflects the tide on the survey day, not mean sea level.
  - Inland ponds and rivers get their own flat surfaces at their own levels.
- **Draping:** buildings start just below the lowest ground point under their footprint and keep their estimated height above the average ground level, so downhill sides show exposed foundations. Streets, sidewalks and trees follow the ground.
- **Limits:**
  - Bare-earth data has no bridge decks.
  - Retaining walls and steps become steep slopes.
  - Flat-patch water detection can occasionally catch a very level paved lot.
  - Where no terrain cell is loaded you see the sea plane. That includes open harbour, which is correct, but also far inland beyond the 512 m buffer.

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

`python3 tools/stage_artifact.py 3d OUT_DIR` packs the 310 cell files into 31 chunk files and adds a fetch shim. Use it for hosts that limit the number of files per upload. The Site build uses `dist/` unchanged.

## Single-file download

`python3 tools/build_single_file.py [OUT.html]` builds `build/salem-3d-standalone.html`, about 7 MB. It holds the bundled code, three.js, and all map and terrain data, gzip-compressed and embedded.

- It opens straight from disk, with no server or network needed.
- It needs esbuild and a browser with DecompressionStream: Chrome/Edge 80+, Firefox 113+, Safari 16.4+.
- `build/` is git-ignored. Rebuild the file rather than committing it.

