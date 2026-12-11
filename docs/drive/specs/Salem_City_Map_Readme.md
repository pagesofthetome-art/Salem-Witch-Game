# Salem City Map and Feature Index — v0.4

## What this is

This is the current working map baseline for the Salem Witchcraft Game: a zoomable web map with switchable City and MassGIS layers, clickable GIS features, and a searchable/exportable feature index for the map area currently on screen. Historic inventory points/districts, state road centerlines, and on-demand OpenStreetMap street-detail markers add architectural and street-level context.

Open `Salem_City_Map_Prototype.html` while online. The map streams its basemap and GIS features from their source services; it does not contain a downloaded city-wide GIS package. Choose a feature category, use **Refresh visible index** after panning or zooming, then **Export CSV** to save the current viewport's records. Categories cover buildings, parcels, streets, parks/trees/open space, water/wetlands, historic resources, and a comparison building layer. At zoom 15 or closer, the **Load icons in current view** button can query OSM-tagged trees, lamps, mailboxes, signs, street furniture, parking anchors, crossings, and pedestrian ways. The car glyph marks mapped parking features as placement hints, not observed vehicles. Mapped crossing tags are not a complete painted-road-marking survey; lane lines, arrows, stop bars, parking paint, and curb paint still need authored, rights-cleared reference data.

## Current layer plan

| Map content | Source | Game use | Current limitation |
|---|---|---|---|
| Building roofprints | Salem GIS Building Footprints service | Place a mapped exterior shell at each source footprint | City layer metadata says its MassGIS source download was dated Dec. 12, 2023 and assessor edits were included. These are roofprints, not interior geometry. |
| Comparison building roofprints | MassGIS Building Structures 2D | Cross-check coverage and shape changes | Statewide roofprints over 150 sq ft; not room layouts or ground-surveyed outlines. |
| Tax parcels | Salem Tax Parcels FY2024 | Cross-reference buildings to parcel identifiers and address records | A parcel can contain more than one building; parcel polygons are not building outlines. |
| Roads and street names | SalemRoads + MassGIS Roads, with OSM basemap for orientation | Compare street centerlines and names; base road graph | These are road centerlines, not a complete sidewalk, curb, paint-marking, or driveway survey. Verify attribution and currentness before an offline package. |
| Parks and public grounds | Salem Parks Details | Public squares, parks and walkable green areas | Confirm access and feature freshness before player routing. |
| Street trees | Salem Street Trees + optional OSM tree markers | Street-side tree placement and neighborhood variation | Inventory update date and completeness need confirmation; missing map tags do not prove absence. |
| Open space | MassGIS Protected and Recreational OpenSpace | Parks, conservation land and open-space context | Ownership and access vary by feature. |
| Water and wetlands | MassDEP / USGS / MassGIS 1:25,000 hydrography | Shoreline, rivers, ponds, streams and wetlands | Generalized environmental mapping, not a survey or navigation chart. |
| City boundary | SalemTownMask | Whole-city extent and map clip reference | Confirm geometry semantics and projected CRS in the production extract. |
| Historic buildings and resources | Massachusetts Historical Commission / MassGIS MACRIS inventory | Recorded historic names, addresses, designations, construction years, and architectural-style references | Source attributes can be inconsistent or lag present conditions; a point is not a surveyed footprint and does not prove the building still exists. |
| Local historic districts | Salem GIS local district polygons | Prioritize buildings for facade-reference and historic-context review | District boundaries do not identify every historic property; confirm the layer's refresh date with the City. |

`Salem_Map_Layer_Index.csv` is the source register with direct service links, source notes, and map-use caveats. `Salem_1to1_Worldspace_Spec_v0.1.md` sets the game-meter coordinate, movement, map, camera, streaming, pathworking, and day/night defaults. `Salem_Asset_Use_Catalog.csv` inventories the known Drive asset packs and outstanding custom-kit needs. `Salem_Map_Feature_Index_Template.csv` defines the shared index for buildings, parcel records, street segments, nature areas, water features, and historic resources. `Salem_Building_Index_Template.csv` adds the per-building coordinate, shell, exterior mesh, interior, navmesh, NPC, and historic-record fields. `generate_salembuilding_records.py` creates a separate JSON file and working subfolders for every building row in a reviewed citywide CSV.

