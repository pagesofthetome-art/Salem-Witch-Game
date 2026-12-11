# AI 2, round 2: street trees, street clutter and pedestrians

**Lane:** characters & environment → **trees, props & people**
**Branch:** `ai/r2-trees-props`
**Read first:** `VISUAL_STANDARD.md` (shared by all three helpers). It covers the S25 defects, the reference captures and their rules, the palette, assets and the phone budget.

Your round-1 character system is merged. The owner sees 22 pedestrians at 60 fps on High on a Galaxy S25. Round 2 fills the streets with what a real Salem block has: varied street trees and the small clutter that makes a sidewalk believable, all placed from evidence.

## Files you own

| File | What you own in it |
|---|---|
| `dist/3d/trees.js` | All of it. `buildTreeKit(group, trees, H, mats, opts)`: return `true` when you built the cell's trees. |
| `dist/3d/props.js` | All of it. **New this round.** `buildProps(group, cell, ctx)` is called once per cell after trees. Read the header comment for `ctx` (`H`, `mats`, `index`, `lines`, `colliders`, `posts`, `quality`). |
| `dist/3d/characters.js`, `dist/3d/character-materials.js` | All of them |
| `dist/3d/main.js`, `dist/3d/index.html` | Yours as before; keep changes small and say why |
| `dist/3d/assets/trees/`, `dist/3d/assets/props/`, `dist/3d/assets/characters/` | New files only with a CC0/MIT-class licence next to them |

Do **not** touch `meshes.js`, `sky.js` or the `square.js` crosswalks (AI 1), or `buildings.js`, `frontages.js` (AI 3). If you need something from them, ask in your hand-back.

**Already done by the manager:** trees whose point falls inside a carriageway are now dropped in `meshes.js` before your kit is called (S25 defect 6, the trunk in the road at Holyoke Square). Your kit receives only trees off the carriageway.

## Tasks, in order

### 1. Street trees with variety (S25 defect 7)

Every tree is the same instanced cone in five greens. Replace it in `trees.js`:

- **Three to five species shapes**, all low-poly and procedural:
  - a broad, rounded crown (maple or linden type);
  - a tall vase shape (elm or zelkova type);
  - a narrow columnar tree;
  - a small ornamental (pear or cherry type) for narrow sidewalks.

  Pick the shape from the tree's size class and a hash of `t.id`. Where the street-tree data has a species field, use it. Check the data in `dist/data/salem/` and say which fields you used.
- **Size from the data and the setting.** Big canopies on wide streets and in parks; small ornamentals where the sidewalk is under ~2.5 m. Keep the trunk at the GIS point.
- Add canopy colour per species within the palette (§4), with slight per-tree variation. Trunks should be darker and thinner than now.
- **Draw calls:** one `InstancedMesh` per species part (trunk + crown), per cell. On Low, return `false` (keep the built-in cones) or one merged instanced mesh.
- Check against the Essex St, Washington St, Holyoke Square and Barton Square captures: species mix, spacing, and whether tree pits/grates appear (if so, add a dark square grate at the base, batched).
- Keep the square's hedges and shrubs (`id` starting `shrub`/`hedge`) looking like hedges, not trees.

### 2. Street clutter kit in `props.js` (defect 8)

The asset catalog lists a "custom low-poly street-prop kit" as needed and not yet made. Build it procedurally (no pack files):

| Prop | Placement rule (until a capture says otherwise) |
|---|---|
| Fire hydrant | At the kerb, near corners, ~90–120 m apart |
| Street-name sign (green blade on a post) | One per junction corner, at the kerb |
| Stop / one-way signs | Only where captures show them |
| Parking meter / pay station | Downtown streets where captures show them |
| Bench, trash can | Squares and downtown blocks, from captures |
| Utility / light pole and wires | Side streets, from captures; not duplicating the lamps in `meshes.js` |
| Bollards | At pedestrian-only edges (Essex St blocks, the square) |
| Manhole / storm grate | On the carriageway, flush, decal-thin |

- Put props only where `ctx.index.at(x, z) === 1` (sidewalk), on plazas, or flush on the road for grates. Never in a doorway: keep 1.2 m clear of `ctx.colliders` edges that face a street.
- **Batch:** one `InstancedMesh` per prop part per cell. Thin posts go into `ctx.posts` as `[x, z]` (free collision). Larger props return building-style colliders `{ ring, box, top, base }`.
- **Evidence:** for each street you dress, list the captures (`drive_id`) you based the clutter on. Streets without captures get only the rule-based basics (hydrants, name signs). No invented storefront signs; shop signs belong to AI 3.
- **Signs:** generic text only. Street-name blades may show the real street name (that is public geography); no business names or logos.

### 3. Pedestrians stay on paving (defect 9)

The owner saw a pedestrian on a grass strip. `walkSurfaceAt` accepts any point where `RoadIndex.at() === 1`. The sidewalk *band* in the index can be wider than the visible slab, and at some junctions grass terrain shows over paving (AI 1 is fixing that terrain bleed).

- Find the spot (Holyoke Square / Gedney area) and decide which it is. If the route leaves the visible slab, tighten the route offset to the slab's centre (`w + side * 0.5`) and reject points closer than 0.3 m to the slab's outer edge.
- Pedestrians should keep 0.6 m clear of props, poles, hydrants and trees (use the same `posts` list).
- Optional: pedestrians cross only at crosswalks once AI 1's crosswalk layout lands. Until then, no road crossings.

### 4. Pedestrian look (small)

Check clothing colours against the street captures (muted, seasonal; no brand logos). Keep the CC0 UAL1 mannequin pipeline; only adjust materials in `character-materials.js`.

## Done means

1. S25 defects 7, 8 and 9 are fixed, each with a before/after **match-shot pair** (street + aerial, Clear 12:00), citing the `drive_id`s used.
2. From the aerial over the 49 cells around the Essex St spawn: no tree, prop or pedestrian on a carriageway (except flush grates), and none inside a building.
3. Budget held (VISUAL_STANDARD §6). Report `renderer.info.render` triangles/calls on High and Low before and after.
4. No console errors. Low quality still works. The single-file build still loads.
5. Your hand-back lists every placement rule you used, which streets were evidence-based and which rule-based, and what is estimated.
