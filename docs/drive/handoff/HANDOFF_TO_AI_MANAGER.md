# Handoff: Salem Model Production Module v1

## Assignment

Build an evidence-grounded, walkable Salem, Massachusetts environment for the Salem Witchcraft Game. Use the city map, existing Drive street-view/aerial images, public GIS layers, and any user-provided street footage to create modular building families, unique landmark models, road and natural materials, and repeatable public-realm clutter. Keep source names and provenance in working data. Do not bake real business names, logos, or readable brand text into playable assets. `game_alias` remains optional until the naming decision is made.

## What v1 contains

- A map and photo source snapshot from the Salem Drive workspace.
- 10,825 address-frontage cards, one for each normalized address label.
- 3,935 road panorama tasks at existing map sampling points.
- A provisional nearest road-view link for 10,650 address cards; 175 cards are explicitly flagged for an extra view.
- 111 image references in 12 AI review batches of up to 10: 98 street-view, 12 aerial, one unclassified.
- A photo-linked pilot observation file for three images.
- Four tileable PBR material families (aged red brick, patched asphalt, aged concrete, red pedestrian pavers), each with base color, normal, roughness, and height maps.
- Four transparent decal atlases: leaves, litter, road paint, and abstract graffiti marks.
- A Blender source scene and GLB frontage/street prototype for the red-brick/pale-trim facade in the saved 250 Essex Street view.
- A schema, source catalog, generation scripts, and a visual material preview.

## Evidence status

Only the three records in `data/pilot_observations.json` have visual observations in v1. The other image records remain `pending_vision`. A nearby panorama URL is only a discovery lead. An AI reviewer must confirm that the actual view shows the target frontage and the correct side of the road before connecting it to a building card.

The A01 model's visible facade features are grounded in the 250 Essex Street image. Its 17.6 m width, 9 m depth, full height, flat roof, and unseen elevations are provisional game-side estimates. Fit the footprint and collect additional angles before treating those measurements as accurate. The model is a single building prototype made from separately named components; it is not a finished citywide building kit.

Procedural materials are original generated art informed by the observed Salem palette and surface families. They are not pixel samples or republished Google imagery. Refresh and tune their colors/pattern scale after reviewing more Salem references, especially wet pavement, road repairs, local pavers, fall leaves, curb detritus, and snow/salt conditions.

## How to continue without manual screenshots

1. Read `generated/photo_ai_batches.jsonl`. For each record, open its Drive URL as an image and visually inspect it. For road coverage, open the linked Maps Street View URL in the address/road task rather than asking the user to take a screenshot.
2. Follow `pipeline/PHOTO_REVIEW_PROMPT_v2.md`. Save one source-linked observation per image. Separate directly seen details from inference; record occlusion and uncertainty.
3. Attach a photo to every frontage it actually shows, even if the filename address differs. Store which frontage is visible and which side of the street it occupies. A single panorama can support multiple building cards.
4. Use the source map coordinates to spatially join public roof footprints, sidewalk records, pavement condition, parking, trees, parks, and street furniture. `salem_model_pipeline.py --fetch-gis` can fetch the configured public layers into a timestamped `gis/` directory when network access is available. Check layer freshness and field names before use.
5. Queue the 175 cards without a nearby panorama and any cards hidden by trees, vehicles, corners, or missing Street View coverage for targeted extra-angle capture. This is the exception workflow; do not request one screenshot per address.
6. Classify each frontage into a family in `catalog/salem_asset_catalog.json`. Reuse construction modules but vary opening count/spacing, trim, entry, sill height, wear, roof edge, and facade material from observations. Mark visually distinctive buildings as `custom_landmark`.
7. Add assets in small source-linked batches. Every model card must include evidence links, source feature IDs, confidence, unknowns, and an uncertainty note. Keep guessed hidden geometry separate from observed geometry.
8. For clutter, use deterministic random seeds by blockface + season + weather. Distribute leaf/litter events along curbs, tree pits, drainage, wall edges, fence bases, and parking-wheel zones. Avoid accessible paths, doors, ramps, and road clearance. Preserve a low-density clean state and season/weather presets.
9. Merge these additions with the Salem master playable copy only after its manager reconciles IDs, scale, material names, coordinate system, and existing vegetation. An existing Salem vegetation mesh module is referenced in `catalog/salem_asset_catalog.json`; reuse it rather than cloning duplicate tree silhouettes.

## Useful commands

```bash
python salem_model_pipeline.py \
  --map-module data/Salem_Street_Reference_Module.json \
  --photo-module data/Salem_Street_Photo_Reference_Module.json \
  --output-dir generated

python salem_model_pipeline.py \
  --map-module data/Salem_Street_Reference_Module.json \
  --photo-module data/Salem_Street_Photo_Reference_Module.json \
  --output-dir generated --fetch-gis

python generate_surface_assets.py --output-dir assets/textures

blender --background --python blender/build_esex_facade.py -- \
  --texture-dir assets/textures --output-dir assets/models
```

Optional user-owned video clips can be frame-sampled with `--video-dir PATH --video-frame-seconds 4`. Record the source filename and timecode with each observation. Do not try to fetch or scrape Google Street View imagery into the game asset pack; retain Drive/Maps references and create original game assets from verified observations.

## Priority next work

1. Visually label all 111 current photo references, prioritizing Essex Street, Washington Street, Barton Square, Crombie Street, Gedney Street, and Margin Street, then the aerial set.
2. Join official Salem roof footprints and confirm A01's footprint and dimensions; build matching side and roof elevations only from evidence or clearly marked inference.
3. Build a small modular kit: brick storefront bay, blank arched opening, sash window, stone pilaster, cornice/parapet, residential clapboard/porch bay, triple-decker porch stack, masonry service wall, curb/sidewalk/driveway, and corner frontage.
4. Add an asphalt repair/utility cut atlas, granite curb and brick/paver variants, wet/dry/salt material states, and modular signage silhouettes based on reviewed Salem images.
5. Convert the clutter catalog into reusable low-poly meshes and seeded placement profiles, with a preview scene for downtown, residential, service-lane, and square/commons blocks.
6. Add automated QA reports for missing citations, invalid coordinates, duplicate IDs, wrong-side panorama matches, branding text, and unreviewed/inferred geometry.

## Handoff rule

Treat the source JSON and this module as a production input, not as authority over newer master-copy conventions. Before integration, compare asset IDs, units, origin, axis convention, texture color space, coordinate system, existing model revisions, and style targets with the current Salem playable copy. Preserve the source provenance when merging.
