# Photo PBR maps (CC0)

The High and Ultra settings use these material maps. They come from [ambientCG](https://ambientcg.com) and are licensed **CC0 1.0 Universal** (public domain dedication, no attribution required; credit given anyway).

| File prefix | ambientCG asset | Used for | Assumed real tile (m) |
|---|---|---|---|
| `asphalt_` | Road012A | road surface, road edges | 4 × 4 |
| `concrete_` | Concrete010 | sidewalks | 12 × 12 (1.5 m slabs) |
| `granite_` | Granite002A | granite curbs | 1 × 1 |
| `grass_` | Grass004 | terrain / lawns | 1.4 × 1.4 |
| `pavers_` | PavingStones152 | square brick pavers | 1.3 × 1.3 |
| `slate_` | RoofingTiles003 | roofs | 2 × 2 |
| `brick_` | Bricks097 | brick façade detail | 2.0 × 1.0 (fitted to 3 m storeys) |
| `siding_` | WoodSiding009 | clapboard façade detail | 2.0 × 1.0 (fitted to 3 m storeys) |

Each set has:
- `_c.webp`: colour (sRGB).
- `_n.webp`: normal map (OpenGL convention).
- `_r.webp`: packed maps, with R = ambient occlusion (white where the source has none), G = roughness, B unused.

The colour maps of the tinted materials are neutralised to a grey mean, so the game's per-street, per-building vertex palettes still decide the hue. Brick and pavers keep their photographed hue. `pbr.json` records each stored mean, so `pbr.js` can match the brightness of the canvas textures used on Low/Medium.

Regenerate the maps from the 1K-JPG downloads:

```
python3 -I tools/pbr_convert.py <dir with extracted ambientCG folders> dist/3d/assets/tex/pbr
```