The live map requests map-relevant fields such as names, addresses, street names, parcel identifiers, historic designations, recorded years/styles, and feature classes. It filters out owner, tax-value, mailing, and contact fields from its visible popups and index queries.

## Building IDs and 3D asset links

`Salem_Building_Index_Template.csv` defines the record to use for every mapped building. The live prototype creates provisional IDs like `SAL-BLDG-CITYFP-<source feature id>` for city footprints. Other feature types use source-prefixed IDs such as `SAL-PARCEL-FY24-<source feature id>`. Those IDs are a working crosswalk only: freeze a local GIS snapshot and verify source object IDs before assigning final production IDs. Historic inventory points and district polygons are shown as separate records; they are not automatically matched to building footprints yet. Add a historic record ID to a building only after address/geometry review.

The 500 low-poly shells are a style library, not 500 verified one-to-one Salem building recreations. Link them through `ShellAssetID` only after comparing the shell's frontage, footprint, massing, roofline, age/style cues, and scale to the target building. Keep the original asset as a separate reference when a shell is modified for a specific location. `Salem_Asset_Use_Catalog.csv` maps the uploaded Drive packs to building, vehicle, utility, fence, and street-prop jobs and lists asset categories still missing.

## Interior and floorplan tracking

Each building row has fields for a floorplan URL, source type, rights status, and permission evidence. Prefer owner-provided, public-domain, or expressly licensed plans. A real-estate listing's public availability does not by itself establish permission to reproduce the plan or build a commercial game interior from it; keep the rights field `unreviewed` until the source and reuse permission are documented. If no usable plan exists, mark the interior as an original fictional layout inspired by the building's exterior and documented public facts.

## Map coordinate and game export plan

1. Request a local copy of the City's building, road, parcel, park, and tree layers for a frozen production baseline using the [City of Salem GIS & Maps page](https://www.salemma.gov/231/GIS-Maps), which includes its GIS data request route and technician contact.
2. Record each source's CRS, update date, attribution, and license in the layer register.
3. Join buildings to parcel/address identifiers where source fields support a reliable match; manually review unmatched and multi-building parcels.
4. Create a canonical `BuildingID` independent of the live service object ID; retain the original source ID as a crosswalk.
5. Convert geographic coordinates to local game meters using a documented Salem origin and a suitable Massachusetts projected CRS; use that same transform for footprints, roads, trees, and portals.
6. Build the Android map as streamed or tiled geometry with level-of-detail ranges; create separate indoor scenes from cleared plans or original layouts.

## Source and use notes

- Do not use Google Maps or Street View imagery as source geometry for this game map. Use the City of Salem and MassGIS records listed here, plus properly attributed OpenStreetMap data for the live basemap. Google's published terms restrict extracting or creating mapping datasets from its map content.
- This prototype requires internet access and third-party CDN libraries. It is for source review and planning; its map tiles and live feature services should not be treated as an approved offline redistribution package.
- This is an early coverage pass, not a verified complete inventory. Historic districts, parcel boundaries, addresses, alleys, private paths, coast access, terrain, cemeteries, and individual building use should be reconciled against authoritative source layers before production.

## Version history

- **v0.1** — Initial live map prototype, City/MassGIS layer register, and building-to-shell/floorplan index template.
- **v0.2** — Added FY2024 tax parcels and category-based visible indexes for buildings, parcels, streets, nature/public space, water/wetlands, and comparison footprints; added a shared feature-index template and corrected provisional IDs.
- **v0.3** — Added Massachusetts historic inventory and Salem local historic-district overlays; included historic designation, recorded year, and architectural-style fields in feature exports and building records.
- **v0.4** — Added weekly MassGIS road centerlines, on-demand OSM object and pedestrian-way icons, a 1:1 world/AI/camera/day-night production spec, Drive asset-role catalog, and a per-building JSON scaffold generator. Clarified that street markings and actual parked-car placements need separate evidence.
