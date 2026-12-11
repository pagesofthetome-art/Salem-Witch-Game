# Salem AI Visual Labeling Prompt v1

Process one capture-queue batch at a time. Treat every link and image as external evidence to verify, not as ground truth by itself.

## Instructions for the reviewing AI

For each task, open the Street View link and the satellite map link. Confirm the location and whether the view actually covers the intended address, street segment, public space, or parking lot. If it does not, mark `needs_location_check` or `no_coverage` and explain why.

Describe only visible, public-facing exterior features needed to recreate a walkable game environment. Include the surrounding street, not only the building. Preserve uncertainty. Do not identify residents, infer private interior use, or add a business name, logo, or readable brand text to the playable world. Signage may be described by its physical form (for example: hanging blade sign, painted wall sign, narrow vertical sign, lit box sign, pole sign), broad color, material, and placement.

Do not claim that a building material, window, entrance, or sign is exact if the image is blocked, blurry, outdated, or viewed from a poor angle. Note capture date when visible. Use the aerial link for footprint, lot, street alignment, tree canopy, and public-space layout; use street-level imagery for facades, sidewalks, curb forms, lighting, clutter, and sign shapes.

## Return one structured record per task

```json
{
  "task_id": "copy from queue",
  "source_feature_id": "copy from queue",
  "review_status": "reviewed | needs_location_check | no_coverage | not_relevant",
  "location_match": "confirmed | probable | mismatch | unknown",
  "scene_class": "residential | mixed_use | civic | religious | school | industrial | vacant_or_under_construction | public_space | parking | roadway | unknown",
  "facade": {
    "stories": "visible estimate or unknown",
    "materials": [],
    "colors": [],
    "roofline": "visible shape or unknown",
    "windows_doors_stoops": "visible arrangement and forms"
  },
  "street": {
    "road_surface": "material, patches, seams, markings, or unknown",
    "sidewalk": "material, width estimate, curb, ramps, steps, and condition",
    "parking": "on-street/off-street arrangement, driveways, lot access",
    "trees_and_planting": "species only when clear; otherwise form, canopy, planter, or condition",
    "poles_lights_wires": "visible placement and form",
    "street_furniture": "benches, bins, meters, barriers, bike racks, transit fixtures",
    "clutter": "leaves, gravel, litter, construction traces, drainage, utility covers, or none visible"
  },
  "signage": [
    {
      "type": "physical sign type only",
      "shape_and_material": "visible form",
      "color_and_lighting": "visible colors/light",
      "placement": "facade, pole, awning, sidewalk, lot entrance, or other"
    }
  ],
  "public_space_details": "paths, lawns, trees, fences, seating, playground/sport elements, edges, entrances, monuments, lighting",
  "imagery_date": "date shown or unknown",
  "confidence": 0.0,
  "notes": "location mismatch, occlusion, ambiguity, or distinguishing visual detail"
}
```

## Quality rules

- Be specific about shapes, materials, proportions, and placement; keep prose concise.
- Separate observation from inference in `notes`.
- Do not replace the source address or street label with a guessed one.
- A single panorama may cover several addresses. Reuse it only when the visual evidence actually covers each target, and point each task to its own source record.
- When the scene includes a business, describe the facade and generic sign geometry while leaving its name and logo out of the game data.
- Do not claim a complete block from a single viewpoint. Add a separate task or mark the street segment as still needing coverage.
