# Salem Witchcraft Game — Live Work Log

This is the ongoing project log for map, assets, tools, and game-engine work. Update this file whenever project work changes the shared map, data pipeline, or playable prototype. Keep decisions, source dates, rights status, and unfinished work visible so another worker can continue safely.

## Current milestone

**Milestone:** City-scale GIS blockout and Android game-runtime foundation.

**Active work:** Snapshot Salem's public building/road/tree/park layers; prepare a 1:1 local-meter dataset; build a Godot project that can stream that data, create walkable 3D blockout geometry, and host RPG systems.

## Project decisions

- World scale is 1 game unit per metre.
- Normalize source geometry to NAD83 / Massachusetts State Plane Mainland metres (EPSG:26986), then subtract one frozen origin for local coordinates.
- Stable IDs retain the GIS source layer and source feature ID; source IDs remain crosswalks, not claims of permanent municipal identity.
- GIS roofprints and road centerlines are reference geometry. Heights, façade details, sidewalks, interior plans, and small street objects retain explicit confidence/provenance states.
- StreetView-derived building or object datasets are not part of this pipeline. Use public GIS, OSM under its attribution/database terms, and references with documented reuse rights.
- Per-building files are generated from reviewed GIS records. Unique building models are only marked complete after a reference-based review.
- Build project-specific RPG systems in the game runtime; keep the initial renderer/tooling practical for Android and low-poly PSX-style assets.

## Source inventory notes

Initial live ArcGIS metadata query on 2026-12-09 returned:

| Source | Layer | Live feature count | Notes |
|---|---:|---:|---|
| Salem Building Footprints | 0 | 11,636 | City service describes roofprints and a 2023 MassGIS-derived baseline with edits; footprint polygons do not provide verified ground outlines or building heights. |
| SalemRoads | 0 | 2,340 | City road geometry and road attributes include street names, lane/sidewalk/curb-related fields; codes and width semantics require review before using them as exact measurements. |
| Salem Street Trees | 0 | 5,508 | Point inventory; species/site fields are available; coverage and maintenance dates still need review. |
| Salem Parks Details | 1 | 45 | Polygon layer; verify access and currentness before gameplay routing. |

Counts are from a live source query and may change. They are not the same as a reviewed, frozen production snapshot.

## Work history

### 2026-12-09 — Map baseline v0.4

- Updated the live map prototype with Salem and MassGIS road overlays and viewport-only OSM detail icons for tagged trees, street lights, mailboxes, signs/signals, street furniture, parking anchors, mapped crossings, and pedestrian paths.
- Clarified that parking markers are placement hints rather than observed parked cars, and that mapped crossings do not form a complete painted-road-marking survey.
- Added a source/layer index, building index template, feature index template, 1:1 worldspace specification, asset-use catalog, and per-building JSON-folder generator.
- Updated the shared Drive map folder and archived `Salem_City_Map_and_Index_v0.4.zip`.

### 2026-12-09 — Engine and city data foundation (in progress)

- Confirmed Godot 4.7.2 and Blender 4.3.2 are available in the workspace.
- Found 500 generated Salem-inspired building-shell GLBs and a separate first 16-model Salem low-poly prop library. These are reusable assets, not building-address matches.
- Confirmed the official Salem GIS feature services respond to direct read queries. Next: produce a dated, safe-field, EPSG:26986 snapshot; split it into streaming cells; create a Godot Android project that consumes those cells.
- Do not silently infer exact building heights, road widths, interior layouts, or unrecorded object placement. Keep estimates labeled as blockout data until verified.

## Next steps

1. Snapshot City building footprints, Salem roads, street trees, and parks with safe selected fields and recorded source metadata.
2. Convert the geometries to local metres and partition them into streaming cells; retain a manifest and checksums.
3. Build the Godot prototype with player movement, first/third-person camera toggle, day/night clock, minimap/world map, cell streaming, building/road blockout, and RPG/NPC hooks.
4. Make one representative downtown route and one mixed-use/public-space route playable; verify scale and connectivity against the source coordinates.
5. Add reference review and per-building model assignments as a separate asset-production pass.

## Change log format

Append a dated entry after each meaningful work session. Include artifacts changed, data counts/source snapshot date, implementation state, decisions, unresolved risks, and Drive links/IDs where available. Never report a planned component as implemented.
