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

## Phone and desktop impact (pass 1; pass 2 grows downloads, not GPU memory: the same 7 × 7 array)

- **Low and Medium:** unchanged.
- **High and Ultra:**
  - The array costs about 51 MB of GPU memory (512 × 512 × 49 RGBA).
  - Each cell adds one 60–120 KB WebP download.
  - Each ground fragment costs 5 texture taps.
- The single file grew from about 20 MB to 30 MB.
- An on-device check on the S25 at High is still needed.

## Pass 2 — city-wide and more accurate

The owner asked to take this city-wide and make it more accurate; file size was not a concern.

### Coverage

- `tools/aerial_cells.py` now defaults to every cell holding Salem GIS buildings or streets.
- 320 cells were fetched with no missing tiles. The maps total about 17 MB, after storing alpha over 0.2–0.8 only (0.2 to 0.8 in 64 steps, where the shader can see it): rendered output is unchanged and the maps are 37 % smaller.

### Classifier (`tools/ground_maps.py`)

Pass 1 was tuned on downtown. City-wide, the leaf-off spring imagery fooled it, so pass 2 adds these tests:

- **Woodland:** bare branches have a low vegetation index too. Large areas of speckled NDVI slightly above the paving level are now ground, not paving.
- **Dormant grass, leaf litter and bare soil:** yellow-brown pixels (green well above blue) are now ground. Dirt lots and infields count here.
- **Water:** NDVI below −0.25, plus the lidar's hydro-flattened sea, widened 1 m. The pond and marsh channels at Forest River had shown as teal paving.
  - Measured: the pond reads NDVI −0.57; building shadows read −0.04 or higher.
  - A colour-based water test was tried and dropped: it caught blue building shadows downtown.
- **Built-up prior:** paving fades out 30–50 m from any street or building. Salt marsh, mud flats and woodland clearings stay natural.
  - Far from streets, only bright, neutral, unvegetated paving at least 2 m wide survives, so the Derby Wharf path stays.
- **Specks:** isolated paved specks under 60 m², more than 6 m from a building, are removed.
- **Brick sidewalks:** the speck median is down from 2.25 m to 1.25 m, so a 2 m brick sidewalk keeps its own colour.
- **Highlights:** shadow relighting is capped at 3×, and colours are clipped.

### Shader (`dist/3d/ground.js`)

- **Roads:** absolute tone against the city's median road colour in the maps (linear luminance 0.383, measured from 12,157 centreline samples), ±35 %. Fresh black and worn grey streets now differ from street to street. This replaces the 4-tap local contrast, so there are 4 fewer texture taps.
- **Sidewalks:** they follow the photo — brick pavers where it is brick, and 60 % of its concrete or asphalt tone elsewhere.
- **Lawn edges:** the paved/lawn threshold is broken up by the grass map's own detail, giving tufts over the edge instead of a smooth fade.
- **Albedo cap:** photo albedo is capped at 0.62, so bright concrete does not glare.

### Terrain

- Re-levelled with the city-wide maps: 641,339 nodes changed, mean 0.27 m. Paved frontage is set flush everywhere, not only downtown.

### Checks (pass 2)

- **Infrared/colour masks** compared before and after on downtown, Forest River marsh, Derby Wharf, a woods and ballfield cell, and a residential cell.
- **Street-level views with the aerial ground off and on** at 14 points across the city:
  - Residential streets keep their lawns.
  - Canal St frontage, the Highland Ave plazas and the commercial lots become paving.
  - Marsh and ponds are no longer paved.
- **Downtown regression:** the 8 points from pass 1 are unchanged apart from tufted lawn edges.
- **Quality cycle:** Low → Ultra with no errors.
- **Single file at Ultra:** boots with 49 maps loaded and no errors. It is now 42.7 MB; the Play zip is 29.7 MiB.

## Open

- Paving edges follow the 0.5 m map.
- Sand (beaches, the Forest River shore) and synthetic turf render as paving in their photo colour.
- Running tracks can read as brick pavers.
- No kerb or step is generated at paved-frontage edges.
- Pre-existing: the lidar holds a −1.25 m hollow at the Derby Wharf area (x ≈ 796, z ≈ −117 to −160). It is not marked as water, so it renders as a grass bowl. It is not changed by this work.
