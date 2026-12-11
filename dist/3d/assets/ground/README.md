# Aerial ground maps

One 512 × 512 WebP per 256 m game cell (0.5 m per pixel), for the downtown core: cells x −3..5, y −4..4 (81 files, about 7.8 MB). `index.json` lists them.

- **Source:** MassGIS, Massachusetts 2025 Aerial Imagery: the RGB tile service and the colour-infrared (CIR) tile service. The imagery has a 15 cm ground resolution and was flown 18 March – 23 April 2025, leaf-off.
- **Licence:** MassGIS states "No restrictions apply to these data"; acknowledgement of MassGIS is appreciated. **Acknowledgement: MassGIS (Bureau of Geographic Information), Commonwealth of Massachusetts.**
- **RGB:** paving colour (sRGB). Cars, people, road paint and cast shadows are detected and filled from nearby clean paving. Building roofs are replaced with the nearest open ground. This is an *estimate* of the bare surface, not the photo itself.
- **Alpha:** paved share, from the infrared vegetation index (NDVI), 4–255. Values below about 0.5 are lawn or planting. Water and building interiors are inferred.
- **Layout:** file `<cx>_<cy>.webp` covers game x ∈ [cx·256 − 128, cx·256 + 128] and z likewise. Row 0 is the north edge (z min).
- **Regenerate:**
  ```
  python3 -I tools/aerial_cells.py <work> -3 5 -4 4
  python3 -I tools/ground_maps.py <work> dist/3d/assets/ground -3 5 -4 4
  ```
  Run `ground_maps.py` again with `--index` to rebuild the index after a partial run.

`ground.js` streams these files into a 7 × 7 texture array, on High and Ultra only. The PBR twins then use them for brick sidewalks, paved frontage and lots, and gentle road-wear brightness.
