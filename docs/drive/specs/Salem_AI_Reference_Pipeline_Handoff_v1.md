# Salem Walkable Map — AI Reference Pipeline Handoff v1

## Purpose

Create an accurate, walkable Salem, Massachusetts game map using public GIS geometry and AI-labeled exterior references. The target includes street layouts, building frontage, sidewalks, road surfaces, public spaces, parks/commons, municipal parking, street trees, lighting, signage forms, and ordinary street clutter.

This module preserves real street names as source labels for now. The JSON has a blank `game_alias` slot so a later map pass can decide whether the game uses renamed streets. Business names and logos are excluded from game labels.

## Deliverables in this module

- `salem_ai_reference_pipeline.py` — standard-library Python collector and generator.
- `Salem_Street_Address_Index.md` — all collected street labels grouped by street, with unique address labels listed beneath each one.
- `Salem_Street_Photo_Queue.csv` — address, road, public-space, and parking review tasks with direct Street View and satellite links.
- `Salem_Street_Reference_Module.json` — joinable source data for roads, addresses, parks/open spaces, public parking, neighborhoods, trees, and generated review tasks.
- `Salem_AI_Visual_Labeling_Prompt_v1.md` — batch prompt and requested visual label schema.

The generator uses the City of Salem's public ArcGIS services. It stores source IDs and coordinates and creates Google Maps links; it does not download or bundle third-party map imagery.

## Current source coverage

The included run was generated on 2026-12-10 from the current public layer responses. See `Salem_Street_Address_Index.md` and the JSON `coverage` block for exact totals. The first extraction found 13,859 address point records, 10,825 unique address labels, 2,340 city road segments, 43 park/open-space polygons, 13 municipal parking polygons, 18 neighborhood polygons, and 5,508 street-tree points. The generated review queue contains 17,850 tasks.

One source row is not necessarily one unique civic address: the source has multiple point records that can share a visible label. The index lists each unique street/address label once; the JSON and queue preserve each source record and its feature ID.

## Run or refresh

Python 3.10 or later is recommended. No external packages or credentials are required.

```bash
python salem_ai_reference_pipeline.py --output-dir generated
```

Optional capture-task settings:

```bash
python salem_ai_reference_pipeline.py \
  --output-dir generated \
  --street-sample-m 60 \
  --address-batch-size 25
```

The script pages the public ArcGIS layers, then writes the Markdown index, CSV task queue, and JSON module. A public service outage or schema change is reported with the layer URL that failed. Run it again later to refresh the source snapshot; keep earlier generated files if you need a historical comparison.

## AI photo review workflow

1. Start from a row in `Salem_Street_Photo_Queue.csv`. Work one `batch_id` at a time; address batches contain up to 25 source points per street.
2. Open the Street View and satellite links. Google Maps URLs select the nearest available panorama and a satellite map centered on the feature coordinate. Confirm the location and imagery date before assigning a label.
3. Use the prompt in `Salem_AI_Visual_Labeling_Prompt_v1.md`. Label visible geometry and materials; do not infer hidden features. Record confidence and any mismatch between point and visible frontage.
4. If an authorized image/screenshot is saved to Drive, write its Drive file ID into `photo_drive_id`. Keep original assets in place and add labels as metadata; do not replace the original image.
5. Set `review_status` to `reviewed`, `needs_location_check`, `no_coverage`, or `not_relevant`. Keep an explanation in `notes` when a task could not be used.
6. Update `Salem_Street_Reference_Module.json` or the downstream map module from the task records and confirmed labels. Preserve source feature IDs for audit and re-generation.

The task queue is deliberately a review queue, not a claim that every coordinate has Street View coverage. A point is often at a building or parcel center. Verify that the opened panorama actually shows the correct side of the street and frontage.

## Merge with the existing photo work

The prior photo-organizing module is [Salem_Street_Photo_Reference_Module.json](https://drive.google.com/file/d/1TX0eXoTLY_lo0W1BkK2P-0bfDMXZvN7J/view?usp=drivesdk) in the existing [Salem photo workspace](https://drive.google.com/drive/folders/1e6VAVLZHhBVtNP9YRGmr9_fyjBJ8unPD). It contains 111 photos already grouped into 14 street/aerial/review folders.

Merge rules:

- Keep each old image's `drive_id`/`asset_key` unchanged. Those are its stable asset identifiers.
- Use the photo's visible address or street label as a cross-reference, and preserve its original confidence and note.
- Add new GIS `source_id` and `task_id` values as separate provenance fields. Do not substitute them for a Drive ID.
- Aerial screenshots can cover multiple streets; keep their `visible_streets` array and do not assign them to one address without visual evidence.
- Keep uncertain labels marked for review. Do not silently promote inferred addresses to confirmed.
- Do not create or infer business names. Public-space names may remain as location names; storefront signs should be labeled by shape, color, material, and sign type only.

## Data sources and limits

- City address points: `https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/FullAddress/FeatureServer/98`.
- City road inventory: `https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/SalemRoads/FeatureServer/0`.
- Parks/open space: `https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Salem_Parks/FeatureServer/0`.
- Municipal parking lots: `https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/City_Parking_Lots/FeatureServer/37`.
- Neighborhoods: `https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Salem_Neighborhoods/FeatureServer/0`.
- Street trees: `https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Salem_Street_Trees/FeatureServer/0`.
- Salem GIS page: <https://www.salemma.gov/gis-and-maps>.
- MassGIS Basic Address Points: <https://www.mass.gov/info-details/massgis-data-master-address-data-basic-address-points>.
- MassGIS Roads: <https://www.mass.gov/info-details/massgis-data-massgis-roads>.

The City road service metadata reports an edit timestamp in 2021. Use its geometry as a useful baseline, and compare changed or missing segments with Salem's current interactive GIS and the current MassGIS Roads dataset before treating the result as final. Address point products can locate building or parcel centers rather than the sidewalk frontage. The public-space and tree layers are visual references, not complete modeling instructions.

The CSV links follow Google's documented Maps URL format for Street View panorama and satellite map views. Panorama availability and capture date can vary by coordinate. The image or panorama remains external; only the link and AI-authored, business-name-free scene labels belong in this game handoff.

## Expected downstream output

Use this module to build a street-level scene graph with stable, joinable entities:

```text
street -> road segments -> sidewalk/crossing features -> address-frontage references
      -> public-space polygons -> municipal parking polygons -> street-tree points
```

Keep source names and game aliases as separate fields. Keep real street names available in the source data for reconciliation, even if the playable copy later uses renamed streets.
