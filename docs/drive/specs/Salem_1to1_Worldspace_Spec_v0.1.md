# Salem 1:1 Game World — Production Spec v0.1

## Goal

Rebuild the walkable City of Salem, Massachusetts as a full-size game world for Android, with a true-scale street network, building footprints, individual exterior models, optional interiors, street props, NPC navigation, a day/night cycle, first- and third-person cameras, a minimap, and a full world map.

This document records implementation defaults and data rules. It does not claim that every structure or street object has been surveyed or modeled yet.

## Scale and coordinate system

- **World scale:** 1 game unit = 1 metre. Do not shrink Salem to reduce travel time.
- **Spatial preparation:** normalize GIS geometry to NAD83 / Massachusetts State Plane Mainland metres, EPSG:26986, then subtract one fixed Salem origin to produce local game coordinates. MassGIS identifies EPSG:26986 as its standard vector-data coordinate system. genui{"citation":{"ref":"turn570549522search0"}}
- **Elevation:** use a Salem elevation/terrain source with vertical units recorded separately. Keep vertical scale at 1:1 after checking the source datum and units.
- **Origin:** choose and freeze the origin after the City/MassGIS production extract is obtained. Store the source CRS, origin coordinates, transform version, and resulting local XYZ in the project manifest.
- **Footprints:** map a building to the GIS polygon first. A roof outline is only a starting shape; verify ground contact, additions, porches, and outbuildings before modeling.
- **Streaming cells:** use provisional 256 m × 256 m world cells, with tighter interior scene loading. Adjust the cell size after the first Android performance pass without changing world scale.

## Street and object map

Use the City of Salem road layer for local street alignment, MassGIS Roads as a statewide centerline cross-check, and OSM pedestrian paths/crossings as supplemental walkability detail. The MassGIS Roads dataset includes street names, address ranges, geographic, and roadway attributes. genui{"citation":{"ref":"turn237734308search0"}}

The map prototype's street-detail button queries only the visible, zoomed-in area for OSM-tagged trees, lamps, mailboxes, signs/signals, furniture, parking anchors, and crossings. Tags such as `amenity=post_box`, `amenity=bench`, and street-lamp tags are recognized OSM feature types. Coverage varies; a missing marker must never be treated as proof that an object is absent. OSM tile and API services have usage policies, so do not bulk-query the whole city or package public-server responses as an offline dataset without reviewing the provider's terms. genui{"citation":{"refs":["turn237734308search3","turn237734308search9"]}}

Cars in the asset collection are for authored parked-car/traffic dressing. Parking markers are only placement hints; they do not identify cars observed at a particular time. GIS can supply road lines and some crossings, but it does not reliably record every painted stop line, lane arrow, curb cut, sign face, light fixture, mailbox, or item of sidewalk clutter. Add those from rights-cleared local references and mark the confidence of each placement.

## One record and model workspace per building

Every building receives a stable `BuildingID` and a separate record file. The live service's object ID is a source cross-reference, not the permanent game identity. The record generator creates a folder per building when a complete, reviewed building index is available.

```text
Salem_Buildings/
  <DistrictOrCell>/
    <BuildingID>/
      building.json
      references/exterior/
      references/interior/
      model/source/
      model/export/
      interior/
      navigation/
```

Each record tracks the source footprint, verified address, parcel cross-reference, historic record, exterior references and rights, selected modular kit parts, source Blender file, game GLB, LODs, floorplan rights, interior mesh, entrance, navigation status, and NPC schedule package. The 500 shell GLBs are a reusable shape library. They are not 500 address-verified matches, and one shell may be customized into a building-specific file only after comparison with the mapped structure.

## Exterior and interior fidelity

For each building, use an evidence packet: GIS footprint, verified address, rights-cleared exterior references, historic inventory when available, and field/owner/municipal documentation where possible. Preserve the real frontage, footprint, height/massing, roof profile, openings, and street relationship where sources support them. Record uncertain details as uncertain; do not invent them as verified facts.

