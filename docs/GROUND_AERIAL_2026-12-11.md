# Walking surfaces from aerial imagery — 2026-12-11

The owner's request: fix the bricks, sidewalks and hills, and make walking around look better using aerial scans of Salem's roads and sidewalks.

## What a street-level walk showed (High, before)

- Grass mounds 0.5–1.5 m high rose straight off the sidewalk edge, between sidewalks and buildings. The worst places were Broad St, the Washington St median and East India Square.
  - Cause: the lidar DEM's interpolated ground under removed buildings, stoops and yard terraces.
- Sidewalks were plain concrete everywhere, although downtown walks and plazas are red brick.
- Off-street paving had no data, so it rendered as lawn. That covered parking lots, paved frontage, plazas and medians.

## What changed

1. **Aerial ground maps** (`dist/3d/assets/ground/`, 81 cells, 7.8 MB):
   - **Source:** MassGIS 2025 aerial imagery, RGB at 15 cm plus colour-infrared, leaf-off spring 2025. MassGIS says "No restrictions apply"; acknowledgement: MassGIS.
   - **Fetch:** `tools/aerial_cells.py` resamples the tiles onto game cells. Alignment with the city footprints and street centrelines checked out well.
   - **Processing:** `tools/ground_maps.py`:
     - The infrared vegetation index (NDVI) gives a paved/lawn mask, stored in alpha.
     - Cast shadows are relit, then cars, paint and people are detected and filled from nearby clean paving.
     - Roofs take the nearest open-ground value.
2. **Renderer** (`dist/3d/ground.js`, High/Ultra only):
   - The maps stream into one 512² × 49 texture array. Cell (cx, cy) sits in layer mod(cx, 7) + 7·mod(cy, 7), and the shader works the layer out from world position, so no per-mesh uniforms are needed. A per-layer cell tag rejects stale layers.
   - The road, sidewalk and terrain PBR twins (`pbr.js`) are patched as follows:
     - **Terrain:** where the photo says paved, the grass becomes paving with the photo's colour. Concrete detail is used, or pavers where the photo is red brick.
     - **Sidewalks:** red-brick pixels in the photo become brick pavers; other pixels stay concrete, with photo brightness variation.
     - **Roads:** gentle brightness variation (±18 %) from the photo, which reads as patching and wear.
   - Weather edits (wet, snow) still apply on top.
3. **Hills** (`tools/level_terrain.py`, applied to `dist/data/salem/terrain/`; details in `dist/data/salem/README.md`):
   - Road and sidewalk nodes keep their lidar heights.
   - Nearby off-street ground is clamped to a gentle rise from the sidewalk top. Aerial-paved frontage is set flush.
   - 355,604 nodes changed, with a mean change of 0.30 m and a cap of 1.2 m. Water is untouched.
   - The untouched lidar stays in git at `6dd2e82` (`lidar_rev`).

## Measured versus estimated

- **Measured:** aerial colour and the infrared vegetation index (2025); lidar heights on and beside the street corridors.
- **Estimated:**
  - The cleaned paving colour, wherever cars, paint and shadows were removed.
  - Surfaces under roofs.
  - The brick/concrete split, which is a colour threshold.
  - The terrain clamp next to paving.

## Checks

- First-person walks at High at 8 fixed points, before and after:
  - The Washington St median and Norman St corner now read as paving.
  - The East India Square plaza shows brick and paving.
  - Broad St and Warren St yards are flatter, with paved walks.
- Ultra downtown: the Essex St pedestrian mall renders as red brick pavers.
- Quality cycle Low → Medium → High → Ultra → Low: no errors. Ground maps load only while High/Ultra is on.
- The single file at Ultra boots with 49 cells and 49 maps loaded and no errors. Snow at night covers the brick correctly.

## Phone and desktop impact

- **Low and Medium:** unchanged.
- **High and Ultra:**
  - The array costs about 51 MB of GPU memory (512 × 512 × 49 RGBA).
  - Each cell adds one 60–120 KB WebP download.
  - Each ground fragment costs 5 texture taps.
- The single file grew from about 20 MB to 30 MB.
- An on-device check on the S25 at High is still needed.

## Open

- Paving edges follow the 0.5 m map, so some lawn edges are soft blotches.
- The aerial maps cover only the 81-cell core; outside it the old lawn shows.
- No kerb or step is generated at paved-frontage edges.
