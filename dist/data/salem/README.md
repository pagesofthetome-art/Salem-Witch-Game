# Salem citywide GIS snapshot

Captured 2026-12-09 UTC. The web preview loads local 256 m cells from this folder, with live hydrography requested as an optional overlay. Coordinates use EPSG:26986 relative to easting 249573.847 m and northing 918947.977 m; game X is east and game Z is negative north. One game unit is one metre.

## Included coverage

- 11,474 Salem municipal building roofprints
- 2,340 road centerline/inventory features
- 5,497 mapped street-tree points
- 45 mapped park/open-space polygons
- One generalized municipal boundary polygon, used as the walkable edge
- 310 spatial cell files, indexed in `manifest.json`

Buildings are clipped by a centroid-in-city check; source values are retained where present. Roofprints are two-dimensional footprints. The renderer estimates missing heights, roof shapes, and façade details. These are not verified per-building 3D surveys. The map has no real property floorplans or complete interiors. Tree and park records are public GIS features, not a complete inventory of all vegetation or natural land.

## Sources

- [City of Salem Building Footprints service](https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Building_Footprints/FeatureServer)
- [City of Salem Roads service](https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/SalemRoads/FeatureServer)
- [Salem Street Trees service](https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Salem_Street_Trees/FeatureServer)
- [Salem Parks Details service](https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Salem_Parks_Details/FeatureServer)
- [MassGIS municipal boundaries service](https://services5.arcgis.com/MzDTvcMx2K6Svy8O/ArcGIS/rest/services/MAmunicipalities/FeatureServer), filtered to `TOWN_ID = 258`

The boundary service describes generalized municipal outlines based on historic surveyed boundary arcs, with a generalized coastal line. It is suitable for city-scale navigation and presentation, not legal parcel or shoreline surveying. Source metadata, field selections, counts, and timestamps are retained in the manifest.

## Regeneration

The capture and conversion scripts are in `tools/`. A new capture should be dated and reviewed before replacing the bundled snapshot. Keep a previous manifest and record changes in the project activity log.