Build a home-grown modular kit for repeated architectural parts (wall bays, corners, windows, doors, stoops, porches, roof edges, chimneys, dormers, foundations, signs, fences, and service entries), then author unique facade combinations per building. Store the building-specific model and its source files separately from shared kit assets.

Interior plans should be used only when their source and reuse rights are documented. Public listing access alone does not establish permission to reproduce a floorplan. Where no cleared plan exists, mark the interior as an original fictional layout and avoid representing it as a verified real interior.

## Traversal, cameras, map, and NPC pathworking

- **Player movement defaults:** walk 1.35 m/s and jog 2.7 m/s, with a tunable accessibility range. These are game defaults, not a claim about every player's gait.
- **Travel-time rule:** estimated travel time = navigable path length in metres ÷ selected movement speed in m/s. Do not compensate for Salem's size by scaling the map down.
- **Navigation hierarchy:** a city pedestrian graph for sidewalks, paths, crossings, alleys, and public connections; local navmesh for building grounds; per-interior navmesh for rooms and stairs. NPCs cross a road only at a mapped/authored crossing node.
- **NPC packages:** each named character has authored identity, motives, schedule, destinations, and constraints. Generic NPCs use schedule templates. Store each building entrance and each allowed NPC doorway/portal explicitly; private lots and closed structures are not public paths.
- **Cameras:** a touch-friendly first-person/third-person toggle, with persistent sensitivity, camera distance, and collision settings. Both camera modes use the same player capsule and world transform.
- **Maps:** full-world map and minimap share the same local coordinate transform, north orientation, player position, quest pins, and visibility toggles. Building outlines, roads, nature areas, and detail icons can be toggled independently.
- **Day/night:** provisional default: one in-game 24-hour cycle per 60 real minutes, adjustable in settings. Drive sun angle, sky, street lights, shop lights, NPC schedules, and ambient sound from the same simulation clock. Use the selected date/season to set the daylight curve.

## Android performance plan

- Stream 256 m cells around the player; retain the full city in the geographic index but only keep nearby detailed meshes active.
- Use high-detail collision and facade meshes nearby, simplified LODs at block distance, and low-cost silhouettes farther away.
- Load interiors as separate scenes when an authorized entrance is entered; preserve a global doorway/return transform.
- Keep map data, render meshes, collision, navigation, and source references as separate layers so map accuracy is not reduced to meet frame rate.
- Establish triangle, material, texture, memory, and frame-time budgets with the first representative Salem block on the target Android device.

## Source and coverage ledger

1. **Roads, buildings, parcels, nature:** City of Salem GIS and MassGIS datasets in `Salem_Map_Layer_Index.csv`.
2. **Street details:** OSM markers are an optional, live, viewport-only reference layer. The UI labels parking points as placement anchors, not actual cars.
3. **Exterior images:** source only from rights-cleared photographs, owner/municipal materials, licensed sources, or independently captured references with permissions recorded.
4. **Historic descriptions:** MassGIS/MHC and Salem historic-district records are references; MHC warns attributes may be inaccurate or may not reflect present conditions.
5. **Floorplans and interiors:** store source URL, author/provider, date, rights status, evidence, and whether the game interior is verified or fictional.
6. **Unmapped/uncertain objects:** record `confidence=unknown` and leave them for authored placement or field review. Never infer absence from a missing GIS tag.

## First implementation sequence

1. Freeze a citywide City/MassGIS extract and a source/CRS manifest.
2. Generate one JSON record per building from the complete footprint index.
3. Select a representative downtown block; reconcile its roads, sidewalks, footprints, historic records, street props, and imagery.
4. Build the first modular facade kit and 10–20 building-specific exteriors for that block.
5. Add the pedestrian graph, entrances, interior scene, and a small NPC schedule set.
6. Validate metre scale and travel time with a known route, then add the map/camera/day-night systems and expand by world cells.

## Current status

The live map is a planning/reference prototype. It streams public GIS and OpenStreetMap information online, queries street-detail objects only when requested, and indexes only the visible map area. The citywide 1:1 game dataset, per-building record set, 3D building files, interior meshes, navigation meshes, NPC schedules, and lighting cycle remain to be generated from the reviewed production data.
