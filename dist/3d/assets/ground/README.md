# Aerial ground maps

One 512 × 512 WebP per 256 m game cell (0.5 m per pixel), city-wide: every cell that holds Salem GIS buildings or streets, plus the original downtown block (320 files, about 17 MB). `index.json` lists them.

- **Source:** MassGIS, Massachusetts 2025 Aerial Imagery: the RGB tile service and the colour-infrared (CIR) tile service. The imagery has a 15 cm ground resolution and was flown 18 March – 23 April 2025, leaf-off.
- **Licence:** MassGIS states "No restrictions apply to these data"; acknowledgement of MassGIS is appreciated. **Acknowledgement: MassGIS (Bureau of Geographic Information), Commonwealth of Massachusetts.**
- **RGB:** paving colour (sRGB). Cars, people, road paint and cast shadows are detected and filled from nearby clean paving. Building roofs are replaced with the nearest open ground. This is an *estimate* of the bare surface, not the photo itself.
- **Alpha:** paved share. Only the range the renderer can see, 0.2–0.8, is stored, in 64 steps. Decode it as `paved = 0.2 + 0.6 · clamp((A − 4) / 251, 0, 1)`, as recorded in `index.json`; the shader's thresholds saturate outside that range, so it renders the same as full precision at about 60 % of the size. Values below about 0.5 are lawn, planting or natural ground. It combines:
  - the infrared vegetation index (NDVI);
  - leaf-off tests: speckled-NDVI woodland, and yellow-brown dormant grass, leaf litter and soil;
  - open water, from NDVI below −0.25 plus the lidar's hydro-flattened sea;
  - a built-up prior: paving fades out 30–50 m from any street or building, unless it is bright, neutral, at least 2 m wide and unvegetated, as on wharf and park paths;
  - removal of small isolated specks.

  Building interiors take the nearest open ground.
- **Layout:** file `<cx>_<cy>.webp` covers game x ∈ [cx·256 − 128, cx·256 + 128] and z likewise. Row 0 is the north edge (z min).
- **Regenerate:**
  ```
  python3 -I tools/aerial_cells.py <work>                     # every city cell; or give cx0 cx1 cy0 cy1
  python3 -I tools/ground_maps.py <work> dist/3d/assets/ground --force
  ```
  Without `--force`, cells that already have a map are skipped. The index always lists every map in the folder.

`ground.js` streams these files into a 7 × 7 texture array, on High and Ultra only. The PBR twins then use them for brick sidewalks, paved frontage and lots, and gentle road-wear brightness.
