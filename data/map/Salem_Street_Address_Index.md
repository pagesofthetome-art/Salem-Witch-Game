# Salem, Massachusetts — Street and Address Index

Generated from Salem public GIS services on **2026-12-10 00:45 UTC**.

This is a generated, address-by-address source index for the Salem Witchcraft Game’s walkable Salem map. It keeps real street names as source labels for now. The `game_alias` field in the JSON module is left unset so street renaming can be decided later. No business names are included.

## Coverage snapshot

- **Address point records:** 13,859
- **Unique address labels:** 10,825
- **Named streets and road labels in combined index:** 705
- **City road centerline segments:** 2,340
- **Public park/open-space polygons:** 43
- **Municipal parking-lot polygons:** 13
- **Neighborhood polygons:** 18
- **Street-tree point records:** 5,508

Counts are current responses from the cited services at generation time. The address service’s single `fullstreet` field is preserved as the raw source label in the JSON and CSV; address parsing is for grouping only.

## Sources and scope

- City of Salem address points: [https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/FullAddress/FeatureServer/98](<https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/FullAddress/FeatureServer/98>) — address point source IDs, source labels, and point coordinates.
- City of Salem road inventory: [https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/SalemRoads/FeatureServer/0](<https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/SalemRoads/FeatureServer/0>) — road centerlines and available roadway/sidewalk attributes. Its layer metadata reports a 2021 edit timestamp, so validate edge changes against the current City GIS map and the newer [MassGIS Roads dataset](https://www.mass.gov/info-details/massgis-data-massgis-roads).
- City parks/open space: [https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Salem_Parks/FeatureServer/0](<https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Salem_Parks/FeatureServer/0>); municipal parking lots: [https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/City_Parking_Lots/FeatureServer/37](<https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/City_Parking_Lots/FeatureServer/37>).
- Salem neighborhoods: [https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Salem_Neighborhoods/FeatureServer/0](<https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Salem_Neighborhoods/FeatureServer/0>); street trees: [https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Salem_Street_Trees/FeatureServer/0](<https://services9.arcgis.com/nPsFhwkdebYjxn1R/ArcGIS/rest/services/Salem_Street_Trees/FeatureServer/0>).
- Salem GIS & Maps: [city GIS page](https://www.salemma.gov/gis-and-maps) and its interactive GIS map / Street Index Map.
- MassGIS Basic Address Points: [state dataset notes](https://www.mass.gov/info-details/massgis-data-master-address-data-basic-address-points). MassGIS documents that these address point products are updated continually and that point geometry often represents building centroids, with other points at assessor parcel centroids.
- MassGIS address products are useful for a second-pass cross-check: [Basic Address List](https://www.mass.gov/info-details/massgis-data-master-address-data-basic-address-list) and [Master Address Data overview](https://www.mass.gov/info-details/massgis-data-master-address-data).

The City address layer is used as the current point-level inventory. The road list is unioned with address street labels so road segments with no civic-address points remain in the inventory. Separate public-space layers cover parks and municipal lots; trees are supplemental placement references.

The earlier photo module remains separate and unchanged: [111-photo Salem Street Photo Reference Module](<https://drive.google.com/file/d/1TX0eXoTLY_lo0W1BkK2P-0bfDMXZvN7J/view?usp=drivesdk>). Its Drive IDs remain the asset keys when later photo labels are merged.

## Street overview

| Street / source label | Road segments | Address point rows | Unique address labels |
|---|---:|---:|---:|
| A OCEAN AVENUE WEST | 0 | 1 | 1 |
| ABBOTT STREET | 3 | 28 | 28 |
| ABERDEEN STREET | 1 | 4 | 4 |
| ABORN STREET | 6 | 17 | 17 |
| ABORN STREET COURT | 1 | 0 | 0 |
| ADAMS STREET | 2 | 14 | 14 |
| ADMIRALS LANE | 0 | 12 | 12 |
| ALBA AVENUE | 1 | 6 | 6 |
| ALBION STREET | 1 | 29 | 26 |
| ALLEN STREET | 1 | 14 | 14 |
| ALMEDA STREET | 3 | 14 | 14 |
| ALMEDA STREET WEST | 0 | 12 | 12 |
| AMANDA WAY | 0 | 22 | 22 |
| AMERICA WAY | 2 | 52 | 17 |
| AMES STREET | 1 | 8 | 8 |
| ANDOVER STREET | 1 | 7 | 6 |
| ANDREW STREET | 3 | 50 | 23 |
| APPLEBY ROAD | 1 | 11 | 11 |
| APPLETON STREET | 3 | 34 | 31 |
| ARBELLA STREET | 2 | 16 | 16 |
| ARIELLE LANE | 1 | 0 | 0 |
| ARNOLD DRIVE | 2 | 8 | 2 |
| ARTHUR STREET | 1 | 12 | 10 |
| ASH STREET | 1 | 1 | 1 |
| ATLANTIC STREET | 1 | 4 | 2 |
| AUBURN ROAD | 1 | 6 | 6 |
| AURORA LANE | 0 | 48 | 48 |
| AUTUMN VIEW | 0 | 4 | 4 |
| BAKERS ISLAND | 0 | 124 | 2 |
| BALCOMB STREET | 7 | 38 | 36 |
| BARCELONA AVENUE | 3 | 15 | 15 |
| BARNES AVENUE | 1 | 8 | 8 |
| BARNES CIRCLE | 1 | 20 | 20 |
| BARNES ROAD | 4 | 19 | 19 |
| BARR STREET | 2 | 47 | 43 |
| BARR STREET COURT | 1 | 0 | 0 |
| BARSTOW STREET | 1 | 46 | 46 |
| BARTON PLACE | 1 | 4 | 4 |
| BARTON SQUARE | 1 | 15 | 5 |
| BARTON STREET | 3 | 15 | 14 |
| BATES TERRACE | 1 | 0 | 0 |
| BAY VIEW AVENUE | 7 | 62 | 59 |
| BAY VIEW CIRCLE | 1 | 16 | 16 |
| BEACH AVENUE | 7 | 24 | 22 |
| BEACHMONT ROAD | 1 | 5 | 5 |
| BEACON AVENUE | 1 | 2 | 2 |
| BEACON STREET | 2 | 17 | 16 |
| BEAVER STREET | 5 | 49 | 41 |
| BECKET AVENUE | 1 | 5 | 4 |
| BECKET STREET | 2 | 37 | 28 |
| BECKFORD STREET | 3 | 17 | 16 |
| BEDFORD STREET | 4 | 8 | 8 |
| BELLEAU ROAD | 3 | 26 | 26 |
| BELLEVIEW AVENUE | 5 | 37 | 37 |
| BEMIS STREET | 0 | 5 | 5 |
| BENGAL LANE | 0 | 32 | 32 |
| BENTLEY STREET | 1 | 24 | 13 |
| BERRYWOOD LANE | 1 | 7 | 7 |
| BERTINI LANE | 1 | 3 | 3 |
| BERTUCCIO AVENUE | 2 | 23 | 23 |
| BERUBE ROAD | 1 | 6 | 6 |
| BLANEY STREET | 1 | 8 | 4 |
| BLOCK HOUSE SQUARE | 0 | 2 | 2 |
| BOARDMAN STREET | 2 | 53 | 37 |
| BORDER STREET | 2 | 6 | 6 |
| BOSTON STREET | 15 | 137 | 112 |
| BOTTS COURT | 1 | 5 | 5 |
| BOW STREET | 2 | 23 | 23 |
| BRADFORD STREET | 3 | 20 | 19 |
| BRADLEY ROAD | 3 | 15 | 15 |
| BRENTWOOD AVENUE | 2 | 6 | 6 |
| BRIDGE STREET | 51 | 205 | 147 |
| BRIGGS STREET | 1 | 35 | 25 |
| BRISTOL STREET | 1 | 8 | 8 |
| BRITTANIA CIRCLE | 0 | 60 | 60 |
| BROAD STREET | 8 | 80 | 52 |
| BROADWAY | 6 | 38 | 32 |
| BROOKS COURT | 1 | 1 | 1 |
| BROOKS STREET | 1 | 10 | 9 |
| BROWN STREET | 6 | 17 | 8 |
| BROWN STREET COURT | 1 | 0 | 0 |
| BRYANT STREET | 2 | 6 | 6 |
| BUCHANAN ROAD | 2 | 19 | 19 |
| BUENA VISTA AVENUE | 3 | 23 | 23 |
| BUENA VISTA AVENUE WEST | 0 | 9 | 9 |
| BUFFUM STREET | 6 | 64 | 59 |
| BUFFUM STREET EXT | 0 | 6 | 5 |
| BURKE STREET | 1 | 2 | 2 |
| BURNSIDE STREET | 1 | 17 | 14 |
| BUTLER STREET | 9 | 49 | 46 |
| CABOT STREET | 6 | 41 | 31 |
| CALABRESE STREET | 1 | 17 | 17 |
| CALUMET STREET | 3 | 12 | 12 |
| CAMBRIDGE STREET | 2 | 15 | 13 |
| CANAL STREET | 21 | 70 | 62 |
| CAPTAINS LANE | 0 | 4 | 4 |
| CARLTON STREET | 1 | 44 | 25 |
| CAROL WAY | 4 | 1 | 1 |
| CARPENTER STREET | 2 | 11 | 8 |
| CARRIAGE HILL LANE | 0 | 22 | 22 |
| CARROLLTON ST EXT | 0 | 2 | 2 |
| CARROLLTON STREET | 0 | 6 | 6 |
| CARROLTON STREET | 2 | 0 | 0 |
| CASTLE ROAD | 1 | 3 | 3 |
| CAULDRON COURT | 1 | 7 | 7 |
| CAVENDISH CIRCLE | 0 | 80 | 80 |
| CAWLEY WAY | 1 | 1 | 1 |
| CEDAR AVENUE | 1 | 6 | 6 |
| CEDAR HILL ROAD | 1 | 5 | 5 |
| CEDAR ROAD | 1 | 7 | 7 |
| CEDAR STREET | 4 | 21 | 17 |
| CEDAR STREET COURT | 1 | 4 | 3 |
| CEDARCREST AVENUE | 3 | 29 | 29 |
| CEDARCREST ROAD | 3 | 16 | 16 |
| CEDARVIEW STREET | 2 | 15 | 15 |
| CEDARVIEW STREET SOUTH | 0 | 3 | 3 |
| CELESTIAL WAY | 0 | 16 | 16 |
| CENTER STREET | 1 | 6 | 6 |
| CENTRAL STREET | 2 | 65 | 8 |
| CHAMPLAIN ROAD | 2 | 5 | 5 |
| CHANDLER ROAD | 4 | 23 | 23 |
| CHANDLER STREET | 1 | 10 | 10 |
| CHANELLE CIRCLE | 0 | 18 | 18 |
| CHARLES STREET | 2 | 29 | 24 |
| CHARLOTTE STREET | 1 | 7 | 7 |
| CHARTER STREET | 4 | 11 | 11 |
| CHASE STREET | 2 | 25 | 17 |
| CHERRY HILL AVENUE | 2 | 20 | 20 |
| CHERRY STREET | 1 | 10 | 9 |
| CHESTNUT STREET | 5 | 45 | 42 |
| CHEVAL AVENUE | 4 | 17 | 17 |
| CHILDRENS ISLAND | 0 | 1 | 1 |
| CHURCH STREET | 2 | 114 | 8 |
| CHURCHILL STREET | 2 | 6 | 6 |
| CIRCLE HILL ROAD | 4 | 42 | 42 |
| CLAREMONT ROAD | 2 | 5 | 5 |
| CLARK AVENUE | 2 | 25 | 22 |
| CLARK STREET | 3 | 42 | 42 |
| CLEVELAND ROAD | 2 | 21 | 21 |
| CLEVELAND ROAD EXT | 0 | 8 | 8 |
| CLEVELAND STREET | 1 | 9 | 9 |
| CLIFF STREET | 2 | 8 | 8 |
| CLIFTON AVENUE | 4 | 24 | 22 |
| CLOUTMAN STREET | 1 | 9 | 9 |
| CLOVER STREET | 1 | 0 | 0 |
| CLOVERDALE AVENUE | 2 | 19 | 19 |
| COLBY STREET | 1 | 7 | 6 |
| COLLINS STREET | 2 | 10 | 10 |
| COLONIAL ROAD | 2 | 32 | 3 |
| COLUMBUS AVENUE | 7 | 45 | 42 |
| COLUMBUS SQUARE | 0 | 8 | 6 |
| COMMERCIAL STREET | 2 | 12 | 12 |
| CONANT STREET | 2 | 19 | 19 |
| CONGRESS STREET | 7 | 34 | 23 |
| CONNERS ROAD | 2 | 10 | 10 |
| COTTAGE STREET | 1 | 5 | 5 |
| COUNTRYSIDE LANE | 0 | 12 | 12 |
| COURAGEOUS COURT | 1 | 1 | 1 |
| COUSINS STREET | 1 | 18 | 18 |
| CRESCENT DRIVE | 3 | 30 | 30 |
| CRESSEY AVENUE | 1 | 9 | 9 |
| CROMBIE STREET | 1 | 26 | 8 |
| CROMWELL STREET | 1 | 3 | 3 |
| CROSBY STREET | 1 | 7 | 7 |
| CROSS AVENUE | 2 | 4 | 4 |
| CROSS STREET | 4 | 16 | 15 |
| CROSS STREET COURT | 1 | 3 | 3 |
| CROWDIS STREET | 4 | 32 | 32 |
| CUNNEY ISLAND | 0 | 1 | 1 |
| CURTIS STREET | 2 | 19 | 10 |
| CUSHING STREET | 3 | 19 | 19 |
| CYPRESS STREET | 1 | 10 | 10 |
| DALTON PARKWAY | 4 | 12 | 12 |
| DANIELS STREET | 4 | 57 | 27 |
| DANIELS STREET COURT | 2 | 7 | 5 |
| DAY AVENUE | 1 | 3 | 3 |
| DEARBORN LANE | 1 | 5 | 5 |
| DEARBORN STREET | 10 | 62 | 56 |
| DEFRANCESCO AVENUE | 1 | 2 | 2 |
| DELL STREET | 0 | 3 | 3 |
| DERBY SQUARE | 0 | 14 | 9 |
| DERBY STREET | 20 | 154 | 93 |
| DESMOND TERRACE | 1 | 6 | 6 |
| DEVEREAUX AVENUE | 1 | 3 | 3 |
| DEVEREAUX STREET | 1 | 4 | 4 |
| DEWEY DRIVE | 4 | 16 | 4 |
| DI PIETRO AVENUE | 1 | 0 | 0 |
| DIBIASE STREET | 2 | 9 | 9 |
| DIPIETRO AVENUE | 0 | 1 | 1 |
| DODGE STREET | 2 | 2 | 2 |
| DODGE STREET COURT | 2 | 7 | 1 |
| DOVE AVENUE | 2 | 2 | 2 |
| DOW STREET | 4 | 15 | 15 |
| DOWNING STREET | 1 | 2 | 2 |
| DUNDEE STREET | 2 | 11 | 11 |
| DUNLAP STREET | 5 | 53 | 48 |
| DURKIN | 1 | 0 | 0 |
| DURKIN ROAD | 0 | 6 | 6 |
| DUSTIN STREET | 1 | 4 | 4 |
| EAST COLLINS STREET | 5 | 21 | 21 |
| EAST INDIA SQUARE | 0 | 1 | 1 |
| EAST INDIA SQUARE MALL | 1 | 0 | 0 |
| EATON PLACE | 1 | 2 | 2 |
| ECLIPSE LANE | 0 | 18 | 18 |
| EDEN STREET | 1 | 19 | 16 |
| ELEANOR ROAD | 1 | 6 | 6 |
| ELM AVENUE | 1 | 13 | 13 |
| EMERALD AVENUE | 1 | 5 | 5 |
| EMERALD STREET | 1 | 0 | 0 |
| EMERTON STREET | 3 | 9 | 8 |
| ENDICOTT STREET | 4 | 34 | 29 |
| ENGLISH STREET | 3 | 31 | 29 |
| ESSEX STREET | 43 | 457 | 217 |
| EVERETT ROAD | 1 | 8 | 8 |
| FAIRFIELD STREET | 1 | 12 | 12 |
| FAIRMOUNT STREET | 3 | 26 | 24 |
| FAIRVIEW AVENUE | 1 | 7 | 7 |
| FAIRVIEW ROAD | 2 | 15 | 15 |
| FARREL | 1 | 0 | 0 |
| FAYS AVENUE | 0 | 4 | 4 |
| FEDERAL COURT | 1 | 3 | 3 |
| FEDERAL STREET | 14 | 176 | 113 |
| FELT STREET | 4 | 18 | 18 |
| FELT STREET WAY | 1 | 1 | 1 |
| FERRY STREET | 1 | 0 | 0 |
| FILLMORE ROAD | 2 | 32 | 8 |
| FIRST STREET | 7 | 50 | 15 |
| FLETCHER WAY | 2 | 16 | 4 |
| FLINT STREET | 10 | 71 | 37 |
| FLORENCE STREET | 1 | 9 | 4 |
| FLYING CLOUD LANE | 0 | 20 | 20 |
| FLYNN STREET | 1 | 7 | 7 |
| FOREST AVENUE | 4 | 35 | 24 |
| FORRESTER STREET | 6 | 58 | 41 |
| FORT AVENUE | 12 | 63 | 63 |
| FORTUNE WAY | 0 | 8 | 8 |
| FOSTER COURT | 1 | 9 | 7 |
| FOSTER STREET | 4 | 23 | 22 |
| FOWLER STREET | 2 | 17 | 15 |
| FRANCIS ROAD | 1 | 22 | 22 |
| FRANKLIN COURT | 1 | 2 | 2 |
| FRANKLIN STREET | 5 | 18 | 18 |
| FREDERICK STREET | 2 | 7 | 7 |
| FREEDOM HOLLOW | 0 | 100 | 43 |
| FREEMAN ROAD | 1 | 17 | 17 |
| FRIEND STREET | 2 | 10 | 9 |
| FRIENDSHIP LANE | 0 | 1 | 1 |
| FRONT STREET | 3 | 8 | 8 |
| GABLES CIRCLE | 2 | 24 | 24 |
| GALLOWS CIRCLE | 1 | 7 | 7 |
| GALLOWS HILL ROAD | 7 | 51 | 51 |
| GARDEN TERRACE | 1 | 0 | 0 |
| GARDNER STREET | 2 | 51 | 32 |
| GEDNEY COURT | 1 | 2 | 2 |
| GEDNEY STREET | 2 | 5 | 3 |
| GENEVA STREET | 1 | 14 | 13 |
| GERRISH PLACE | 1 | 1 | 1 |
| GIFFORD COURT | 0 | 6 | 5 |
| GIFFORDS COURT | 1 | 0 | 0 |
| GLENDALE STREET | 1 | 15 | 12 |
| GLENN AVENUE | 2 | 3 | 3 |
| GLOVER STREET | 2 | 17 | 11 |
| GOOD CIRCLE | 0 | 3 | 3 |
| GOOD HOPE LANE | 0 | 14 | 14 |
| GOODELL STREET | 1 | 19 | 19 |
| GOODHUE STREET | 3 | 4 | 4 |
| GRAFTON STREET | 1 | 8 | 8 |
| GRAND TURK WAY | 0 | 10 | 10 |
| GRANITE STREET | 1 | 14 | 11 |
| GRANT ROAD | 3 | 19 | 19 |
| GREAT MISERY ISLAND | 0 | 1 | 1 |
| GREEN LEDGE STREET | 1 | 5 | 5 |
| GREEN STREET | 3 | 30 | 19 |
| GREENLAWN AVENUE | 2 | 16 | 16 |
| GREENWAY ROAD | 3 | 26 | 26 |
| GRIFFIN PLACE | 1 | 3 | 1 |
| GRISWOLD DRIVE | 2 | 28 | 7 |
| GROVE STREET | 10 | 33 | 32 |
| HALSEY WAY | 2 | 24 | 6 |
| HAMILTON STREET | 1 | 12 | 7 |
| HANCOCK STREET | 4 | 49 | 35 |
| HANSON STREET | 5 | 26 | 25 |
| HARBOR STREET | 5 | 45 | 26 |
| HARBOR VIEW TERRACE | 1 | 4 | 4 |
| HARDY STREET | 2 | 34 | 22 |
| HARMONY GROVE ROAD | 1 | 5 | 5 |
| HARMONY STREET | 1 | 3 | 3 |
| HARRINGTON COURT | 1 | 4 | 4 |
| HARRIS STREET | 1 | 9 | 8 |
| HARRISON AVENUE | 1 | 8 | 7 |
| HARRISON ROAD | 1 | 5 | 5 |
| HARROD STREET | 2 | 5 | 5 |
| HART WAY | 2 | 16 | 4 |
| HARTFORD STREET | 1 | 12 | 12 |
| HATHORNE CRESCENT | 1 | 4 | 4 |
| HATHORNE PLACE | 1 | 5 | 5 |
| HATHORNE STREET | 8 | 40 | 36 |
| HAWTHORNE BOULEVARD | 4 | 17 | 14 |
| HAYES ROAD | 1 | 14 | 14 |
| HAYWARD STREET | 1 | 5 | 5 |
| HAZEL STREET | 5 | 50 | 38 |
| HAZEL TERRACE | 1 | 9 | 2 |
| HEMENWAY ROAD | 3 | 8 | 8 |
| HENRY STREET | 1 | 5 | 5 |
| HERBERT STREET | 1 | 27 | 17 |
| HERITAGE DRIVE | 4 | 13 | 12 |
| HERSEY STREET | 1 | 22 | 20 |
| HIBERNIA LANE | 0 | 12 | 12 |
| HIGGINSON SQUARE | 0 | 9 | 2 |
| HIGH AVENUE | 2 | 1 | 1 |
| HIGH STREET | 2 | 27 | 17 |
| HIGH STREET COURT | 1 | 1 | 1 |
| HIGHLAND AVENUE | 43 | 178 | 156 |
| HIGHLAND STREET | 1 | 16 | 16 |
| HILLSIDE AVENUE | 4 | 31 | 31 |
| HILTON STREET | 1 | 5 | 5 |
| HODGES COURT | 2 | 10 | 8 |
| HOLLY STREET | 2 | 28 | 18 |
| HOLYOKE SQUARE | 1 | 1 | 1 |
| HOME STREET | 2 | 7 | 7 |
| HORTON COURT | 1 | 4 | 4 |
| HORTON STREET | 3 | 28 | 28 |
| HOSMER AVENUE | 1 | 3 | 3 |
| HOWARD STREET | 2 | 29 | 21 |
| HOWARD STREET EXTENSION | 3 | 0 | 0 |
| HUBON STREET | 1 | 8 | 8 |
| INDIA STREET | 1 | 0 | 0 |
| INDIAN HILL LANE | 0 | 20 | 20 |
| INTERVALE ROAD | 3 | 36 | 36 |
| IRVING STREET | 1 | 34 | 30 |
| ISLAND AVENUE | 1 | 4 | 4 |
| JACKSON STREET | 9 | 25 | 25 |
| JACKSON TERRACE | 1 | 2 | 2 |
| JANUS LANE | 0 | 12 | 12 |
| JAPONICA AVENUE | 2 | 3 | 3 |
| JAPONICA STREET | 2 | 25 | 22 |
| JEFFERSON AVENUE | 25 | 150 | 141 |
| JOHN H CANN WAY | 1 | 0 | 0 |
| JUNIPER AVENUE | 3 | 13 | 13 |
| KELLEY ROAD | 1 | 4 | 4 |
| KERNWOOD STREET | 2 | 5 | 4 |
| KIMBALL COURT | 1 | 3 | 3 |
| KIMBALL ROAD | 1 | 3 | 3 |
| KING STREET | 1 | 3 | 3 |
| KOSCIUSKO STREET | 1 | 16 | 13 |
| LAFAYETTE PLACE | 5 | 23 | 20 |
| LAFAYETTE STREET | 41 | 335 | 185 |
| LANGDON STREET | 1 | 10 | 10 |
| LARCH AVENUE | 1 | 6 | 6 |
| LARCHMONT ROAD | 3 | 29 | 27 |
| LARKIN LANE | 1 | 13 | 13 |
| LATHROP STREET | 2 | 12 | 12 |
| LAUREL STREET | 3 | 18 | 16 |
| LAURENT ROAD | 3 | 30 | 15 |
| LAURIER ROAD | 1 | 2 | 2 |
| LAWRENCE STREET | 5 | 42 | 40 |
| LEACH STREET | 4 | 85 | 52 |
| LEAVITT COURT | 1 | 2 | 2 |
| LEAVITT STREET | 7 | 26 | 22 |
| LEE FORT TERRACE | 1 | 2 | 2 |
| LEE STREET | 1 | 23 | 23 |
| LEGGS HILL ROAD | 2 | 11 | 10 |
| LEMON STREET | 4 | 25 | 23 |
| LEMON STREET COURT | 1 | 5 | 5 |
| LEVAL ROAD | 1 | 4 | 4 |
| LIBERTY HILL AVENUE | 6 | 22 | 20 |
| LIBERTY STREET | 1 | 2 | 2 |
| LIGHTNING LANE | 0 | 10 | 10 |
| LILLIAN ROAD | 1 | 5 | 5 |
| LILY | 1 | 0 | 0 |
| LILY STREET | 0 | 1 | 1 |
| LINCOLN ROAD | 4 | 19 | 19 |
| LINDEN AVENUE | 4 | 26 | 26 |
| LINDEN STREET | 8 | 90 | 68 |
| LIONS LANE | 0 | 34 | 34 |
| LITTLE MISERY ISLAND | 0 | 1 | 1 |
| LOCUST STREET | 3 | 9 | 9 |
| LOGAN STREET | 1 | 3 | 3 |
| LONGFELLOW LANE | 0 | 10 | 10 |
| LOONEY AVENUE | 1 | 12 | 12 |
| LORING AVENUE | 35 | 222 | 153 |
| LORING HILLS AVENUE | 4 | 39 | 2 |
| LOVETT STREET | 2 | 12 | 10 |
| LOWELL STREET | 1 | 5 | 5 |
| LUSSIER STREET | 1 | 4 | 4 |
| LYME STREET | 1 | 12 | 12 |
| LYNCH STREET | 2 | 2 | 2 |
| LYNDE STREET | 3 | 61 | 15 |
| LYNN STREET | 3 | 9 | 9 |
| MADELINE AVENUE | 2 | 16 | 16 |
| MAIN STREET | 1 | 0 | 0 |
| MAJESTIC WAY | 0 | 10 | 10 |
| MALL STREET | 1 | 27 | 17 |
| MALM AVENUE | 1 | 3 | 3 |
| MALONE DRIVE | 1 | 4 | 4 |
| MANNING STREET | 1 | 10 | 10 |
| MANSELL PARKWAY | 2 | 3 | 3 |
| MAPLE AVENUE | 1 | 15 | 15 |
| MAPLE STREET | 1 | 15 | 15 |
| MARCH STREET | 3 | 37 | 27 |
| MARCH STREET COURT | 1 | 8 | 8 |
| MARCH STREET REAR | 0 | 1 | 1 |
| MARGIN STREET | 11 | 25 | 22 |
| MARINERS WAY | 0 | 6 | 6 |
| MARION ROAD | 10 | 33 | 21 |
| MARLBOROUGH ROAD | 13 | 92 | 92 |
| MARTIN LANE | 0 | 5 | 5 |
| MASON STREET | 11 | 74 | 67 |
| MASSEY WAY | 0 | 2 | 2 |
| MAY STREET | 2 | 16 | 13 |
| MAYFLOWER LANE | 0 | 8 | 8 |
| MCKINLEY ROAD | 1 | 3 | 3 |
| MEAD COURT | 1 | 3 | 3 |
| MEADOW STREET | 1 | 17 | 16 |
| MEMORIAL DRIVE | 8 | 42 | 42 |
| MERRILL AVENUE | 1 | 0 | 0 |
| MESSERVY COURT | 1 | 0 | 0 |
| MESSERVY STREET | 3 | 19 | 15 |
| MICHAEL ROAD | 0 | 3 | 3 |
| MILK STREET | 1 | 4 | 4 |
| MILL STREET | 5 | 0 | 0 |
| MOFFATT ROAD | 3 | 54 | 54 |
| MONROE ROAD | 3 | 10 | 10 |
| MONROE STREET | 1 | 4 | 4 |
| MOONEY AVENUE | 1 | 7 | 7 |
| MOONEY ROAD | 3 | 16 | 16 |
| MOULTON AVENUE | 1 | 9 | 9 |
| MOUNT VERNON STREET | 1 | 16 | 15 |
| NAPLES ROAD | 1 | 22 | 17 |
| NAUMKEAG STREET | 1 | 4 | 1 |
| NEW DERBY STREET | 7 | 7 | 3 |
| NEW LIBERTY STREET | 1 | 7 | 2 |
| NICHOLS STREET | 3 | 20 | 19 |
| NIGHTINGALE LANE | 0 | 12 | 12 |
| NIMITZ WAY | 2 | 24 | 6 |
| NORMAN STREET | 7 | 76 | 8 |
| NORTH PINE STREET | 1 | 17 | 11 |
| NORTH STREET | 44 | 209 | 140 |
| NORTHEND AVENUE | 1 | 22 | 21 |
| NORTHEY STREET | 2 | 34 | 26 |
| NORTON TERRACE | 1 | 0 | 0 |
| NURSE WAY | 0 | 18 | 18 |
| NURSERY STREET | 4 | 30 | 27 |
| OAK STREET | 3 | 15 | 14 |
| OAK VIEW AVENUE | 2 | 0 | 0 |
| OAKLAND STREET | 2 | 31 | 30 |
| OAKVIEW AVENUE | 0 | 15 | 15 |
| OBER STREET | 2 | 8 | 8 |
| OCEAN AVENUE | 11 | 82 | 66 |
| OCEAN AVENUE WEST | 0 | 33 | 29 |
| OCEAN TERRACE | 1 | 12 | 6 |
| OLD ROAD | 3 | 6 | 6 |
| OLDE VILLAGE DRIVE | 0 | 13 | 13 |
| OLIVER STREET | 1 | 20 | 17 |
| ORANGE STREET | 2 | 4 | 4 |
| ORCHARD STREET | 4 | 35 | 32 |
| ORCHARD TERRACE | 1 | 8 | 8 |
| ORD STREET | 8 | 40 | 39 |
| ORD STREET COURT | 1 | 4 | 4 |
| ORIENT WAY | 0 | 22 | 22 |
| ORLEANS AVENUE | 1 | 12 | 12 |
| ORNE SQUARE | 1 | 17 | 17 |
| ORNE STREET | 9 | 29 | 29 |
| OSBORNE HILL DRIVE | 0 | 46 | 46 |
| OSBORNE STREET | 5 | 25 | 22 |
| OSGOOD STREET | 2 | 32 | 31 |
| OUTLOOK AVENUE | 1 | 9 | 9 |
| OUTLOOK HILL | 0 | 10 | 10 |
| OUTLOOK HILL ROAD | 1 | 0 | 0 |
| PACIFIC STREET | 1 | 4 | 4 |
| PALFREY COURT | 1 | 6 | 4 |
| PALMER STREET | 8 | 38 | 24 |
| PARADISE AVENUE | 1 | 1 | 1 |
| PARADISE ROAD | 1 | 6 | 6 |
| PARALLEL STREET | 3 | 20 | 20 |
| PARALLEL STREET WEST | 0 | 1 | 1 |
| PARK STREET | 2 | 18 | 18 |
| PARKER COURT | 1 | 4 | 4 |
| PARLEE STREET | 4 | 23 | 23 |
| PATRIOT LANE | 0 | 12 | 12 |
| PATTON ROAD | 2 | 17 | 17 |
| PAUL AVENUE | 1 | 8 | 8 |
| PEABODY STREET | 2 | 21 | 14 |
| PEARL STREET | 2 | 17 | 16 |
| PERKINS STREET | 2 | 30 | 19 |
| PERSHING ROAD | 1 | 8 | 8 |
| PETER ROAD | 2 | 8 | 8 |
| PHELPS STREET | 2 | 25 | 21 |
| PHILLIPS STREET | 1 | 23 | 23 |
| PICKERING STREET | 2 | 2 | 2 |
| PICKERING WAY | 1 | 10 | 1 |
| PICKMAN ROAD | 8 | 40 | 30 |
| PICKMAN STREET | 3 | 29 | 21 |
| PIEDMONT STREET | 1 | 10 | 9 |
| PIERCE AVENUE | 1 | 5 | 5 |
| PIERCE ROAD | 1 | 6 | 6 |
| PIERPONT STREET | 2 | 10 | 10 |
| PINGREE STREET | 2 | 13 | 8 |
| PIONEER | 2 | 0 | 0 |
| PIONEER CIRCLE | 1 | 8 | 8 |
| PIONEER TERRACE | 0 | 1 | 1 |
| PLANTERS STREET | 2 | 18 | 18 |
| PLEASANT STREET | 6 | 29 | 27 |
| PLEASANT STREET AVENUE | 1 | 2 | 2 |
| PLYMOUTH STREET | 1 | 10 | 10 |
| POND STREET | 1 | 5 | 5 |
| POPE STREET | 2 | 13 | 12 |
| PORCELLO LANE | 0 | 1 | 1 |
| PORTER STREET | 2 | 12 | 7 |
| PORTER STREET COURT | 1 | 2 | 2 |
| POWDER HOUSE LANE | 1 | 2 | 2 |
| PRATT STREET | 2 | 8 | 5 |
| PRESCOTT STREET | 3 | 19 | 18 |
| PRESTON ROAD | 2 | 12 | 11 |
| PRINCE STREET | 4 | 21 | 19 |
| PRINCE STREET PLACE | 1 | 2 | 2 |
| PROCTOR STREET | 6 | 56 | 50 |
| PROSPECT AVENUE | 1 | 2 | 2 |
| PURCHASE STREET | 4 | 6 | 6 |
| PURITAN ROAD | 4 | 19 | 19 |
| PUTNAM STREET | 2 | 15 | 12 |
| PYBURN AVENUE | 1 | 11 | 11 |
| QUADRANT ROAD | 1 | 8 | 8 |
| QUEENSBERRY DRIVE | 0 | 14 | 14 |
| RAINBOW TERRACE | 1 | 2 | 2 |
| RAM ISLAND | 0 | 1 | 1 |
| RAMP-RT 107 TO RT 114 EB | 3 | 0 | 0 |
| RAMP-RT 107 TO RT 114 WB | 2 | 0 | 0 |
| RAMP-RT 114 EB TO RT 107 | 4 | 0 | 0 |
| RAND ROAD | 1 | 9 | 9 |
| RANDALL STREET | 1 | 7 | 7 |
| RAVENNA AVENUE | 4 | 33 | 33 |
| RAWLINS STREET | 2 | 13 | 12 |
| RAYMOND | 1 | 0 | 0 |
| RAYMOND AVENUE | 1 | 16 | 16 |
| RAYMOND ROAD | 3 | 47 | 45 |
| RAYMOND TERRACE | 0 | 1 | 1 |
| READ STREET | 1 | 19 | 13 |
| REAR FAYS AVENUE | 0 | 1 | 1 |
| REAR OAKVIEW AVENUE | 0 | 1 | 1 |
| RED JACKET LANE | 0 | 12 | 12 |
| RELIANCE ROW | 1 | 0 | 0 |
| RESTAURANT ROW | 2 | 2 | 2 |
| RICE STREET | 1 | 19 | 17 |
| RICHARD ROAD | 1 | 0 | 0 |
| RICHARDS ROAD | 0 | 1 | 1 |
| RIDGEWAY STREET | 2 | 4 | 4 |
| RIVER STREET | 1 | 19 | 17 |
| RIVERBANK ROAD | 1 | 14 | 14 |
| RIVERVIEW AVENUE | 1 | 1 | 1 |
| RIVERVIEW STREET | 1 | 24 | 24 |
| RIVERWAY ROAD | 3 | 8 | 8 |
| ROBINSON ROAD | 2 | 3 | 2 |
| ROCKDALE AVENUE | 3 | 15 | 15 |
| ROCKMERE STREET | 0 | 2 | 2 |
| ROOSEVELT ROAD | 1 | 8 | 8 |
| ROPES STREET | 3 | 18 | 15 |
| ROSE STREET | 1 | 0 | 0 |
| ROSEDALE AVENUE | 1 | 3 | 3 |
| ROSLYN STREET | 4 | 57 | 33 |
| ROSLYN STREET COURT | 1 | 5 | 5 |
| RUSSELL DRIVE | 3 | 40 | 10 |
| SABLE ROAD | 5 | 26 | 25 |
| SABLE ROAD WEST | 0 | 13 | 13 |
| SAFFORD STREET | 1 | 1 | 1 |
| SAINT PAUL STREET | 1 | 0 | 0 |
| SAINT PETER STREET | 3 | 0 | 0 |
| SALEM BYPASS ROADWAY | 7 | 0 | 0 |
| SALEM GREEN | 1 | 1 | 1 |
| SALEM STREET | 6 | 26 | 26 |
| SALT WALL LANE | 1 | 11 | 11 |
| SALTONSTALL PARKWAY | 1 | 18 | 14 |
| SARGENT STREET | 1 | 0 | 0 |
| SAUNDERS STREET | 2 | 15 | 12 |
| SAVONA STREET | 1 | 7 | 7 |
| SAVOY ROAD | 1 | 22 | 20 |
| SCENIC AVENUE | 4 | 12 | 12 |
| SCENIC PLACE | 1 | 3 | 3 |
| SCENIC TERRACE | 1 | 4 | 4 |
| SCENIC WAY | 3 | 2 | 2 |
| SCHOOL STREET | 11 | 60 | 42 |
| SCHOOL STREET COURT | 1 | 5 | 5 |
| SCOTIA STREET | 1 | 10 | 10 |
| SEEMORE STREET | 1 | 4 | 4 |
| SETTLERS WAY | 0 | 36 | 36 |
| SEWALL STREET | 1 | 2 | 2 |
| SHILLABER STREET | 3 | 12 | 12 |
| SHORE AVENUE | 3 | 24 | 24 |
| SILVER STREET | 2 | 13 | 12 |
| SKERRY STREET | 2 | 14 | 13 |
| SKERRY STREET COURT | 1 | 4 | 4 |
| SMITH AVENUE | 1 | 2 | 2 |
| SMITH STREET | 1 | 6 | 6 |
| SOPHIA ROAD | 1 | 6 | 6 |
| SOUTH MASON STREET | 2 | 32 | 7 |
| SOUTH PINE STREET | 1 | 6 | 6 |
| SOUTH RIDGE CIRCLE | 0 | 7 | 7 |
| SOUTH STREET | 3 | 14 | 13 |
| SOUTHWICK STREET | 2 | 12 | 11 |
| SPRING PATH | 0 | 1 | 1 |
| SPRING STREET | 1 | 12 | 6 |
| SPRINGSIDE AVENUE | 1 | 4 | 4 |
| SPRUANCE WAY | 2 | 16 | 4 |
| ST PAUL STREET | 0 | 4 | 4 |
| ST PETER STREET | 0 | 5 | 5 |
| STAR AVENUE | 3 | 3 | 3 |
| STATE ROAD | 4 | 0 | 0 |
| STATION ROAD | 4 | 39 | 37 |
| STEARNS PLACE | 1 | 6 | 6 |
| STILLWELL DRIVE | 2 | 20 | 5 |
| STODDER PLACE | 1 | 4 | 4 |
| STORY ROAD | 2 | 6 | 6 |
| STORY STREET | 1 | 6 | 6 |
| STRONGWATER DRIVE | 0 | 45 | 45 |
| SUMMER STREET | 8 | 58 | 43 |
| SUMMIT AVENUE | 6 | 54 | 37 |
| SUMMIT STREET | 4 | 32 | 32 |
| SUMNER ROAD | 2 | 30 | 30 |
| SUNSET ROAD | 1 | 22 | 22 |
| SURREY ROAD | 4 | 22 | 22 |
| SUTTON AVENUE | 2 | 20 | 20 |
| SUTTON STREET | 1 | 0 | 0 |
| SUTTON TERRACE | 1 | 8 | 8 |
| SWAMPSCOTT ROAD | 7 | 32 | 23 |
| SYLVAN STREET | 1 | 12 | 11 |
| SYMONDS STREET | 3 | 48 | 23 |
| SZETELA LANE | 5 | 3 | 3 |
| TAFT ROAD | 1 | 5 | 5 |
| TANGLEWOOD LANE | 0 | 30 | 30 |
| TECHNOLOGY WAY | 0 | 3 | 3 |
| TEDESCO POND PLACE | 0 | 14 | 14 |
| TEDESCO STREET | 1 | 0 | 0 |
| THOMAS CIRCLE | 2 | 9 | 9 |
| THORNDIKE STREET | 2 | 15 | 13 |
| TINKERS ISLAND | 0 | 14 | 2 |
| TRADER'S WAY | 5 | 0 | 0 |
| TRADERS WAY | 0 | 4 | 4 |
| TREMONT PLACE | 1 | 3 | 3 |
| TREMONT STREET | 14 | 60 | 58 |
| TULIP STREET | 1 | 2 | 2 |
| TURNER STREET | 2 | 45 | 30 |
| TYBEE LANE | 0 | 6 | 6 |
| UGO ROAD | 2 | 7 | 7 |
| UNION STREET | 3 | 28 | 14 |
| UNNAMED ROAD | 5 | 0 | 0 |
| UPHAM STREET | 2 | 33 | 32 |
| VALE STREET | 1 | 9 | 9 |
| VALIANT WAY | 0 | 65 | 65 |
| VALLEY STREET | 6 | 61 | 61 |
| VALLEY STREET WAY | 0 | 2 | 2 |
| VARNEY STREET | 2 | 14 | 14 |
| VERDON STREET | 1 | 12 | 12 |
| VERONA STREET | 1 | 2 | 2 |
| VICTORY ROAD | 1 | 23 | 23 |
| VINNIN STREET | 5 | 5 | 5 |
| VISTA AVENUE | 1 | 20 | 20 |
| WAITE STREET | 2 | 8 | 7 |
| WALL STREET | 2 | 8 | 8 |
| WALL STREET COURT | 1 | 4 | 4 |
| WALTER STREET | 5 | 39 | 33 |
| WARD STREET | 1 | 31 | 25 |
| WARNER STREET | 1 | 11 | 10 |
| WARREN COURT | 3 | 0 | 0 |
| WARREN STREET | 6 | 37 | 29 |
| WARREN STREET COURT | 0 | 2 | 2 |
| WASHINGTON SQUARE | 2 | 0 | 0 |
| WASHINGTON SQUARE EAST | 4 | 37 | 12 |
| WASHINGTON SQUARE NORTH | 6 | 27 | 15 |
| WASHINGTON SQUARE SOUTH | 1 | 8 | 5 |
| WASHINGTON SQUARE WE | 0 | 2 | 2 |
| WASHINGTON STREET | 28 | 155 | 43 |
| WATERS STREET | 1 | 10 | 10 |
| WATSON STREET | 1 | 4 | 4 |
| WEATHERLY DRIVE | 5 | 121 | 70 |
| WEBB STREET | 12 | 61 | 51 |
| WEBSTER STREET | 1 | 4 | 4 |
| WEST AVENUE | 5 | 31 | 27 |
| WEST CIRCLE | 1 | 12 | 12 |
| WEST TERRACE | 1 | 11 | 11 |
| WHALERS LANE | 0 | 62 | 62 |
| WHARF STREET | 0 | 77 | 30 |
| WHEATLAND STREET | 1 | 16 | 16 |
| WHITE STREET | 1 | 7 | 4 |
| WILFRED TERRACE | 1 | 5 | 5 |
| WILLIAMS STREET | 1 | 41 | 29 |
| WILLOW AVENUE | 4 | 30 | 22 |
| WILLSON ROAD | 2 | 5 | 5 |
| WILLSON STREET | 8 | 36 | 36 |
| WINTER ISLAND ROAD | 4 | 21 | 21 |
| WINTER STREET | 4 | 36 | 22 |
| WINTHROP STREET | 5 | 33 | 25 |
| WISTERIA STREET | 2 | 33 | 23 |
| WITCH HILL ROAD | 1 | 4 | 4 |
| WITCH WAY | 2 | 13 | 13 |
| WITCHCRAFT ROAD | 2 | 12 | 12 |
| WOODBURY COURT | 1 | 12 | 9 |
| WOODLANDS ROAD | 0 | 19 | 19 |
| WOODSIDE STREET | 2 | 25 | 25 |
| WYMAN AVENUE | 1 | 5 | 5 |
| WYMAN DRIVE | 2 | 9 | 9 |
| WYMAN PLACE | 0 | 4 | 4 |
| WYMAN ROAD | 0 | 5 | 5 |
| WYMAN STREET | 2 | 12 | 12 |
| WYMAN TERRACE | 1 | 3 | 3 |
| ZIELINSKI WAY | 1 | 0 | 0 |

## Address list by street

Numbers and labels below come from the city’s address service. A label in square brackets means the source row has no civic number in its source field. Duplicate point records share one displayed address label; every source record and coordinate remains in the module JSON and photo queue.

### A OCEAN AVENUE WEST — 1 address labels; 0 road segments
`166`

### ABBOTT STREET — 28 address labels; 3 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `23`, `24`, `25`, `26`, `27`, `28`, `29`

### ABERDEEN STREET — 4 address labels; 1 road segments
`2`, `4`, `6`, `[no number] ABERDEEN STREET`

### ABORN STREET — 17 address labels; 6 road segments
`1`, `2`, `3`, `5`, `9`, `14`, `16`, `19`, `20`, `21`, `21 REAR`, `22`, `23 23 R`, `24`, `25`, `26`, `30`

### ABORN STREET COURT — no address points in this source

### ADAMS STREET — 14 address labels; 2 road segments
`2`, `3`, `4`, `4 1/2`, `5`, `6`, `7`, `7 1/2`, `8`, `8 1/2`, `9`, `10`, `11`, `14`

### ADMIRALS LANE — 12 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `10`, `12`, `14`, `16`

### ALBA AVENUE — 6 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`

### ALBION STREET — 26 address labels; 1 road segments
`2`, `5`, `6`, `7`, `8`, `8 1/2`, `9`, `9 1/2`, `11`, `11 1/2`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `20`, `22`, `23`, `25`, `27`, `28`, `30`, `32`, `33`

### ALLEN STREET — 14 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `8 1/2`, `8 1/2 REAR`, `9`, `10`, `12`, `13`

### ALMEDA STREET — 14 address labels; 3 road segments
`4`, `5`, `6`, `8`, `10`, `12`, `14`, `16`, `18`, `19`, `20`, `21`, `22`, `24 36`

### ALMEDA STREET WEST — 12 address labels; 0 road segments
`37`, `39`, `41`, `43`, `79`, `80`, `81`, `82`, `83`, `84`, `86`, `88`

### AMANDA WAY — 22 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`

### AMERICA WAY — 17 address labels; 2 road segments
`8`, `10`, `12`, `14`, `16`, `17`, `18`, `19`, `20`, `22`, `24`, `26`, `28`, `30`, `32`, `34`, `36`

### AMES STREET — 8 address labels; 1 road segments
`1`, `3`, `4`, `5`, `6`, `8`, `10`, `11`

### ANDOVER STREET — 6 address labels; 1 road segments
`2`, `4`, `6`, `10`, `11`, `12`

### ANDREW STREET — 23 address labels; 3 road segments
`4`, `6`, `7 9`, `8`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `29`, `30`, `35`

### APPLEBY ROAD — 11 address labels; 1 road segments
`16`, `18`, `20`, `21`, `23`, `25`, `27`, `29`, `31`, `33`, `[no number] APPLEBY ROAD`

### APPLETON STREET — 31 address labels; 3 road segments
`9`, `11`, `13`, `15`, `17`, `19`, `21`, `23`, `25`, `27`, `29`, `31`, `35`, `36`, `37`, `41`, `43`, `52 54`, `53`, `55`, `56`, `57`, `58`, `59`, `60`, `61`, `62`, `63`, `64`, `65`, `67`

### ARBELLA STREET — 16 address labels; 2 road segments
`1`, `8`, `10`, `14`, `18`, `19 21`, `22`, `23`, `24`, `26`, `27`, `28`, `30`, `31`, `35`, `36`

### ARIELLE LANE — no address points in this source

### ARNOLD DRIVE — 2 address labels; 2 road segments
`2`, `4`

### ARTHUR STREET — 10 address labels; 1 road segments
`2`, `3`, `4`, `6`, `8`, `10`, `11`, `13`, `17`, `19`

### ASH STREET — 1 address labels; 1 road segments
`7`

### ATLANTIC STREET — 2 address labels; 1 road segments
`2`, `4-6`

### AUBURN ROAD — 6 address labels; 1 road segments
`2`, `3`, `4`, `5`, `6`, `8`

### AURORA LANE — 48 address labels; 0 road segments
`1`, `2`, `3`, `4`, `6`, `8`, `10`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `26`, `28`, `30`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `42`, `44`, `46`, `48`, `49`, `51`, `53`, `55`, `57`, `59`, `61`, `63`, `65`, `66`, `67`, `68`

### AUTUMN VIEW — 4 address labels; 0 road segments
`1`, `2`, `3`, `4`

### BAKERS ISLAND — 2 address labels; 0 road segments
`0`, `[no number] BAKERS ISLAND`

### BALCOMB STREET — 36 address labels; 7 road segments
`2`, `4`, `5`, `6`, `7`, `9`, `10`, `11`, `13`, `15`, `16`, `18`, `19`, `21`, `24`, `26`, `27`, `28`, `29`, `30`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `40 1/2`, `41`, `42`, `43`, `44`, `45`, `48`, `50`

### BARCELONA AVENUE — 15 address labels; 3 road segments
`6`, `8`, `9`, `10`, `11 REAR`, `12`, `16`, `18`, `19`, `20`, `21`, `22`, `27`, `29`, `31`

### BARNES AVENUE — 8 address labels; 1 road segments
`1`, `2`, `3`, `6`, `8`, `10`, `11`, `12`

### BARNES CIRCLE — 20 address labels; 1 road segments
`1`, `3`, `5`, `6`, `8`, `9`, `10`, `11`, `12`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `22`, `24`, `26`, `30`

### BARNES ROAD — 19 address labels; 4 road segments
`4`, `5`, `7`, `10`, `12`, `14`, `15`, `16`, `17`, `18`, `20`, `20 1/2`, `22`, `23`, `24`, `26`, `27`, `28`, `29`

### BARR STREET — 43 address labels; 2 road segments
`1`, `2`, `3`, `4 6`, `5`, `5 1/2`, `7`, `8`, `9`, `9 1/2`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `25 1/2`, `27`, `28 30`, `29`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `41`, `43`, `44`, `45`, `46`, `50`

### BARR STREET COURT — no address points in this source

### BARSTOW STREET — 46 address labels; 1 road segments
`4`, `5 7`, `8`, `9 11`, `12`, `13`, `16`, `17`, `20`, `21 23`, `24`, `25`, `27`, `28`, `29`, `32`, `36`, `37`, `40`, `41`, `44`, `45`, `48`, `49`, `50`, `53`, `54`, `55`, `57`, `60`, `61`, `64`, `65 67`, `68`, `69 71`, `72`, `73`, `76`, `77`, `77 A`, `79`, `80`, `81`, `83`, `84`, `87`

### BARTON PLACE — 4 address labels; 1 road segments
`2`, `4`, `5`, `6`

### BARTON SQUARE — 5 address labels; 1 road segments
`5`, `8`, `9`, `11`, `13`

### BARTON STREET — 14 address labels; 3 road segments
`4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `13 1/2`, `15`, `17`, `19`

### BATES TERRACE — no address points in this source

### BAY VIEW AVENUE — 59 address labels; 7 road segments
`2`, `6`, `8`, `10`, `15`, `17`, `18`, `30`, `38`, `42`, `43`, `44`, `48`, `51`, `52`, `55`, `60`, `71`, `72`, `74`, `77`, `78`, `80`, `81`, `82`, `83`, `86`, `87`, `88`, `90`, `91`, `92`, `95`, `96`, `98`, `99`, `100`, `102`, `104`, `105`, `106`, `107`, `110`, `111`, `112`, `116`, `120`, `122`, `123`, `125`
`126`, `128`, `130`, `136`, `140`, `144`, `148`, `152`, `153`

### BAY VIEW CIRCLE — 16 address labels; 1 road segments
`3`, `4`, `7`, `8`, `9`, `10`, `12`, `13`, `14`, `16`, `17`, `18`, `19`, `20`, `21`, `22`

### BEACH AVENUE — 22 address labels; 7 road segments
`1`, `3`, `4`, `6`, `7`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `18`, `19`, `20`, `22`, `23`, `25`, `27`, `28`, `30`, `32`

### BEACHMONT ROAD — 5 address labels; 1 road segments
`1`, `2`, `5`, `6`, `8`

### BEACON AVENUE — 2 address labels; 1 road segments
`1`, `2`

### BEACON STREET — 16 address labels; 2 road segments
`2`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `19`

### BEAVER STREET — 41 address labels; 5 road segments
`2`, `6`, `10`, `14`, `17`, `20`, `23`, `24`, `25`, `28`, `29`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `41`, `44`, `48`, `50`, `52 54`, `57`, `58`, `59`, `62`, `63`, `64`, `66`, `68`, `72`, `74`, `77`, `78`, `79`, `81`

### BECKET AVENUE — 4 address labels; 1 road segments
`3`, `3 1/2`, `3 1/2 U2`, `5`

### BECKET STREET — 28 address labels; 2 road segments
`2 1/2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `18 REAR`, `19`, `20`, `21`, `22`, `22C`, `23`, `25`, `26`, `27`, `28`

### BECKFORD STREET — 16 address labels; 3 road segments
`2`, `3`, `4`, `5`, `8`, `13`, `14`, `15`, `16`, `17`, `20`, `21`, `22`, `26`, `28`, `30 32`

### BEDFORD STREET — 8 address labels; 4 road segments
`2`, `3`, `4`, `5`, `8`, `10`, `11`, `12`

### BELLEAU ROAD — 26 address labels; 3 road segments
`1`, `1A`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `13`, `15`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `30`, `33`, `35`

### BELLEVIEW AVENUE — 37 address labels; 5 road segments
`4`, `5`, `7`, `9`, `9A`, `10`, `11`, `12`, `13`, `16`, `17`, `18`, `20`, `21`, `24`, `25`, `31`, `34`, `36`, `37`, `39`, `40`, `41`, `42`, `43`, `44`, `45`, `46`, `47`, `48`, `49`, `50`, `51`, `52`, `53`, `54`, `56`

### BEMIS STREET — 5 address labels; 0 road segments
`1`, `5`, `7`, `9`, `11`

### BENGAL LANE — 32 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `27`, `29`, `31`, `33`, `35`, `37`, `39`

### BENTLEY STREET — 13 address labels; 1 road segments
`2`, `4`, `6`, `8`, `9`, `10`, `10 1/2`, `11`, `12`, `14`, `16`, `17`, `19`

### BERRYWOOD LANE — 7 address labels; 1 road segments
`1`, `2`, `3`, `5`, `7`, `9`, `11`

### BERTINI LANE — 3 address labels; 1 road segments
`1`, `3`, `4`

### BERTUCCIO AVENUE — 23 address labels; 2 road segments
`3`, `4`, `8`, `9`, `11`, `13`, `14`, `15`, `17`, `18`, `19`, `21`, `22`, `23`, `24`, `25`, `27`, `28`, `29`, `30`, `31`, `32`, `34`

### BERUBE ROAD — 6 address labels; 1 road segments
`1`, `2`, `4`, `5`, `6`, `7`

### BLANEY STREET — 4 address labels; 1 road segments
`2`, `4`, `5`, `10`

### BLOCK HOUSE SQUARE — 2 address labels; 0 road segments
`1`, `2`

### BOARDMAN STREET — 37 address labels; 2 road segments
`1`, `2`, `4`, `5 7`, `6`, `8`, `9`, `10`, `11`, `12`, `12 1/2`, `13`, `14`, `15`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26 28`, `27`, `29`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`

### BORDER STREET — 6 address labels; 2 road segments
`2`, `3`, `4`, `6`, `8`, `[no number] BORDER STREET`

### BOSTON STREET — 112 address labels; 15 road segments
`3`, `4`, `6`, `7`, `9`, `10`, `11`, `12`, `15`, `16`, `17`, `17 REAR`, `18`, `19`, `20 22`, `24`, `25`, `26`, `27`, `29`, `30`, `31 REAR`, `35`, `36 38`, `40`, `41`, `43`, `44`, `45`, `59`, `64`, `65`, `67`, `69`, `70`, `71`, `72`, `73`, `74`, `75`, `76`, `78`, `79`, `80`, `81`, `82`, `83`, `87`, `89`, `94`
`95`, `97`, `98`, `100`, `103`, `104`, `104 1/2`, `106`, `107`, `109`, `110`, `113`, `114`, `115`, `116`, `118`, `119`, `120`, `121`, `122`, `122 1/2`, `123`, `124`, `125`, `126`, `128`, `129`, `130`, `131 135`, `132`, `134`, `136`, `138`, `140`, `145`, `146`, `147`, `148`, `149`, `151 REAR`, `152`, `153`, `154`, `155`, `156`, `157`, `158`, `159`, `160`, `161`
`163`, `164`, `164 REAR`, `165`, `166 168`, `167`, `171`, `173`, `175`, `177`, `179`, `181`

### BOTTS COURT — 5 address labels; 1 road segments
`2`, `5`, `6`, `7`, `8`

### BOW STREET — 23 address labels; 2 road segments
`1`, `2`, `3`, `4`, `5`, `7`, `9`, `13`, `15`, `16`, `20`, `21`, `25`, `26`, `28`, `29`, `31`, `32`, `33`, `35`, `37`, `38`, `40`

### BRADFORD STREET — 19 address labels; 3 road segments
`1`, `2`, `3`, `5`, `6`, `7`, `10`, `14`, `15`, `16`, `19`, `20`, `21`, `22 24`, `23`, `26`, `27`, `28`, `29`

### BRADLEY ROAD — 15 address labels; 3 road segments
`1`, `3`, `4`, `5`, `6`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `18`

### BRENTWOOD AVENUE — 6 address labels; 2 road segments
`1`, `2`, `3`, `4`, `5`, `7`

### BRIDGE STREET — 147 address labels; 51 road segments
`1`, `2`, `2 REAR`, `3 5`, `6 REAR`, `8`, `9`, `10`, `11`, `12`, `14`, `15`, `16`, `18`, `19`, `20`, `21`, `22`, `23`, `25`, `26`, `27`, `29`, `31`, `33`, `34`, `35`, `38 1/2`, `38 REAR`, `39`, `40`, `41`, `43`, `44`, `45`, `46`, `47`, `48`, `49`, `50`, `51`, `53`, `54 56`, `57 59`, `58`, `60`, `61`, `62`, `63`, `64`
`65`, `69`, `70`, `71`, `72 74`, `76`, `77`, `78`, `79`, `80`, `81`, `82`, `83`, `85`, `87`, `89`, `92`, `93`, `93 95`, `94`, `96`, `98`, `99`, `101`, `102`, `103`, `104`, `106`, `107`, `109`, `110`, `112`, `113`, `113 1/2`, `114`, `114 1/2`, `116`, `118`, `120`, `121`, `121 1/2`, `122`, `123`, `126`, `127`, `128`, `129`, `130`, `131`, `132`
`134`, `135`, `136`, `137`, `138`, `140`, `142`, `144`, `146`, `150 REAR`, `151`, `152 154`, `155`, `156`, `158`, `159`, `160`, `162`, `164`, `166 168`, `170 220`, `205`, `211`, `234`, `242`, `252`, `252 REAR`, `280`, `287`, `293`, `297`, `298`, `311`, `318`, `330`, `331`, `333`, `335`, `336 REAR`, `337`, `340`, `346`, `347`, `350`, `351`, `354`, `401`

### BRIGGS STREET — 25 address labels; 1 road segments
`2`, `4`, `6`, `8`, `10`, `12`, `13`, `14`, `16`, `17`, `18`, `19`, `20`, `21`, `23`, `24`, `25`, `26`, `27`, `28`, `29 31`, `32`, `33`, `34`, `35`

### BRISTOL STREET — 8 address labels; 1 road segments
`4`, `5`, `6`, `7`, `8`, `10`, `11`, `12`

### BRITTANIA CIRCLE — 60 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `41`, `42`, `43`, `44`, `45`, `46`, `47`, `48`, `49`, `51`
`53`, `55`, `57`, `59`, `61`, `63`, `65`, `67`, `69`, `71`

### BROAD STREET — 52 address labels; 8 road segments
`1`, `2`, `3`, `4`, `5`, `5R`, `6`, `8`, `10`, `12`, `14`, `18`, `19`, `19 1/2`, `20`, `21`, `21 1/2`, `23`, `23 1/2`, `25`, `25 1/2`, `27`, `28 28 1/2`, `29`, `30`, `31`, `32`, `34`, `35`, `37`, `38`, `40`, `42`, `44`, `45`, `45 REAR`, `46`, `47`, `49`, `51`, `52`, `53`, `55`, `57`, `59`, `61`, `63`, `64`, `65`, `66`
`68`, `70`

### BROADWAY — 32 address labels; 6 road segments
`8 10`, `13`, `15`, `16`, `17`, `22`, `27`, `48`, `50`, `54`, `58`, `86`, `88`, `90`, `95`, `96`, `98`, `99`, `99 REAR`, `100`, `101`, `102`, `103`, `105`, `106`, `107`, `108`, `109`, `111`, `112`, `113`, `120`

### BROOKS COURT — 1 address labels; 1 road segments
`1`

### BROOKS STREET — 9 address labels; 1 road segments
`1`, `3`, `5`, `7`, `9`, `11`, `12`, `13`, `[no number] BROOKS STREET`

### BROWN STREET — 8 address labels; 6 road segments
`1`, `2`, `4`, `6`, `8`, `10`, `16`, `18`

### BROWN STREET COURT — no address points in this source

### BRYANT STREET — 6 address labels; 2 road segments
`1-3`, `2`, `4`, `11 13`, `17`, `19`

### BUCHANAN ROAD — 19 address labels; 2 road segments
`2`, `4`, `6`, `8`, `10`, `12`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `24`, `25`, `27`, `29`, `36`, `38`

### BUENA VISTA AVENUE — 23 address labels; 3 road segments
`15`, `17`, `18`, `19`, `20`, `21`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `32`, `33`, `34`, `36`, `37`, `38`, `39`, `40`

### BUENA VISTA AVENUE WEST — 9 address labels; 0 road segments
`1`, `2`, `4`, `5`, `6`, `8`, `10`, `12`, `14`

### BUFFUM STREET — 59 address labels; 6 road segments
`1`, `3`, `3 1/2`, `3 1/2 R`, `4`, `5`, `5 1/2`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `21`, `21 1/2`, `22`, `23`, `24`, `25 27`, `26`, `28 28A`, `29`, `31`, `31 1/2`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `41`, `42`, `44`, `47`, `49`, `51`, `52`, `53`, `54`
`55`, `56`, `57`, `58`, `60`, `61`, `62`, `64`, `65`

### BUFFUM STREET EXT — 5 address labels; 0 road segments
`2A`, `4A`, `6A`, `7A`, `8A`

### BURKE STREET — 2 address labels; 1 road segments
`4`, `13`

### BURNSIDE STREET — 14 address labels; 1 road segments
`4`, `5`, `6`, `7`, `7 1/2`, `8`, `9`, `11`, `12`, `14`, `15`, `16`, `18`, `20`

### BUTLER STREET — 46 address labels; 9 road segments
`1`, `3`, `9`, `10`, `12`, `14`, `16`, `17`, `18`, `19`, `21`, `22`, `25`, `26`, `29`, `30`, `31`, `36`, `38`, `39`, `40`, `41`, `43`, `44`, `46`, `47`, `48`, `48 REAR`, `49`, `51`, `52`, `53`, `55`, `57`, `60`, `61`, `62`, `63`, `64`, `65`, `66`, `67`, `68`, `69`, `71`, `72 74`

### CABOT STREET — 31 address labels; 6 road segments
`1`, `2`, `4`, `5`, `10`, `12`, `15`, `16`, `18`, `21`, `22`, `23`, `24`, `25`, `26`, `28`, `29`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `41`, `42`, `43`

### CALABRESE STREET — 17 address labels; 1 road segments
`4`, `6`, `10`, `11`, `12`, `14`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `28`

### CALUMET STREET — 12 address labels; 3 road segments
`30`, `31`, `34`, `38`, `40`, `42`, `43`, `44`, `45`, `46`, `47`, `[no number] CALUMET STREET`

### CAMBRIDGE STREET — 13 address labels; 2 road segments
`1`, `1 A`, `3`, `6`, `7`, `9`, `11`, `13`, `14`, `15`, `16`, `17`, `18`

### CANAL STREET — 62 address labels; 21 road segments
`1`, `4`, `10`, `17`, `47`, `51`, `53`, `53 1/2`, `57`, `65`, `75`, `87`, `89`, `93`, `97`, `99`, `99 1/2`, `101`, `103`, `105`, `120`, `125`, `127`, `130`, `135`, `136`, `141`, `142`, `142 REAR`, `142 RR`, `143`, `144`, `145`, `150`, `151`, `201`, `203`, `208`, `212`, `216`, `218`, `220`, `222`, `224`, `224 1/2`, `225`, `226`, `228`, `230`, `250 254`
`259`, `260`, `265`, `266`, `267`, `282`, `282 REAR`, `286`, `290`, `292`, `296`, `300`

### CAPTAINS LANE — 4 address labels; 0 road segments
`2`, `4`, `6`, `8`

### CARLTON STREET — 25 address labels; 1 road segments
`1`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `29`, `33`

### CAROL WAY — 1 address labels; 4 road segments
`1`

### CARPENTER STREET — 8 address labels; 2 road segments
`3`, `4`, `5`, `6`, `7`, `8`, `10`, `12`

### CARRIAGE HILL LANE — 22 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `23`

### CARROLLTON ST EXT — 2 address labels; 0 road segments
`1`, `2`

### CARROLLTON STREET — 6 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`

### CARROLTON STREET — no address points in this source

### CASTLE ROAD — 3 address labels; 1 road segments
`1`, `6`, `8`

### CAULDRON COURT — 7 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`

### CAVENDISH CIRCLE — 80 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `41`, `42`, `43`, `44`, `45`, `46`, `47`, `48`, `49`, `50`
`51`, `52`, `53`, `54`, `55`, `56`, `57`, `58`, `59`, `60`, `61`, `62`, `63`, `64`, `65`, `66`, `67`, `68`, `70`, `72`, `74`, `76`, `78`, `80`, `82`, `84`, `86`, `88`, `90`, `92`

### CAWLEY WAY — 1 address labels; 1 road segments
`1`

### CEDAR AVENUE — 6 address labels; 1 road segments
`3`, `4 6`, `5`, `7`, `9`, `12`

### CEDAR HILL ROAD — 5 address labels; 1 road segments
`3`, `4`, `5`, `6`, `7`

### CEDAR ROAD — 7 address labels; 1 road segments
`9`, `10`, `12`, `14`, `15`, `16`, `18`

### CEDAR STREET — 17 address labels; 4 road segments
`2`, `11`, `15`, `20`, `21`, `23 25`, `24`, `31`, `35`, `36`, `39`, `40`, `44`, `46`, `50`, `51`, `53`

### CEDAR STREET COURT — 3 address labels; 1 road segments
`2`, `3`, `7`

### CEDARCREST AVENUE — 29 address labels; 3 road segments
`0 REAR`, `2`, `3`, `4`, `5`, `7`, `9`, `11`, `12`, `16`, `17`, `19`, `20`, `21`, `22`, `23`, `23 REAR`, `24`, `25`, `27`, `28`, `29`, `31`, `32`, `33`, `34`, `35`, `40`, `[no number] RR CEDARCREST AVENUE`

### CEDARCREST ROAD — 16 address labels; 3 road segments
`0`, `1 3`, `2`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `17 1/2`, `19`

### CEDARVIEW STREET — 15 address labels; 2 road segments
`2`, `3`, `4`, `5`, `6`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `17`, `19`

### CEDARVIEW STREET SOUTH — 3 address labels; 0 road segments
`30`, `31`, `32`

### CELESTIAL WAY — 16 address labels; 0 road segments
`2`, `4`, `6`, `8`, `10`, `12`, `14`, `16`, `18`, `20`, `22`, `24`, `26`, `28`, `30`, `32`

### CENTER STREET — 6 address labels; 1 road segments
`1`, `2`, `3`, `5`, `6`, `8`

### CENTRAL STREET — 8 address labels; 2 road segments
`1 7`, `4 10`, `11`, `13`, `17`, `20`, `37`, `48 C-4B`

### CHAMPLAIN ROAD — 5 address labels; 2 road segments
`0`, `2`, `4`, `6`, `7`

### CHANDLER ROAD — 23 address labels; 4 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `22`, `24`, `26`

### CHANDLER STREET — 10 address labels; 1 road segments
`4`, `6`, `7`, `8`, `9`, `10`, `12`, `13`, `14`, `16`

### CHANELLE CIRCLE — 18 address labels; 0 road segments
`1`, `3`, `5`, `6`, `7`, `9`, `10`, `11`, `13`, `14`, `15`, `17`, `18`, `19`, `21`, `22`, `23`, `25`

### CHARLES STREET — 24 address labels; 2 road segments
`3 5`, `4`, `6`, `7`, `8`, `10`, `12`, `22`, `23`, `25`, `26`, `30`, `33`, `34`, `37`, `38`, `42`, `43`, `46`, `50`, `51`, `53`, `54`, `57 59`

### CHARLOTTE STREET — 7 address labels; 1 road segments
`6`, `7`, `8`, `10`, `12`, `14 REAR`, `16 REAR`

### CHARTER STREET — 11 address labels; 4 road segments
`24`, `26`, `27`, `28 38`, `39`, `43`, `43 REAR`, `45`, `51`, `53`, `57`

### CHASE STREET — 17 address labels; 2 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `8`, `9`, `10`, `12`, `15`, `16`, `16 1/2`, `17`, `18`, `22`, `24 26`

### CHERRY HILL AVENUE — 20 address labels; 2 road segments
`1`, `2`, `4`, `5`, `6`, `7`, `9`, `10`, `11`, `13`, `15`, `16`, `17`, `18`, `19`, `22`, `23`, `24`, `28`, `30`

### CHERRY STREET — 9 address labels; 1 road segments
`1`, `2`, `7 9`, `8`, `11`, `12`, `15`, `22`, `24`

### CHESTNUT STREET — 42 address labels; 5 road segments
`1`, `2`, `4`, `5`, `6`, `7`, `8`, `8 1/2`, `10`, `12`, `13`, `14`, `15`, `17`, `17 1/2 U1`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `33`, `34`, `35`, `37`, `38`, `39`, `40`, `41`, `42`, `43`, `44`, `46`, `48`

### CHEVAL AVENUE — 17 address labels; 4 road segments
`2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `11`, `13`, `14`, `15`, `17`, `19`, `21`, `23`, `25`

### CHILDRENS ISLAND — 1 address labels; 0 road segments
`[no number] CHILDRENS ISLAND`

### CHURCH STREET — 8 address labels; 2 road segments
`11`, `15`, `17`, `19`, `21`, `30`, `32`, `43`

### CHURCHILL STREET — 6 address labels; 2 road segments
`7`, `10`, `12`, `14`, `15`, `16`

### CIRCLE HILL ROAD — 42 address labels; 4 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14`, `15`, `16`, `17`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `41`, `42`, `44`, `47`, `50`

### CLAREMONT ROAD — 5 address labels; 2 road segments
`1`, `4 6`, `5`, `8`, `10`

### CLARK AVENUE — 22 address labels; 2 road segments
`0`, `1`, `2`, `3`, `4`, `5`, `6`, `7`, `9`, `10`, `11`, `12`, `13`, `16`, `18`, `20`, `21`, `22`, `23`, `24`, `25`, `[no number] CLARK AVENUE`

### CLARK STREET — 42 address labels; 3 road segments
`1`, `3`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14`, `15`, `16`, `19`, `20`, `21`, `22`, `24`, `26`, `27`, `28`, `30`, `31`, `32`, `33`, `34`, `36`, `37`, `38`, `39`, `39 REAR`, `40`, `41`, `42`, `44`, `45`, `46`, `47`, `48`, `49`, `51`, `53`

### CLEVELAND ROAD — 21 address labels; 2 road segments
`1`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21 23`, `22`, `25`

### CLEVELAND ROAD EXT — 8 address labels; 0 road segments
`2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`

### CLEVELAND STREET — 9 address labels; 1 road segments
`3`, `5`, `7`, `9`, `10`, `12`, `14`, `15`, `16`

### CLIFF STREET — 8 address labels; 2 road segments
`4`, `8`, `10`, `12`, `15`, `16`, `17`, `18`

### CLIFTON AVENUE — 22 address labels; 4 road segments
`1`, `2`, `3`, `5`, `6 8`, `7`, `9`, `11`, `12`, `13`, `14`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `28`, `30`, `32 38`

### CLOUTMAN STREET — 9 address labels; 1 road segments
`7`, `8`, `9`, `10`, `12`, `14`, `15`, `16`, `24`

### CLOVER STREET — no address points in this source

### CLOVERDALE AVENUE — 19 address labels; 2 road segments
`2`, `3`, `4`, `5`, `6`, `7`, `9`, `11`, `12`, `15`, `18`, `19`, `20`, `21`, `25`, `28`, `29`, `30`, `31`

### COLBY STREET — 6 address labels; 1 road segments
`3`, `6`, `11`, `15`, `90`, `100`

### COLLINS STREET — 10 address labels; 2 road segments
`1`, `2`, `3`, `5`, `7`, `9`, `11`, `13 15`, `17`, `31`

### COLONIAL ROAD — 3 address labels; 2 road segments
`10`, `20`, `25`

### COLUMBUS AVENUE — 42 address labels; 7 road segments
`2`, `6`, `10`, `13`, `14`, `19`, `20`, `21`, `22`, `26`, `27`, `30`, `31`, `35`, `38`, `40`, `41`, `44`, `55`, `61`, `65`, `71`, `75`, `79`, `92`, `95`, `96`, `97`, `102`, `103`, `105`, `109`, `111`, `112`, `114`, `116`, `117`, `118`, `121`, `125`, `126`, `129`

### COLUMBUS SQUARE — 6 address labels; 0 road segments
`2`, `3`, `4`, `5`, `7`, `[no number] COLUMBUS SQUARE`

### COMMERCIAL STREET — 12 address labels; 2 road segments
`1 REAR`, `2`, `3 REAR`, `5 REAR`, `7 REAR`, `16`, `18`, `20`, `32`, `34`, `36`, `38`

### CONANT STREET — 19 address labels; 2 road segments
`4`, `7 9`, `8`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`

### CONGRESS STREET — 23 address labels; 7 road segments
`19`, `23`, `24`, `47`, `61`, `65 67`, `73`, `78`, `79`, `81`, `83`, `84`, `87`, `88`, `90`, `95`, `96`, `99`, `100`, `101`, `105`, `108`, `117`

### CONNERS ROAD — 10 address labels; 2 road segments
`3`, `5`, `6`, `7`, `8`, `9`, `10`, `12`, `14`, `16`

### COTTAGE STREET — 5 address labels; 1 road segments
`5`, `6`, `7`, `8`, `9`

### COUNTRYSIDE LANE — 12 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`

### COURAGEOUS COURT — 1 address labels; 1 road segments
`1`

### COUSINS STREET — 18 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `11`, `12`, `14`, `15`, `16`, `17`, `19`, `21`, `23`

### CRESCENT DRIVE — 30 address labels; 3 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `16`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `32`

### CRESSEY AVENUE — 9 address labels; 1 road segments
`2`, `3`, `4`, `5`, `6`, `8`, `9`, `11`, `14`

### CROMBIE STREET — 8 address labels; 1 road segments
`7`, `9`, `10`, `12`, `13`, `15`, `16`, `18`

### CROMWELL STREET — 3 address labels; 1 road segments
`3 5`, `6`, `7`

### CROSBY STREET — 7 address labels; 1 road segments
`1`, `3`, `4`, `9`, `10`, `11`, `15`

### CROSS AVENUE — 4 address labels; 2 road segments
`1`, `2`, `3`, `4`

### CROSS STREET — 15 address labels; 4 road segments
`3`, `4`, `8`, `10`, `13`, `14`, `15 17`, `16`, `19`, `20`, `21`, `23`, `25`, `26`, `27`

### CROSS STREET COURT — 3 address labels; 1 road segments
`5`, `7`, `8`

### CROWDIS STREET — 32 address labels; 4 road segments
`2`, `4`, `5`, `7`, `13`, `14`, `17`, `21`, `22`, `22 A`, `23`, `24`, `25`, `27`, `27 1/2`, `28`, `29`, `30`, `31`, `32`, `33`, `34`, `35 37`, `36`, `38`, `39 41`, `42`, `43`, `44`, `46`, `48`, `50`

### CUNNEY ISLAND — 1 address labels; 0 road segments
`[no number] CUNNEY ISLAND`

### CURTIS STREET — 10 address labels; 2 road segments
`2`, `4`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14`

### CUSHING STREET — 19 address labels; 3 road segments
`4`, `4 1/2`, `5`, `6`, `7`, `8`, `9`, `10 12`, `14`, `15`, `16`, `17`, `19`, `21`, `25`, `26`, `27`, `29`, `30`

### CYPRESS STREET — 10 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `11`

### DALTON PARKWAY — 12 address labels; 4 road segments
`1`, `2`, `3`, `5`, `9`, `11`, `13`, `14`, `15`, `17`, `18`, `[no number] DALTON PARKWAY`

### DANIELS STREET — 27 address labels; 4 road segments
`1`, `2`, `4`, `5`, `6`, `7`, `8 1/2`, `9`, `10`, `11`, `12`, `12 1/2`, `13`, `14`, `15`, `16`, `17`, `25`, `26`, `27`, `34`, `35`, `37`, `39`, `40`, `45`, `[no number] DANIELS STREET`

### DANIELS STREET COURT — 5 address labels; 2 road segments
`1`, `1A`, `3`, `4`, `5`

### DAY AVENUE — 3 address labels; 1 road segments
`1`, `7`, `9`

### DEARBORN LANE — 5 address labels; 1 road segments
`2`, `6`, `8`, `10`, `12`

### DEARBORN STREET — 56 address labels; 10 road segments
`1`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `12 1/2`, `14`, `15`, `16`, `17`, `19`, `20`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `29 1/2`, `30`, `30 1/2`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `40`, `41`, `42`, `45`, `46`, `48`, `49`, `51`, `55`, `57`, `61`, `63`, `64`
`65`, `66`, `67`, `68`, `69`, `70`

### DEFRANCESCO AVENUE — 2 address labels; 1 road segments
`0`, `1`

### DELL STREET — 3 address labels; 0 road segments
`13`, `44`, `46 48`

### DERBY SQUARE — 9 address labels; 0 road segments
`1`, `5`, `7`, `9`, `11`, `11A`, `13`, `15`, `[no number] DERBY SQUARE`

### DERBY STREET — 93 address labels; 20 road segments
`6`, `8`, `12`, `16`, `34`, `36`, `40`, `44`, `48`, `50`, `54`, `58`, `60`, `62`, `66`, `67`, `68`, `72`, `74`, `78`, `81`, `82`, `83 85`, `84 86`, `91 95`, `92`, `94`, `97 99`, `100`, `101`, `102`, `104`, `105`, `106`, `109`, `110`, `111`, `114`, `115`, `117`, `118`, `122`, `124`, `125`, `126`, `127`, `128`, `131`, `132`, `135`
`136`, `137`, `140`, `142 148`, `143`, `145`, `149`, `152 156`, `155`, `158 162`, `159`, `163 173`, `164 178`, `180`, `188`, `195`, `197`, `199`, `201`, `204`, `206`, `214`, `215`, `222`, `223 231`, `225`, `245`, `250`, `274`, `278 282`, `281`, `283`, `285`, `288`, `289`, `295`, `300`, `311`, `315`, `316`, `318`, `320 C-2A-R`, `322`

### DESMOND TERRACE — 6 address labels; 1 road segments
`2`, `3`, `4`, `5`, `6`, `7`

### DEVEREAUX AVENUE — 3 address labels; 1 road segments
`1`, `3`, `4`

### DEVEREAUX STREET — 4 address labels; 1 road segments
`2 4`, `3`, `6`, `7`

### DEWEY DRIVE — 4 address labels; 4 road segments
`2`, `3`, `4`, `5`

### DI PIETRO AVENUE — no address points in this source

### DIBIASE STREET — 9 address labels; 2 road segments
`1`, `2`, `3`, `4`, `6`, `7`, `8`, `9`, `11`

### DIPIETRO AVENUE — 1 address labels; 0 road segments
`1`

### DODGE STREET — 2 address labels; 2 road segments
`3`, `7`

### DODGE STREET COURT — 1 address labels; 2 road segments
`9`

### DOVE AVENUE — 2 address labels; 2 road segments
`1`, `[no number] DOVE AVENUE`

### DOW STREET — 15 address labels; 4 road segments
`10`, `11`, `12`, `15`, `16`, `17`, `20`, `26`, `40`, `43`, `44`, `51`, `52 60`, `53`, `57`

### DOWNING STREET — 2 address labels; 1 road segments
`1`, `2`

### DUNDEE STREET — 11 address labels; 2 road segments
`0`, `1`, `2`, `2 REAR`, `3`, `4`, `5`, `6`, `8`, `10`, `12`

### DUNLAP STREET — 48 address labels; 5 road segments
`1`, `2`, `4`, `5`, `8`, `9`, `11`, `12`, `13`, `14`, `16`, `17`, `19`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `42`, `43`, `44`, `45`, `46`, `48`, `49`, `50`, `51`, `52`, `53`, `57`, `59`, `63`, `65`, `67`

### DURKIN — no address points in this source

### DURKIN ROAD — 6 address labels; 0 road segments
`1`, `2`, `4`, `6`, `7`, `8`

### DUSTIN STREET — 4 address labels; 1 road segments
`1`, `2`, `3`, `4`

### EAST COLLINS STREET — 21 address labels; 5 road segments
`1`, `4`, `5`, `6`, `7`, `8`, `9 9 1/2`, `10`, `11 11 1/2`, `12`, `14`, `15`, `15 1/2`, `17`, `18`, `19`, `21`, `23`, `25`, `27`, `[no number] EAST COLLINS STREET`

### EAST INDIA SQUARE — 1 address labels; 0 road segments
`2`

### EAST INDIA SQUARE MALL — no address points in this source

### EATON PLACE — 2 address labels; 1 road segments
`2 6`, `3`

### ECLIPSE LANE — 18 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `15`, `17`, `19`, `21`, `23`

### EDEN STREET — 16 address labels; 1 road segments
`3`, `6`, `7`, `10`, `11`, `14`, `16`, `17`, `19`, `22`, `23`, `24`, `25`, `27`, `28`, `30`

### ELEANOR ROAD — 6 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`

### ELM AVENUE — 13 address labels; 1 road segments
`1`, `2`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `17`, `20`

### EMERALD AVENUE — 5 address labels; 1 road segments
`2`, `3`, `4`, `5`, `6`

### EMERALD STREET — no address points in this source

### EMERTON STREET — 8 address labels; 3 road segments
`1`, `2`, `4`, `7`, `13`, `17`, `19`, `21`

### ENDICOTT STREET — 29 address labels; 4 road segments
`20`, `23`, `24`, `27`, `32`, `35`, `36`, `37`, `38`, `39`, `41`, `43`, `45`, `46`, `47`, `48`, `49`, `52`, `53`, `55`, `57`, `58`, `61 63`, `65`, `67`, `69`, `72`, `74`, `76`

### ENGLISH STREET — 29 address labels; 3 road segments
`1`, `3`, `4`, `5`, `7`, `7 REAR`, `8`, `9`, `10`, `11`, `12`, `14`, `16`, `18`, `20`, `22`, `24`, `28`, `30`, `34`, `36 38`, `37`, `39`, `40`, `41`, `42`, `45`, `46`, `48`

### ESSEX STREET — 217 address labels; 43 road segments
`1`, `2`, `2 1/2`, `3`, `3 1/2`, `4`, `5`, `6`, `7`, `8`, `8 R`, `9`, `10`, `11`, `12`, `12 1/2`, `13`, `15`, `20`, `21`, `24`, `25`, `26`, `27`, `28`, `30`, `32`, `33`, `34`, `35`, `36`, `38`, `39`, `40`, `41`, `42`, `43`, `44`, `45`, `46 1/2`, `47`, `48`, `49`, `50`, `52`, `53`, `54`, `56`, `59`, `60`
`64`, `65`, `66`, `67`, `67 1/2`, `68`, `69`, `70`, `71`, `72`, `73`, `74`, `76`, `78`, `81`, `83 85`, `84 88`, `91`, `92`, `94`, `95`, `96`, `97`, `98`, `99`, `101`, `105`, `107`, `109`, `121`, `125`, `127`, `129`, `131`, `132 134`, `133`, `136`, `137`, `144`, `158`, `161`, `173`, `179`, `181`, `185`, `190`, `192`, `194`, `196`, `197 201`
`197 REAR`, `198`, `203`, `208`, `216`, `217`, `224`, `226`, `227`, `230`, `232`, `237 245`, `244`, `246`, `248`, `250`, `253`, `256`, `259`, `260`, `262`, `265`, `266`, `267`, `270`, `275 281`, `283 287`, `284`, `289`, `292`, `299`, `300`, `301`, `302`, `304`, `309`, `310`, `311`, `313`, `314`, `315 317`, `316`, `318`, `319`, `324 328`, `329`, `330`, `331`, `333`, `335`
`336`, `337`, `342`, `343`, `344`, `346`, `347`, `348`, `350 352`, `354`, `355`, `356`, `357`, `358`, `359`, `360`, `361`, `362`, `364`, `365`, `372`, `373`, `374`, `376`, `377`, `380`, `381 385`, `384`, `386`, `387`, `388`, `389`, `391`, `392`, `393`, `394`, `395`, `396`, `396 1/2`, `397`, `398`, `400`, `401`, `402`, `403`, `405`, `406`, `407`, `407 REAR`, `408`
`409`, `412`, `413`, `414`, `415`, `416`, `418`, `420`, `421`, `424`, `426`, `427`, `430`, `431`, `432`, `434`, `436`

### EVERETT ROAD — 8 address labels; 1 road segments
`3`, `4`, `5`, `7`, `9`, `10`, `13`, `15`

### FAIRFIELD STREET — 12 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `11`, `12`, `14`, `15`

### FAIRMOUNT STREET — 24 address labels; 3 road segments
`3`, `5`, `6`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `18`, `21`, `27`, `28`, `29`, `31&33`, `32`, `34`, `36 38`, `40`, `41`, `42`

### FAIRVIEW AVENUE — 7 address labels; 1 road segments
`1`, `2`, `4`, `5`, `6`, `7`, `8`

### FAIRVIEW ROAD — 15 address labels; 2 road segments
`4`, `5`, `6`, `7`, `8`, `9`, `10`, `17`, `18`, `21`, `25`, `27`, `30`, `31`, `33`

### FARREL — no address points in this source

### FAYS AVENUE — 4 address labels; 0 road segments
`191`, `199`, `201`, `205`

### FEDERAL COURT — 3 address labels; 1 road segments
`3`, `4`, `6`

### FEDERAL STREET — 113 address labels; 14 road segments
`10`, `15`, `20`, `28`, `29`, `30`, `32 34`, `33`, `36`, `41`, `43`, `45`, `47`, `49`, `54`, `55`, `59`, `63`, `65`, `76 76-1/2`, `78`, `80`, `82`, `84`, `85`, `86`, `87`, `88`, `88A`, `89`, `90`, `91 93`, `92`, `94`, `95`, `100`, `101`, `102`, `103`, `104`, `105`, `106`, `107`, `108`, `110`, `111`, `112`, `113`, `114`, `115`
`116`, `117`, `118`, `119`, `120`, `121`, `122`, `123`, `124`, `126`, `126 1/2`, `128 130`, `131`, `134`, `135`, `136`, `138`, `139`, `140`, `141`, `142`, `143`, `144`, `145`, `146`, `148`, `149`, `150`, `151`, `153`, `155`, `157`, `158`, `159`, `160`, `161`, `162`, `164`, `165`, `166`, `167`, `169`, `170`, `171`, `172`, `173`, `174`, `175`, `176`, `177 179`
`178`, `180`, `180 A`, `181`, `182`, `183`, `183 R`, `185`, `186`, `187`, `188`, `192`, `194`

### FELT STREET — 18 address labels; 4 road segments
`2`, `4`, `11`, `15`, `18`, `23`, `31`, `35`, `36`, `40`, `41`, `45`, `49`, `53`, `54`, `55`, `56`, `58`

### FELT STREET WAY — 1 address labels; 1 road segments
`0`

### FERRY STREET — no address points in this source

### FILLMORE ROAD — 8 address labels; 2 road segments
`1`, `3`, `5`, `7`, `9`, `11`, `13`, `15`

### FIRST STREET — 15 address labels; 7 road segments
`4`, `7`, `9`, `10 12`, `11`, `13`, `15`, `17 27`, `29`, `31`, `33`, `35`, `40`, `43`, `[no number] FIRST STREET`

### FLETCHER WAY — 4 address labels; 2 road segments
`1`, `2`, `3`, `4`

### FLINT STREET — 37 address labels; 10 road segments
`2`, `5 7`, `6`, `10`, `14`, `17`, `19`, `21`, `25`, `27`, `31`, `33`, `35`, `38`, `40`, `41`, `52 56`, `63`, `64`, `70`, `72`, `73`, `75`, `79`, `80`, `81`, `82`, `83`, `84`, `85`, `86`, `87`, `88`, `89`, `90`, `91`, `92`

### FLORENCE STREET — 4 address labels; 1 road segments
`1`, `4`, `5`, `7`

### FLYING CLOUD LANE — 20 address labels; 0 road segments
`2`, `4`, `6`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `18`, `20`, `21`, `22`, `23`, `24`, `25`, `27`

### FLYNN STREET — 7 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `8`

### FOREST AVENUE — 24 address labels; 4 road segments
`2`, `4`, `5`, `6`, `7`, `8`, `9`, `10 12`, `11`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `22`, `24`, `26`, `28`, `30`, `32`, `34`

### FORRESTER STREET — 41 address labels; 6 road segments
`1`, `2 4`, `7`, `8`, `9`, `10`, `11`, `12`, `14`, `15`, `16`, `21`, `22`, `24`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `32`, `33`, `33 35`, `34`, `36`, `37`, `41`, `44`, `45`, `46`, `48`, `51`, `52`, `54`, `55`, `56`, `57`, `60`, `62`, `64 66`

### FORT AVENUE — 63 address labels; 12 road segments
`1`, `1 REAR`, `2`, `3`, `4`, `5`, `5 1/2`, `9`, `10`, `11`, `12`, `13`, `14`, `14 REAR`, `16`, `17`, `18`, `24`, `26 34`, `27`, `31`, `33`, `35`, `37`, `39`, `41`, `43`, `45`, `47`, `49`, `51`, `53`, `57`, `59`, `77`, `77 REAR`, `79`, `80`, `81`, `129`, `133`, `135`, `137`, `141`, `143`, `145`, `151`, `153`, `155`, `155 REAR`
`159`, `161`, `167`, `175`, `177`, `183 185`, `187`, `190`, `191`, `195`, `197`, `200`, `205`

### FORTUNE WAY — 8 address labels; 0 road segments
`1`, `3`, `5`, `7`, `9`, `11`, `13`, `15`

### FOSTER COURT — 7 address labels; 1 road segments
`2`, `6`, `7`, `8`, `9`, `10`, `12`

### FOSTER STREET — 22 address labels; 4 road segments
`5`, `6`, `7`, `9`, `10`, `10 REAR`, `11`, `12`, `13`, `14`, `16`, `17`, `18`, `19`, `21`, `22`, `24`, `25`, `27`, `27 1/2`, `28`, `29`

### FOWLER STREET — 15 address labels; 2 road segments
`8`, `9`, `11`, `11 1/2`, `11 1/2 U4`, `12`, `13`, `14`, `15`, `17`, `19`, `20`, `21`, `22`, `24`

### FRANCIS ROAD — 22 address labels; 1 road segments
`3`, `4`, `5`, `6`, `7`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`

### FRANKLIN COURT — 2 address labels; 1 road segments
`1`, `3`

### FRANKLIN STREET — 18 address labels; 5 road segments
`4`, `7`, `8`, `9`, `10`, `12`, `13 15`, `14`, `16`, `20`, `23`, `27`, `29`, `33`, `37 39`, `41 43`, `45 47`, `51`

### FREDERICK STREET — 7 address labels; 2 road segments
`1`, `2`, `3`, `4`, `5`, `5 REAR`, `6 REAR`

### FREEDOM HOLLOW — 43 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `50`, `78`, `79`, `80`, `81`, `82`, `83`, `84`, `85`, `86`, `87`, `88`, `89`, `90`, `91`, `92`, `93`, `94`, `95`, `96`, `97`, `98`

### FREEMAN ROAD — 17 address labels; 1 road segments
`2`, `3`, `5`, `7`, `8`, `10`, `11`, `12`, `13`, `15`, `16`, `17`, `18`, `19`, `20`, `22`, `24`

### FRIEND STREET — 9 address labels; 2 road segments
`1`, `2`, `2 1/2`, `3`, `4`, `5`, `7`, `8`, `9`

### FRIENDSHIP LANE — 1 address labels; 0 road segments
`1`

### FRONT STREET — 8 address labels; 3 road segments
`2`, `3`, `6`, `15`, `17 21`, `18 20`, `34`, `38`

### GABLES CIRCLE — 24 address labels; 2 road segments
`1`, `3`, `4`, `5`, `6`, `7`, `8`, `8A`, `9`, `10`, `11`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `22`, `24`, `26`, `28`, `30`

### GALLOWS CIRCLE — 7 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`

### GALLOWS HILL ROAD — 51 address labels; 7 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `31`, `32`, `33`, `34`, `35`, `37`, `39`, `41`, `43`, `44`, `45`, `46`, `47`, `48`, `49`, `50`, `51`, `52`, `53`, `54`, `55`
`56`

### GARDEN TERRACE — no address points in this source

### GARDNER STREET — 32 address labels; 2 road segments
`1`, `2`, `3`, `5`, `6 1/2`, `7`, `7 1/2`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `26`, `27`, `28`, `29`, `30`, `32`, `34`, `36 38`, `38`

### GEDNEY COURT — 2 address labels; 1 road segments
`1`, `2`

### GEDNEY STREET — 3 address labels; 2 road segments
`5`, `13 17`, `19`

### GENEVA STREET — 13 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `9`, `10`, `12`, `13`, `14`, `17 19`, `18`, `26`

### GERRISH PLACE — 1 address labels; 1 road segments
`1 3`

### GIFFORD COURT — 5 address labels; 0 road segments
`2 4`, `6`, `8`, `10`, `12`

### GIFFORDS COURT — no address points in this source

### GLENDALE STREET — 12 address labels; 1 road segments
`1`, `6 8`, `7`, `10`, `11`, `13`, `14`, `15`, `18`, `21`, `23`, `24`

### GLENN AVENUE — 3 address labels; 2 road segments
`14`, `16`, `17`

### GLOVER STREET — 11 address labels; 2 road segments
`2`, `4`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14`, `16`

### GOOD CIRCLE — 3 address labels; 0 road segments
`1`, `3`, `5`

### GOOD HOPE LANE — 14 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14`, `16`

### GOODELL STREET — 19 address labels; 1 road segments
`3`, `4`, `5`, `6`, `7`, `8`, `9`, `11`, `12`, `14`, `15`, `16`, `17`, `19`, `20`, `21`, `21 1/2`, `23`, `24`

### GOODHUE STREET — 4 address labels; 3 road segments
`2`, `11`, `12`, `28`

### GRAFTON STREET — 8 address labels; 1 road segments
`7`, `8`, `9`, `10`, `11`, `12`, `13`, `16`

### GRAND TURK WAY — 10 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `7`, `9`, `10`, `11`, `12`

### GRANITE STREET — 11 address labels; 1 road segments
`1`, `3`, `4`, `5`, `6`, `7`, `9`, `10`, `12`, `14`, `16`

### GRANT ROAD — 19 address labels; 3 road segments
`1`, `2`, `3`, `5`, `6`, `8`, `10`, `12`, `14`, `16`, `17`, `20`, `21`, `22`, `23`, `24`, `25`, `27`, `29`

### GREAT MISERY ISLAND — 1 address labels; 0 road segments
`[no number] GREAT MISERY ISLAND`

### GREEN LEDGE STREET — 5 address labels; 1 road segments
`3`, `4`, `5`, `6`, `7`

### GREEN STREET — 19 address labels; 3 road segments
`1 -3`, `2`, `6`, `7`, `10`, `12`, `15`, `17`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `29`, `29 1/2`

### GREENLAWN AVENUE — 16 address labels; 2 road segments
`3`, `4`, `5`, `6`, `7`, `8`, `9`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`

### GREENWAY ROAD — 26 address labels; 3 road segments
`1 B`, `3`, `5`, `6`, `7`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `17`, `19`, `22`, `26`, `28`, `30`, `31`, `32`, `33`, `35`, `37`, `38`, `39`, `41`

### GRIFFIN PLACE — 1 address labels; 1 road segments
`2`

### GRISWOLD DRIVE — 7 address labels; 2 road segments
`1`, `3`, `5`, `7`, `9`, `11`, `13`

### GROVE STREET — 32 address labels; 10 road segments
`8`, `12`, `13`, `14`, `15`, `17`, `20`, `22`, `23`, `23 REAR`, `24`, `26`, `28`, `28 1/2`, `29 37`, `30`, `30 36`, `39`, `41`, `43`, `50`, `55`, `57`, `57 REAR`, `57 RR`, `60`, `63`, `64`, `72`, `73`, `74`, `75`

### HALSEY WAY — 6 address labels; 2 road segments
`1`, `2`, `3`, `4`, `5`, `6`

### HAMILTON STREET — 7 address labels; 1 road segments
`1`, `3`, `4`, `6`, `7`, `8`, `10`

### HANCOCK STREET — 35 address labels; 4 road segments
`4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `32`, `35`, `41`, `43`, `47`, `51`, `53`, `55`

### HANSON STREET — 25 address labels; 5 road segments
`4`, `6`, `8`, `12`, `19`, `20`, `22`, `24`, `27`, `29`, `30`, `31`, `32`, `33`, `35`, `36`, `37`, `38`, `40`, `42`, `44`, `46`, `48`, `50`, `53`

### HARBOR STREET — 26 address labels; 5 road segments
`1`, `5`, `11`, `15`, `19`, `20`, `21`, `25`, `29`, `32`, `33`, `34`, `36`, `37`, `38`, `39`, `40`, `41`, `42`, `53`, `56`, `57 59`, `64`, `65`, `69`, `73 75`

### HARBOR VIEW TERRACE — 4 address labels; 1 road segments
`3`, `6`, `8`, `9`

### HARDY STREET — 22 address labels; 2 road segments
`3`, `4`, `5`, `6`, `7`, `8`, `10`, `11`, `11 1/2`, `12`, `14`, `15`, `16`, `17`, `18`, `20`, `22`, `22 1/2`, `24`, `24 1/2`, `25`, `26`

### HARMONY GROVE ROAD — 5 address labels; 1 road segments
`1`, `3`, `5`, `7`, `[no number] HARMONY GROVE ROAD`

### HARMONY STREET — 3 address labels; 1 road segments
`5`, `6 8`, `7`

### HARRINGTON COURT — 4 address labels; 1 road segments
`1`, `3`, `5`, `6`

### HARRIS STREET — 8 address labels; 1 road segments
`2`, `5`, `6`, `7`, `10`, `12`, `14`, `15 17`

### HARRISON AVENUE — 7 address labels; 1 road segments
`1`, `3`, `4`, `11`, `12`, `14`, `15`

### HARRISON ROAD — 5 address labels; 1 road segments
`2`, `2 2A`, `4`, `6`, `8`

### HARROD STREET — 5 address labels; 2 road segments
`1`, `3`, `9`, `11`, `13`

### HART WAY — 4 address labels; 2 road segments
`1`, `2`, `3`, `4`

### HARTFORD STREET — 12 address labels; 1 road segments
`2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14`

### HATHORNE CRESCENT — 4 address labels; 1 road segments
`1 3`, `2`, `4`, `8`

### HATHORNE PLACE — 5 address labels; 1 road segments
`2`, `4`, `6`, `8`, `10`

### HATHORNE STREET — 36 address labels; 8 road segments
`9`, `10`, `11`, `14`, `15`, `20`, `24`, `26`, `30`, `34`, `37-39`, `38`, `42`, `45`, `46`, `47`, `48`, `49`, `51`, `53`, `54`, `55 57`, `58`, `59 61`, `62`, `63 65`, `64 66`, `67`, `68 70`, `69 71`, `72 74`, `73 75`, `76 78`, `77`, `80 82`, `84`

### HAWTHORNE BOULEVARD — 14 address labels; 4 road segments
`3`, `5`, `6`, `8 10`, `10 1/2`, `11`, `12 14`, `16`, `17`, `18`, `20`, `22`, `24`, `28`

### HAYES ROAD — 14 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `[no number] HAYES ROAD`

### HAYWARD STREET — 5 address labels; 1 road segments
`1`, `2 4`, `5`, `6`, `8`

### HAZEL STREET — 38 address labels; 5 road segments
`1`, `2A`, `3`, `4`, `5`, `6`, `8`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `19 1/2`, `20`, `20 A`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `30 1/2`, `31`, `32`, `33`, `34`, `35`, `36`, `38`, `40 42`

### HAZEL TERRACE — 2 address labels; 1 road segments
`6 R`, `6R`

### HEMENWAY ROAD — 8 address labels; 3 road segments
`9`, `10`, `11`, `14`, `15`, `16`, `17`, `21`

### HENRY STREET — 5 address labels; 1 road segments
`3`, `4`, `5`, `6`, `7`

### HERBERT STREET — 17 address labels; 1 road segments
`4`, `5`, `6`, `7`, `8 1/2`, `9`, `10`, `10 1/2`, `11`, `13 15`, `14`, `16`, `19 21`, `22`, `23`, `24`, `27`

### HERITAGE DRIVE — 12 address labels; 4 road segments
`1 2`, `3 4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14 16`, `17 17A`

### HERSEY STREET — 20 address labels; 1 road segments
`1`, `3`, `5`, `6`, `7`, `8`, `10`, `11`, `12`, `13`, `13 1/2`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `22`, `26`

### HIBERNIA LANE — 12 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`

### HIGGINSON SQUARE — 2 address labels; 0 road segments
`5`, `14`

### HIGH AVENUE — 1 address labels; 2 road segments
`1`

### HIGH STREET — 17 address labels; 2 road segments
`3`, `4`, `6`, `7`, `8`, `9`, `10`, `14`, `15`, `16`, `17`, `18`, `19 21`, `22 24`, `23`, `25`, `26`

### HIGH STREET COURT — 1 address labels; 1 road segments
`2`

### HIGHLAND AVENUE — 156 address labels; 43 road segments
`14`, `16`, `20`, `22`, `24`, `28`, `29`, `30`, `32`, `40`, `40 REAR`, `42 44`, `46`, `50`, `55`, `56`, `57`, `60`, `62`, `64`, `66`, `68`, `72`, `74`, `79`, `81`, `84`, `86`, `90`, `99`, `100`, `101`, `103`, `104`, `107`, `108`, `111`, `112`, `112 REAR`, `114 REAR`, `115`, `116 A1`, `116 REAR UA1`, `116 REAR UA2`, `116 REAR UB1`, `116 REAR UB2`, `117`, `118`, `119`, `121`
`122`, `123`, `124`, `124 REAR`, `126`, `127`, `128`, `130`, `133`, `134`, `136`, `137`, `138`, `140`, `141`, `144`, `146`, `150`, `154`, `158`, `162`, `166`, `168`, `199`, `201 205`, `204`, `207`, `218 222`, `227`, `230`, `232 234`, `248`, `250`, `259`, `260`, `262`, `267`, `272`, `276`, `278`, `282`, `284`, `288`, `296`, `297`, `300`, `301`, `303 305`, `303 REAR`, `305 REAR`
`307`, `309 311`, `310`, `318`, `319`, `320`, `329`, `331 333`, `334`, `342`, `346`, `347`, `355`, `358`, `366 368`, `370 376`, `373 REAR`, `378 380`, `379`, `382`, `383`, `386`, `387`, `388`, `390`, `392`, `393`, `397`, `399`, `400`, `401`, `403`, `405`, `411`, `415`, `419`, `429`, `435 443`, `440`, `455`, `458`, `459`, `460`, `462`, `465`, `467`, `469`, `471`, `473 477`, `479`
`481`, `483 485`, `488`, `488 REAR`, `490 REAR`, `[no number] REAR HIGHLAND AVENUE`

### HIGHLAND STREET — 16 address labels; 1 road segments
`7`, `9`, `11`, `13`, `15`, `17`, `19`, `21`, `25`, `31`, `35`, `41`, `51`, `53`, `55`, `59`

### HILLSIDE AVENUE — 31 address labels; 4 road segments
`2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `13`, `15`, `19`, `20`, `22`, `24`, `26`, `27`, `28`, `29`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `42`, `44`, `[no number] HILLSIDE AVENUE`

### HILTON STREET — 5 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`

### HODGES COURT — 8 address labels; 2 road segments
`2`, `4`, `5`, `7`, `9`, `10`, `12`, `14 16`

### HOLLY STREET — 18 address labels; 2 road segments
`1`, `2`, `2 1/2`, `2A`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `11`, `12`, `13`, `14`, `15`, `16`, `18`

### HOLYOKE SQUARE — 1 address labels; 1 road segments
`1`

### HOME STREET — 7 address labels; 2 road segments
`3`, `4`, `5`, `6`, `7`, `8`, `9`

### HORTON COURT — 4 address labels; 1 road segments
`1`, `2`, `3`, `4`

### HORTON STREET — 28 address labels; 3 road segments
`3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `20 REAR`, `21`, `22`, `23`, `24`, `25`, `27`, `29`, `31`, `34`, `42`

### HOSMER AVENUE — 3 address labels; 1 road segments
`1`, `2`, `3`

### HOWARD STREET — 21 address labels; 2 road segments
`1 3`, `2`, `5`, `7`, `8`, `10`, `12`, `13`, `16`, `18`, `22`, `24`, `26`, `28`, `30`, `34`, `38`, `40`, `42`, `48`, `50`

### HOWARD STREET EXTENSION — no address points in this source

### HUBON STREET — 8 address labels; 1 road segments
`8`, `10`, `11`, `13`, `14`, `15`, `17`, `19 A`

### INDIA STREET — no address points in this source

### INDIAN HILL LANE — 20 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`

### INTERVALE ROAD — 36 address labels; 3 road segments
`3`, `5 7`, `6`, `8`, `9`, `9 1/2`, `9 A`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `27`, `29`, `31`, `33`, `36 38`, `37`, `39`, `40`, `41`, `42`, `43`, `44`, `45`, `46`, `47`, `53`, `57`, `63`

### IRVING STREET — 30 address labels; 1 road segments
`2`, `3`, `7`, `8`, `10`, `19`, `20`, `22`, `23`, `24`, `25`, `26`, `28`, `30`, `31`, `32`, `32 REAR`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `41`, `42`, `43`, `44`, `45`, `46`

### ISLAND AVENUE — 4 address labels; 1 road segments
`1`, `3`, `7`, `8`

### JACKSON STREET — 25 address labels; 9 road segments
`11`, `13`, `15`, `17`, `19`, `21`, `23`, `25`, `26`, `28`, `29`, `30`, `31`, `32`, `84`, `86`, `87`, `92`, `93`, `95`, `97`, `99`, `100`, `101`, `102 108`

### JACKSON TERRACE — 2 address labels; 1 road segments
`2`, `13`

### JANUS LANE — 12 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`

### JAPONICA AVENUE — 3 address labels; 2 road segments
`1`, `2`, `4`

### JAPONICA STREET — 22 address labels; 2 road segments
`9`, `10`, `11`, `13`, `14`, `15`, `17`, `18`, `19`, `21`, `23`, `24`, `25`, `27`, `28`, `29`, `30`, `32`, `33`, `34`, `36`, `38`

### JEFFERSON AVENUE — 141 address labels; 25 road segments
`1`, `4`, `5`, `10`, `30`, `38`, `42`, `43`, `44`, `45`, `48`, `50`, `52`, `53`, `56`, `58`, `59`, `60`, `61`, `62`, `63`, `63 1/2`, `65`, `77`, `108`, `110`, `114`, `185`, `192`, `193`, `194`, `195`, `196`, `197`, `198`, `199`, `200`, `200 REAR`, `202`, `203`, `204`, `205`, `206`, `207`, `208`, `209`, `210`, `211`, `212`, `213`
`214`, `225`, `229`, `230`, `231`, `232`, `235`, `236`, `237`, `239`, `241 243`, `247`, `250`, `251`, `252`, `255`, `256`, `258`, `259`, `260`, `261`, `263`, `264`, `267`, `268`, `271`, `272`, `274`, `275`, `278`, `279`, `280`, `284`, `288 290`, `291`, `292`, `293`, `293 A`, `295`, `296`, `298`, `300`, `314`, `315`, `316`, `317`, `318`, `319`, `320`, `321`
`322`, `323`, `324`, `325`, `326`, `327`, `328`, `329`, `330`, `331`, `333`, `334`, `335`, `336`, `337`, `338`, `347`, `350`, `351`, `352`, `354`, `355`, `356`, `357`, `393`, `395`, `396`, `397`, `398`, `399`, `399 1/2`, `400`, `401`, `402`, `404`, `404 1/2`, `406`, `408`, `410`, `412`, `414`

### JOHN H CANN WAY — no address points in this source

### JUNIPER AVENUE — 13 address labels; 3 road segments
`13`, `14`, `15`, `16`, `19`, `20`, `22`, `23`, `31`, `31 REAR`, `35`, `36`, `37`

### KELLEY ROAD — 4 address labels; 1 road segments
`1`, `4`, `15`, `19`

### KERNWOOD STREET — 4 address labels; 2 road segments
`1 9`, `2`, `12`, `24`

### KIMBALL COURT — 3 address labels; 1 road segments
`1`, `2`, `3`

### KIMBALL ROAD — 3 address labels; 1 road segments
`2`, `5`, `7`

### KING STREET — 3 address labels; 1 road segments
`3`, `4`, `5`

### KOSCIUSKO STREET — 13 address labels; 1 road segments
`6`, `8`, `9`, `11`, `12`, `13`, `14`, `16`, `18`, `19`, `20`, `21 23`, `22`

### LAFAYETTE PLACE — 20 address labels; 5 road segments
`1`, `9`, `10`, `15`, `16`, `17`, `18`, `21`, `24`, `25`, `28`, `29`, `32 34`, `33`, `36`, `37`, `39`, `46`, `48`, `54`

### LAFAYETTE STREET — 185 address labels; 41 road segments
`0`, `41`, `48`, `51`, `71`, `73`, `76`, `82 84`, `86`, `89`, `90`, `91`, `92 96`, `98`, `101 109`, `104 106`, `108 122`, `111 125`, `124`, `129`, `135`, `146`, `150`, `152`, `154`, `155`, `156`, `158`, `159`, `160`, `163`, `164`, `165 167`, `172`, `173`, `175`, `176`, `182`, `184`, `185`, `186`, `187`, `189`, `190`, `191`, `192`, `193`, `194`, `195`, `196`
`197`, `198`, `199`, `200`, `204`, `208`, `210`, `211`, `214`, `215`, `216`, `217`, `219`, `220`, `221`, `224`, `225`, `229`, `230`, `231`, `232`, `233`, `235`, `236`, `238`, `241`, `242`, `244`, `245`, `248`, `249`, `253`, `254`, `255`, `256`, `257`, `258`, `259`, `260`, `262`, `263`, `265 267`, `266`, `268`, `270`, `271`, `274`, `275`, `277`, `278`
`281`, `284`, `285`, `287 291`, `292 296`, `293`, `300`, `301`, `302`, `303`, `310`, `312`, `312 1/2`, `315`, `316`, `317`, `319`, `320`, `321`, `323`, `326`, `327`, `328`, `330`, `331`, `332`, `336`, `339`, `343`, `345`, `349`, `352`, `353`, `357`, `357 1/2`, `359`, `361`, `363`, `375`, `379`, `381`, `385`, `387`, `389`, `391`, `395`, `399`, `403`, `409`, `410`
`411`, `412`, `413`, `414`, `414 REAR`, `415`, `416`, `417`, `418`, `419`, `420`, `421`, `422`, `430`, `434`, `435`, `436`, `437`, `439`, `441`, `448`, `450`, `452`, `462`, `463`, `464`, `465`, `466`, `467`, `467 REAR`, `470`, `474`, `476`, `478`, `485`

### LANGDON STREET — 10 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `8`, `10`, `10 1/2`, `12 14`

### LARCH AVENUE — 6 address labels; 1 road segments
`2`, `3`, `4`, `5`, `7`, `9`

### LARCHMONT ROAD — 27 address labels; 3 road segments
`3`, `4`, `5`, `6`, `7`, `8`, `8 1/2`, `9`, `10`, `11`, `12`, `15`, `17`, `18`, `19`, `19 A`, `20`, `21`, `22`, `24`, `42`, `44`, `45`, `47`, `49`, `51`, `53`

### LARKIN LANE — 13 address labels; 1 road segments
`2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14`, `15`

### LATHROP STREET — 12 address labels; 2 road segments
`4`, `6`, `8`, `9`, `10`, `11`, `14`, `16`, `18`, `20`, `22`, `24`

### LAUREL STREET — 16 address labels; 3 road segments
`1`, `3`, `5`, `9`, `11`, `12`, `13`, `14`, `15`, `17`, `18`, `19`, `19 1/2`, `21`, `23`, `27`

### LAURENT ROAD — 15 address labels; 3 road segments
`1`, `2`, `3`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14`, `15`, `16`, `17`

### LAURIER ROAD — 2 address labels; 1 road segments
`5`, `7`

### LAWRENCE STREET — 40 address labels; 5 road segments
`4`, `6`, `7`, `8`, `9`, `10`, `11`, `11 REAR`, `13`, `13 REAR`, `31`, `32`, `33`, `35`, `36`, `38`, `40`, `45`, `46`, `49`, `52`, `53`, `54`, `55`, `57 REAR`, `59`, `61`, `62`, `63`, `69`, `70`, `72`, `73`, `74`, `75`, `75 1/2`, `77`, `79`, `95`, `99`

### LEACH STREET — 52 address labels; 4 road segments
`5 11`, `10`, `14 16`, `15`, `17`, `18`, `21`, `25`, `29`, `30`, `33`, `34`, `37`, `38 40`, `39`, `41`, `42 44`, `43`, `45`, `46`, `47 49`, `50`, `51 53`, `58`, `59`, `62`, `63 65`, `66`, `71`, `72`, `76`, `77 79`, `80`, `81`, `87`, `89`, `94`, `97`, `98`, `99`, `101`, `102`, `105`, `106`, `107`, `110`, `111`, `116`, `117`, `118`
`120`, `121`

### LEAVITT COURT — 2 address labels; 1 road segments
`5`, `7`

### LEAVITT STREET — 22 address labels; 7 road segments
`2`, `11`, `14`, `15`, `16`, `18`, `19`, `20`, `22 24`, `26`, `27`, `28`, `30`, `35`, `47`, `62`, `68`, `70`, `72`, `78`, `78 REAR`, `85`

### LEE FORT TERRACE — 2 address labels; 1 road segments
`1`, `2`

### LEE STREET — 23 address labels; 1 road segments
`2`, `3`, `5`, `7`, `8`, `9`, `10`, `12`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`

### LEGGS HILL ROAD — 10 address labels; 2 road segments
`40`, `48`, `50`, `52`, `54`, `56`, `58R`, `60R`, `70`, `[no number] REAR LEGGS HILL ROAD`

### LEMON STREET — 23 address labels; 4 road segments
`3`, `5`, `6`, `7`, `8`, `9`, `9 1/2`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `27`

### LEMON STREET COURT — 5 address labels; 1 road segments
`1`, `2`, `3`, `4`, `6`

### LEVAL ROAD — 4 address labels; 1 road segments
`1`, `3`, `10`, `12`

### LIBERTY HILL AVENUE — 20 address labels; 6 road segments
`2`, `4`, `5`, `7`, `9`, `11`, `19`, `20`, `24`, `25`, `27`, `33`, `35`, `37`, `41`, `45`, `47`, `49`, `51`, `55`

### LIBERTY STREET — 2 address labels; 1 road segments
`7`, `24`

### LIGHTNING LANE — 10 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `10`, `12`

### LILLIAN ROAD — 5 address labels; 1 road segments
`1`, `2`, `3`, `4`, `6`

### LILY — no address points in this source

### LILY STREET — 1 address labels; 0 road segments
`4`

### LINCOLN ROAD — 19 address labels; 4 road segments
`00`, `1`, `2`, `3`, `4`, `6`, `9`, `11`, `11A`, `12`, `13`, `14`, `16`, `17`, `18`, `19`, `20`, `21`, `[no number] LINCOLN ROAD`

### LINDEN AVENUE — 26 address labels; 4 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `13 REAR`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `25`, `[no number] REAR LINDEN AVENUE`

### LINDEN STREET — 68 address labels; 8 road segments
`1`, `2`, `2A`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `25`, `26`, `27`, `28`, `29`, `32`, `34`, `36`, `37 39`, `40`, `41`, `43`, `44`, `45`, `47`, `48`, `51`, `52`, `54`, `55`, `60`, `64 66`, `68 70`, `69`, `72 74`, `73 75`, `76 78`
`77 79`, `80`, `81`, `82`, `83`, `84 86`, `88`, `89`, `90`, `92`, `93`, `96`, `98`, `101`, `104`, `106`, `108`, `112`

### LIONS LANE — 34 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `22`, `24`, `26`, `28`, `30`, `32`, `34`, `36`, `38`, `40`, `42`, `44`, `46`, `48`

### LITTLE MISERY ISLAND — 1 address labels; 0 road segments
`[no number] LITTLE MISERY ISLAND`

### LOCUST STREET — 9 address labels; 3 road segments
`2`, `3`, `4`, `5`, `7`, `8`, `9`, `11`, `13`

### LOGAN STREET — 3 address labels; 1 road segments
`2`, `3`, `5`

### LONGFELLOW LANE — 10 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `11`

### LOONEY AVENUE — 12 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`

### LORING AVENUE — 153 address labels; 35 road segments
`2 4`, `8`, `10`, `12`, `16`, `20`, `22`, `24`, `26`, `28`, `30`, `34`, `36`, `57`, `64`, `66`, `67`, `67 1/2`, `68`, `69`, `70`, `70 1/2`, `71`, `72`, `75`, `79`, `81`, `83`, `87`, `91`, `92`, `95`, `96`, `100`, `101`, `103 105`, `106`, `107`, `111`, `112`, `113`, `114`, `117 119`, `121`, `123`, `133`, `135`, `137`, `139`, `141`
`145`, `148`, `150`, `152`, `156`, `160`, `169`, `171`, `173`, `175`, `176`, `179`, `180`, `183`, `184`, `185`, `189`, `190`, `193`, `196`, `197`, `198`, `202`, `206`, `207`, `210`, `211`, `212`, `214`, `215`, `216`, `217`, `220`, `221`, `223`, `225`, `229`, `238`, `242`, `249`, `251`, `253`, `256`, `257`, `258`, `262 C`, `265`, `402`, `408`, `410`
`412`, `414`, `426`, `430`, `440`, `445`, `446`, `450`, `452`, `455`, `456`, `457`, `460`, `461`, `462`, `463`, `464`, `465`, `466`, `469`, `471`, `479`, `481`, `483`, `484`, `486`, `488`, `490`, `492`, `494`, `496`, `497`, `498`, `499`, `500`, `502`, `504`, `505`, `506`, `507`, `509`, `516`, `518`, `528`, `530`, `540`, `542`, `560`, `564`, `600`
`602`, `1000`, `[no number] REAR LORING AVENUE`

### LORING HILLS AVENUE — 2 address labels; 4 road segments
`6`, `7`

### LOVETT STREET — 10 address labels; 2 road segments
`4`, `6`, `7`, `8`, `10`, `11`, `15`, `17`, `42`, `50`

### LOWELL STREET — 5 address labels; 1 road segments
`1`, `2`, `4`, `4 1/2`, `6`

### LUSSIER STREET — 4 address labels; 1 road segments
`1 - 3`, `5 7`, `9 11`, `13`

### LYME STREET — 12 address labels; 1 road segments
`1`, `4`, `5`, `6`, `7`, `7 1/2`, `8`, `9`, `10`, `11`, `13`, `14`

### LYNCH STREET — 2 address labels; 2 road segments
`14`, `16`

### LYNDE STREET — 15 address labels; 3 road segments
`2`, `4`, `7`, `10 12`, `14`, `15`, `16`, `18`, `20`, `21`, `24`, `25`, `26`, `28`, `32`

### LYNN STREET — 9 address labels; 3 road segments
`1`, `3`, `7`, `8`, `9`, `10`, `11`, `12`, `13`

### MADELINE AVENUE — 16 address labels; 2 road segments
`2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `17`, `19`

### MAIN STREET — no address points in this source

### MAJESTIC WAY — 10 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `11`

### MALL STREET — 17 address labels; 1 road segments
`1`, `5`, `6`, `7`, `8`, `9`, `10`, `10 1/2`, `12`, `13`, `14`, `15`, `17`, `18`, `19`, `21`, `23`

### MALM AVENUE — 3 address labels; 1 road segments
`2`, `4`, `5`

### MALONE DRIVE — 4 address labels; 1 road segments
`1`, `2`, `3`, `4`

### MANNING STREET — 10 address labels; 1 road segments
`5`, `6`, `9`, `10`, `13`, `14`, `18`, `19`, `20`, `21`

### MANSELL PARKWAY — 3 address labels; 2 road segments
`1`, `3`, `7`

### MAPLE AVENUE — 15 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `15`, `20`

### MAPLE STREET — 15 address labels; 1 road segments
`1`, `2`, `5`, `6`, `7`, `8`, `14`, `15`, `16`, `19`, `21`, `22`, `23`, `24`, `26`

### MARCH STREET — 27 address labels; 3 road segments
`5`, `6`, `7`, `9`, `11`, `13`, `13 1/2`, `16`, `18`, `19`, `20`, `20 1/2`, `24`, `25`, `27`, `30`, `31`, `32`, `33`, `35`, `36`, `37`, `38`, `40`, `41`, `42`, `43`

### MARCH STREET COURT — 8 address labels; 1 road segments
`5`, `7`, `7 REAR`, `9`, `11`, `15`, `17`, `[no number] REAR MARCH STREET COURT`

### MARCH STREET REAR — 1 address labels; 0 road segments
`9`

### MARGIN STREET — 22 address labels; 11 road segments
`2 4`, `34`, `54`, `56`, `76`, `78 88`, `87`, `89`, `90`, `95`, `96`, `97`, `98`, `99`, `102`, `106`, `108`, `112`, `114`, `120 122-124`, `128`, `132`

### MARINERS WAY — 6 address labels; 0 road segments
`1`, `3`, `5`, `6`, `7`, `8`

### MARION ROAD — 21 address labels; 10 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14`, `15`, `16`, `18`, `20`, `21`, `23`, `25`, `27`

### MARLBOROUGH ROAD — 92 address labels; 13 road segments
`11`, `13`, `17`, `18`, `20`, `21`, `24`, `25`, `26`, `27`, `28`, `31`, `32`, `35`, `36`, `37`, `40`, `41 55`, `44`, `46`, `57`, `60`, `62`, `64`, `66`, `70`, `71`, `73`, `75`, `79`, `80`, `81`, `85`, `88`, `90`, `91`, `92`, `96`, `99`, `101`, `102`, `103`, `108`, `117`, `119`, `120`, `121`, `123`, `124`, `125`
`127`, `128`, `134`, `137`, `138`, `139`, `141`, `144`, `145`, `146`, `148`, `148R`, `150`, `151`, `152`, `155`, `156`, `158`, `159`, `160`, `161`, `162`, `163`, `164`, `167`, `168`, `169`, `171`, `172`, `173`, `175`, `176`, `181`, `181 REAR`, `182`, `184`, `185`, `186`, `190`, `192`, `194`, `[no number] MARLBOROUGH ROAD`

### MARTIN LANE — 5 address labels; 0 road segments
`1`, `2`, `4`, `6`, `8`

### MASON STREET — 67 address labels; 11 road segments
`2`, `2 1/2 REAR`, `3`, `4`, `9`, `10`, `10 1/2`, `11`, `11 1/2`, `12 14`, `13`, `15`, `16`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `27`, `28`, `29`, `30`, `32`, `33`, `35`, `36 38`, `37`, `39`, `39 A`, `41`, `42`, `43`, `44`, `48 50`, `52`, `53 59`, `54`, `56`, `58`, `60`, `61`, `62`, `65`, `73`, `75`, `77`, `85`
`87`, `89`, `90`, `91`, `93`, `95`, `97`, `101`, `101 1/2`, `105`, `105 REAR`, `107`, `109`, `111`, `115`, `117`, `119`

### MASSEY WAY — 2 address labels; 0 road segments
`1`, `2`

### MAY STREET — 13 address labels; 2 road segments
`7`, `8`, `9`, `10`, `11`, `12`, `13`, `14 16`, `15`, `17`, `18`, `23`, `23 REAR`

### MAYFLOWER LANE — 8 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`

### MCKINLEY ROAD — 3 address labels; 1 road segments
`1`, `3`, `[no number] MCKINLEY ROAD`

### MEAD COURT — 3 address labels; 1 road segments
`7`, `8`, `9`

### MEADOW STREET — 16 address labels; 1 road segments
`2`, `3`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `13 1/2`, `14`, `14 1/2`, `15`, `17`

### MEMORIAL DRIVE — 42 address labels; 8 road segments
`8`, `10`, `16`, `18`, `21`, `22`, `24`, `26`, `30`, `38`, `40`, `42`, `44`, `45`, `46`, `47`, `48`, `49`, `50`, `51`, `54`, `55`, `56`, `57`, `58`, `59`, `60`, `61`, `63`, `64`, `67`, `67 REAR`, `70`, `73`, `75`, `76`, `77`, `78`, `80`, `85`, `90`, `100`

### MERRILL AVENUE — no address points in this source

### MESSERVY COURT — no address points in this source

### MESSERVY STREET — 15 address labels; 3 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `12`, `13`, `14`, `15`, `17`

### MICHAEL ROAD — 3 address labels; 0 road segments
`3`, `9`, `[no number] MICHAEL ROAD`

### MILK STREET — 4 address labels; 1 road segments
`1`, `3`, `6`, `8`

### MILL STREET — no address points in this source

### MOFFATT ROAD — 54 address labels; 3 road segments
`1`, `4`, `5`, `9`, `17`, `23`, `24`, `26`, `27`, `28`, `30`, `32`, `33`, `34`, `37`, `38 40`, `39`, `42`, `46`, `47`, `49`, `52`, `55`, `58`, `59`, `60`, `61`, `62`, `63`, `64`, `65`, `66`, `68`, `69`, `70`, `71`, `72`, `73`, `74`, `76`, `78`, `79`, `80`, `81`, `82`, `83`, `84`, `85`, `86`, `87`
`88`, `89`, `90`, `92`

### MONROE ROAD — 10 address labels; 3 road segments
`4`, `9`, `12`, `14`, `16`, `22`, `24`, `26`, `28`, `30`

### MONROE STREET — 4 address labels; 1 road segments
`5`, `6`, `7`, `10`

### MOONEY AVENUE — 7 address labels; 1 road segments
`1`, `5`, `7`, `8`, `9`, `11`, `13`

### MOONEY ROAD — 16 address labels; 3 road segments
`6`, `8`, `10`, `11`, `12`, `14`, `15`, `17`, `19`, `21`, `23`, `25`, `27`, `28`, `29`, `31`

### MOULTON AVENUE — 9 address labels; 1 road segments
`3`, `4`, `6`, `7`, `8`, `10`, `11`, `12`, `14`

### MOUNT VERNON STREET — 15 address labels; 1 road segments
`1`, `2 2 1/2`, `3`, `4`, `5`, `7`, `8`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`

### NAPLES ROAD — 17 address labels; 1 road segments
`1 3`, `2`, `4`, `5`, `6`, `8`, `9`, `10`, `11`, `13`, `14`, `15`, `17 19`, `18`, `20`, `21`, `23`

### NAUMKEAG STREET — 1 address labels; 1 road segments
`36`

### NEW DERBY STREET — 3 address labels; 7 road segments
`14`, `24`, `26`

### NEW LIBERTY STREET — 2 address labels; 1 road segments
`1`, `2`

### NICHOLS STREET — 19 address labels; 3 road segments
`2`, `5`, `6`, `12`, `13`, `14`, `16`, `18`, `19`, `20`, `21`, `22`, `24`, `25`, `28`, `35`, `36`, `40`, `41`

### NIGHTINGALE LANE — 12 address labels; 0 road segments
`1`, `3`, `5`, `7`, `8`, `9`, `10`, `11`, `13`, `15`, `17`, `19`

### NIMITZ WAY — 6 address labels; 2 road segments
`1`, `2`, `3`, `4`, `5`, `6`

### NORMAN STREET — 8 address labels; 7 road segments
`4`, `6`, `8`, `10`, `24`, `25`, `28`, `38`

### NORTH PINE STREET — 11 address labels; 1 road segments
`0`, `1 3`, `2`, `4`, `5`, `6`, `7`, `8`, `9`, `11`, `13`

### NORTH STREET — 140 address labels; 44 road segments
`6`, `8`, `9`, `17`, `18`, `19`, `21`, `24`, `25`, `27`, `70`, `71`, `73`, `73 REAR`, `75`, `83`, `86`, `87`, `92`, `93`, `94`, `96`, `98`, `99`, `100`, `101`, `102`, `106`, `107`, `109`, `111`, `112`, `115`, `116`, `117`, `118`, `119`, `120`, `121`, `123`, `125`, `127`, `128`, `129`, `130 1/2`, `131`, `131 1/2`, `132`, `133`, `133 1/2`
`134`, `135`, `136`, `137`, `138`, `139`, `140`, `141`, `141 R`, `142`, `143`, `144`, `144 REAR`, `145`, `146`, `148`, `149`, `150`, `151`, `152`, `155`, `156`, `157`, `158`, `159`, `161`, `162`, `162 1/2`, `163`, `164`, `165`, `166`, `168`, `169`, `170`, `171`, `173`, `176`, `177`, `180`, `181`, `182`, `183`, `184`, `184 1/2`, `185`, `186`, `187`, `188`, `189`
`190`, `191`, `192`, `193`, `193 1/2`, `195`, `196`, `197`, `198`, `199`, `201`, `201 1/2`, `202`, `203`, `203 1/2`, `204`, `205`, `206`, `207`, `208`, `209`, `210`, `211`, `212`, `217`, `219`, `223`, `224 228`, `225`, `226`, `227`, `229`, `230 REAR`, `231`, `233 235`, `237`, `239`, `241`, `243`, `245`

### NORTHEND AVENUE — 21 address labels; 1 road segments
`3`, `5`, `8`, `12`, `16`, `17`, `18`, `20`, `21`, `22`, `23`, `25`, `26`, `28`, `32`, `34`, `35`, `37`, `38`, `39`, `41`

### NORTHEY STREET — 26 address labels; 2 road segments
`4`, `6`, `8 10`, `9`, `11`, `12`, `14`, `15`, `18`, `19`, `20`, `23`, `26`, `27`, `29`, `30`, `32 34`, `33`, `35`, `36`, `38`, `41`, `46`, `48`, `50`, `52`

### NORTON TERRACE — no address points in this source

### NURSE WAY — 18 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`

### NURSERY STREET — 27 address labels; 4 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `19`, `21`, `23`, `27`, `29`, `30`, `31`, `32`, `33`, `36`

### OAK STREET — 14 address labels; 3 road segments
`1`, `3`, `4`, `5`, `6`, `7`, `9`, `10`, `11`, `12`, `13`, `14`, `16`, `18`

### OAK VIEW AVENUE — no address points in this source

### OAKLAND STREET — 30 address labels; 2 road segments
`1`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `11`, `12`, `14`, `15`, `16`, `19`, `21`, `22`, `23`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `32`, `33`, `36`, `37`, `38`, `41`

### OAKVIEW AVENUE — 15 address labels; 0 road segments
`3 5`, `6`, `7`, `8`, `10`, `12`, `13`, `14`, `15`, `17`, `19`, `20`, `22`, `23`, `25`

### OBER STREET — 8 address labels; 2 road segments
`2`, `5`, `6`, `8`, `9`, `10`, `11`, `12`

### OCEAN AVENUE — 66 address labels; 11 road segments
`1`, `2`, `2 R`, `3`, `4`, `5`, `8`, `9`, `10`, `11`, `12`, `13`, `15`, `16`, `18`, `21`, `22`, `24`, `26`, `27`, `29`, `30`, `35`, `36`, `37`, `38`, `38 REAR`, `39`, `40`, `42`, `47`, `49`, `50`, `51`, `52`, `55`, `56`, `57`, `58`, `59`, `60`, `63`, `64`, `66`, `67`, `69`, `70`, `71`, `73`, `76`
`79`, `80`, `81`, `82`, `83`, `85`, `88`, `89`, `90`, `92`, `93`, `94`, `95`, `97`, `101`, `125`

### OCEAN AVENUE WEST — 29 address labels; 0 road segments
`134`, `135`, `136`, `137`, `139`, `160`, `162`, `163`, `165`, `166`, `167`, `168`, `169`, `171`, `172`, `173`, `174`, `176`, `177`, `178`, `179`, `180`, `181`, `182`, `183`, `184`, `188`, `190`, `192`

### OCEAN TERRACE — 6 address labels; 1 road segments
`1 3`, `5`, `9`, `15`, `18`, `21`

### OLD ROAD — 6 address labels; 3 road segments
`6`, `8`, `17`, `19`, `24`, `[no number] OLD ROAD`

### OLDE VILLAGE DRIVE — 13 address labels; 0 road segments
`1`, `3`, `5`, `7`, `9`, `11`, `13`, `15`, `17`, `19`, `21`, `23`, `25`

### OLIVER STREET — 17 address labels; 1 road segments
`2`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `15`, `16`, `17`, `18`, `19`, `20`, `22`, `23`

### ORANGE STREET — 4 address labels; 2 road segments
`1`, `3`, `5`, `7`

### ORCHARD STREET — 32 address labels; 4 road segments
`1`, `2 4`, `5`, `6`, `7`, `10`, `11`, `16`, `17`, `19`, `22`, `23`, `27`, `29`, `49`, `50`, `52`, `56`, `60`, `69`, `71`, `72`, `75`, `77`, `78 80`, `81`, `86`, `88`, `91`, `92`, `94`, `96`

### ORCHARD TERRACE — 8 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `10`

### ORD STREET — 39 address labels; 8 road segments
`5`, `6`, `7`, `8`, `10`, `12`, `15`, `16`, `18 20`, `19`, `22`, `23`, `24`, `25`, `26`, `27`, `31`, `32`, `34`, `35`, `36`, `37`, `39`, `41`, `55`, `57`, `59`, `61`, `63`, `65`, `67`, `74`, `76`, `78`, `82`, `84`, `86`, `88`, `91`

### ORD STREET COURT — 4 address labels; 1 road segments
`3`, `4`, `5`, `7`

### ORIENT WAY — 22 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `10`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`

### ORLEANS AVENUE — 12 address labels; 1 road segments
`2`, `4`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `19`

### ORNE SQUARE — 17 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14`, `15`, `16`, `17`, `19`

### ORNE STREET — 29 address labels; 9 road segments
`2`, `6`, `8`, `10`, `16`, `18`, `20`, `22`, `26`, `30`, `32 34`, `36`, `40`, `42`, `44`, `46 48`, `52`, `57`, `60`, `66`, `68`, `70`, `72`, `90`, `91 91B`, `91 95`, `91B`, `92`, `93`

### OSBORNE HILL DRIVE — 46 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `21`, `23`, `25`, `27`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `40`, `41`, `42`, `43`, `44`, `45`, `46`, `47`, `48`, `49`, `50`, `51`, `53`, `54`

### OSBORNE STREET — 22 address labels; 5 road segments
`5`, `7`, `8`, `9`, `10`, `12`, `14`, `16`, `18`, `19 21`, `20`, `22`, `23`, `24`, `29`, `33 37`, `38`, `39`, `40`, `41`, `42`, `43`

### OSGOOD STREET — 31 address labels; 2 road segments
`7`, `8`, `12`, `12 1/2`, `13`, `14`, `15`, `17`, `18`, `19`, `19 REAR`, `22`, `25`, `26`, `28`, `31`, `32`, `33`, `35`, `36`, `39`, `40`, `41 43`, `47`, `49`, `50`, `51`, `52`, `53`, `54`, `57`

### OUTLOOK AVENUE — 9 address labels; 1 road segments
`1`, `25`, `27`, `28`, `30`, `31`, `33`, `34`, `35`

### OUTLOOK HILL — 10 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`

### OUTLOOK HILL ROAD — no address points in this source

### PACIFIC STREET — 4 address labels; 1 road segments
`1`, `3`, `7`, `11`

### PALFREY COURT — 4 address labels; 1 road segments
`6`, `10`, `12`, `14`

### PALMER STREET — 24 address labels; 8 road segments
`5`, `7`, `12`, `13`, `15 1/2`, `17`, `20`, `32`, `35`, `36`, `38`, `41`, `50`, `51`, `58`, `63`, `64`, `65`, `67`, `71`, `72`, `75`, `76`, `78`

### PARADISE AVENUE — 1 address labels; 1 road segments
`11`

### PARADISE ROAD — 6 address labels; 1 road segments
`1`, `2`, `3 25`, `4`, `6`, `10`

### PARALLEL STREET — 20 address labels; 3 road segments
`0`, `1`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `15`, `17`, `21`, `22`, `24`, `26`, `28 REAR`, `[no number] REAR PARALLEL STREET`

### PARALLEL STREET WEST — 1 address labels; 0 road segments
`2`

### PARK STREET — 18 address labels; 2 road segments
`2`, `3`, `6`, `9`, `10`, `13`, `14 16`, `19`, `20`, `23`, `24`, `29`, `30`, `32`, `33`, `34`, `35`, `42`

### PARKER COURT — 4 address labels; 1 road segments
`1`, `2`, `3`, `4`

### PARLEE STREET — 23 address labels; 4 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `15`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `25`, `26`

### PATRIOT LANE — 12 address labels; 0 road segments
`1`, `3`, `5`, `7`, `9`, `11`, `13`, `15`, `17`, `19`, `21`, `23`

### PATTON ROAD — 17 address labels; 2 road segments
`4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`

### PAUL AVENUE — 8 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`

### PEABODY STREET — 14 address labels; 2 road segments
`8`, `9`, `12`, `15`, `18`, `20`, `24`, `25`, `34`, `38`, `46`, `52`, `56`, `60`

### PEARL STREET — 16 address labels; 2 road segments
`3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `11 REAR`, `12`, `13`, `14`, `15`, `16`, `18`

### PERKINS STREET — 19 address labels; 2 road segments
`18`, `20`, `25`, `26`, `28`, `29`, `30`, `31`, `32`, `34`, `35`, `36`, `38`, `45`, `54`, `55`, `58`, `60`, `62`

### PERSHING ROAD — 8 address labels; 1 road segments
`1`, `3`, `4`, `5`, `6`, `7`, `8`, `9`

### PETER ROAD — 8 address labels; 2 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `8`, `10`

### PHELPS STREET — 21 address labels; 2 road segments
`2`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11 13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `23 REAR`, `26`

### PHILLIPS STREET — 23 address labels; 1 road segments
`4`, `5`, `7`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `18`, `24`, `26`, `28`, `30`, `32`, `34`, `36`, `38`, `40`, `44`, `46`, `48`

### PICKERING STREET — 2 address labels; 2 road segments
`1`, `4`

### PICKERING WAY — 1 address labels; 1 road segments
`9`

### PICKMAN ROAD — 30 address labels; 8 road segments
`4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `13`, `14`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `25`, `26`, `27`, `28`, `29`, `31`, `32`, `33`, `50`, `52`, `56`, `[no number] PICKMAN ROAD`

### PICKMAN STREET — 21 address labels; 3 road segments
`2`, `4`, `5`, `11`, `12`, `13`, `14`, `16`, `17`, `18`, `18 1/2`, `19`, `20`, `21`, `21 A`, `22`, `23`, `24`, `25`, `26`, `27`

### PIEDMONT STREET — 9 address labels; 1 road segments
`5`, `7 9`, `8`, `10`, `14`, `18`, `19`, `20`, `22`

### PIERCE AVENUE — 5 address labels; 1 road segments
`2`, `4`, `6`, `8`, `10`

### PIERCE ROAD — 6 address labels; 1 road segments
`0 REAR`, `1`, `27`, `29 29A`, `31`, `[no number] PIERCE ROAD`

### PIERPONT STREET — 10 address labels; 2 road segments
`62`, `64`, `66`, `68`, `69`, `71`, `72`, `73`, `74`, `76`

### PINGREE STREET — 8 address labels; 2 road segments
`14`, `16`, `18`, `20`, `22`, `32`, `40`, `44`

### PIONEER — no address points in this source

### PIONEER CIRCLE — 8 address labels; 1 road segments
`2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`

### PIONEER TERRACE — 1 address labels; 0 road segments
`[no number] PIONEER TERRACE`

### PLANTERS STREET — 18 address labels; 2 road segments
`2`, `4`, `6`, `7`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `18`, `20`, `21`, `23`, `25`, `27`, `29`

### PLEASANT STREET — 27 address labels; 6 road segments
`1`, `3`, `4`, `5`, `7 1/2`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `22`, `23`, `26 28`, `29`, `30`, `31`, `33`, `34`, `35`

### PLEASANT STREET AVENUE — 2 address labels; 1 road segments
`2`, `4`

### PLYMOUTH STREET — 10 address labels; 1 road segments
`1`, `3`, `4`, `6`, `7`, `8`, `10`, `12`, `13`, `17`

### POND STREET — 5 address labels; 1 road segments
`5`, `6`, `7`, `11`, `15`

### POPE STREET — 12 address labels; 2 road segments
`3`, `5`, `6`, `7`, `9`, `11`, `12`, `13`, `15`, `17`, `18`, `19`

### PORCELLO LANE — 1 address labels; 0 road segments
`1`

### PORTER STREET — 7 address labels; 2 road segments
`4`, `10`, `12`, `14`, `15`, `16`, `18`

### PORTER STREET COURT — 2 address labels; 1 road segments
`5`, `8`

### POWDER HOUSE LANE — 2 address labels; 1 road segments
`1`, `[no number] REAR POWDER HOUSE LANE`

### PRATT STREET — 5 address labels; 2 road segments
`4`, `10`, `12`, `14`, `16 18`

### PRESCOTT STREET — 18 address labels; 3 road segments
`4`, `5`, `7`, `8 10`, `11`, `12`, `13`, `15`, `18`, `20`, `21`, `22`, `23`, `24`, `24 REAR`, `26`, `28`, `30`

### PRESTON ROAD — 11 address labels; 2 road segments
`1`, `3`, `5`, `6`, `9`, `11`, `12`, `12 1/2`, `13`, `14`, `17`

### PRINCE STREET — 19 address labels; 4 road segments
`1 7`, `6`, `8`, `10`, `12`, `22`, `32`, `34`, `38`, `39`, `40`, `42`, `43`, `44`, `45`, `46`, `48`, `49`, `51`

### PRINCE STREET PLACE — 2 address labels; 1 road segments
`1 7`, `2`

### PROCTOR STREET — 50 address labels; 6 road segments
`6`, `8`, `15`, `16`, `21`, `22`, `23`, `24`, `25`, `30`, `32`, `33`, `34`, `35`, `36`, `37`, `41`, `43`, `50`, `58`, `60`, `63`, `66`, `67`, `68`, `69`, `69 1/2`, `70`, `71`, `72`, `72 A`, `73`, `74`, `75`, `76`, `77`, `78`, `79`, `80`, `81`, `82`, `83`, `84`, `85`, `87`, `89`, `91`, `95 97`, `99`, `104`

### PROSPECT AVENUE — 2 address labels; 1 road segments
`1`, `2`

### PURCHASE STREET — 6 address labels; 4 road segments
`1`, `3`, `4`, `5`, `8`, `10`

### PURITAN ROAD — 19 address labels; 4 road segments
`3`, `5`, `10`, `12`, `13`, `14`, `16`, `18`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `28`, `30`, `32`, `34`

### PUTNAM STREET — 12 address labels; 2 road segments
`13`, `15`, `18`, `19`, `23`, `24`, `29`, `30`, `32`, `33`, `35`, `38`

### PYBURN AVENUE — 11 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `11`, `13`

### QUADRANT ROAD — 8 address labels; 1 road segments
`3`, `4`, `5`, `6`, `7`, `8`, `10`, `12`

### QUEENSBERRY DRIVE — 14 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14`, `16`

### RAINBOW TERRACE — 2 address labels; 1 road segments
`1`, `34`

### RAM ISLAND — 1 address labels; 0 road segments
`[no number] RAM ISLAND`

### RAMP-RT 107 TO RT 114 EB — no address points in this source

### RAMP-RT 107 TO RT 114 WB — no address points in this source

### RAMP-RT 114 EB TO RT 107 — no address points in this source

### RAND ROAD — 9 address labels; 1 road segments
`1`, `3`, `5`, `6`, `7`, `8`, `9`, `10`, `12`

### RANDALL STREET — 7 address labels; 1 road segments
`1`, `3`, `4`, `5`, `6`, `7`, `8`

### RAVENNA AVENUE — 33 address labels; 4 road segments
`1`, `2 4`, `3`, `5`, `6`, `8`, `10`, `13`, `14`, `16`, `17`, `19`, `21`, `22`, `23`, `24`, `27`, `28`, `29`, `30`, `31`, `33`, `35`, `39`, `40`, `42`, `43`, `45`, `46`, `47`, `48`, `50`, `[no number] REAR RAVENNA AVENUE`

### RAWLINS STREET — 12 address labels; 2 road segments
`3`, `4`, `6`, `7`, `8`, `10`, `11`, `12`, `13`, `18`, `20`, `25`

### RAYMOND — no address points in this source

### RAYMOND AVENUE — 16 address labels; 1 road segments
`1`, `2`, `3`, `17`, `18`, `19`, `20`, `23`, `25`, `26`, `29`, `30`, `34`, `36`, `40`, `44`

### RAYMOND ROAD — 45 address labels; 3 road segments
`1`, `2`, `3`, `5`, `6`, `6 1/2`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `14 A`, `15`, `16`, `18`, `19`, `20`, `21`, `22`, `24`, `25`, `26`, `27`, `28`, `30`, `31`, `32`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `41`, `46`, `48`, `50`, `51`, `53`, `54`, `55`

### RAYMOND TERRACE — 1 address labels; 0 road segments
`2`

### READ STREET — 13 address labels; 1 road segments
`5`, `7`, `10`, `11`, `12`, `13`, `15`, `16`, `17`, `21`, `22`, `26`, `28`

### REAR FAYS AVENUE — 1 address labels; 0 road segments
`201`

### REAR OAKVIEW AVENUE — 1 address labels; 0 road segments
`3`

### RED JACKET LANE — 12 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`

### RELIANCE ROW — no address points in this source

### RESTAURANT ROW — 2 address labels; 2 road segments
`3`, `[no number] RESTAURANT ROW`

### RICE STREET — 17 address labels; 1 road segments
`1`, `3`, `4`, `5`, `6`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `16`, `16 REAR`, `18`, `19`, `20`

### RICHARD ROAD — no address points in this source

### RICHARDS ROAD — 1 address labels; 0 road segments
`1`

### RIDGEWAY STREET — 4 address labels; 2 road segments
`1`, `3`, `7`, `10`

### RIVER STREET — 17 address labels; 1 road segments
`2`, `3`, `4`, `6`, `7`, `10`, `11`, `12`, `13`, `14`, `15`, `15 1/2`, `16`, `17`, `17 1/2`, `18`, `23`

### RIVERBANK ROAD — 14 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `12`, `14`, `16`, `17`

### RIVERVIEW AVENUE — 1 address labels; 1 road segments
`2`

### RIVERVIEW STREET — 24 address labels; 1 road segments
`1`, `4`, `8`, `8 REAR`, `9`, `10`, `10 REAR`, `11`, `12`, `12 REAR`, `14`, `14 REAR`, `16`, `17`, `18`, `19`, `20`, `20 REAR`, `23`, `24 28`, `30`, `30 REAR`, `32`, `34`

### RIVERWAY ROAD — 8 address labels; 3 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `9`

### ROBINSON ROAD — 2 address labels; 2 road segments
`15`, `[no number] ROBINSON ROAD`

### ROCKDALE AVENUE — 15 address labels; 3 road segments
`1`, `2`, `3`, `4`, `5`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`

### ROCKMERE STREET — 2 address labels; 0 road segments
`10`, `19`

### ROOSEVELT ROAD — 8 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `7`, `9`, `15`

### ROPES STREET — 15 address labels; 3 road segments
`1`, `2`, `2 1/2`, `3`, `4`, `5`, `6`, `7`, `8`, `10`, `11`, `12`, `15`, `16`, `18`

### ROSE STREET — no address points in this source

### ROSEDALE AVENUE — 3 address labels; 1 road segments
`1`, `2`, `3`

### ROSLYN STREET — 33 address labels; 4 road segments
`2`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `15`, `16`, `17`, `18`, `19`, `21`, `22`, `24`, `25`, `26`, `28 30`, `31`, `33`, `37`, `39`, `41`, `42`, `43`, `44`, `46`, `47`, `50`

### ROSLYN STREET COURT — 5 address labels; 1 road segments
`1`, `2`, `3`, `4`, `7`

### RUSSELL DRIVE — 10 address labels; 3 road segments
`2`, `3`, `4`, `6`, `8`, `9`, `10`, `11`, `12`, `14`

### SABLE ROAD — 25 address labels; 5 road segments
`18`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `41`, `42`, `44`

### SABLE ROAD WEST — 13 address labels; 0 road segments
`1`, `3`, `4`, `6`, `7`, `8`, `9`, `10`, `11`, `14`, `15`, `17`, `19`

### SAFFORD STREET — 1 address labels; 1 road segments
`5`

### SAINT PAUL STREET — no address points in this source

### SAINT PETER STREET — no address points in this source

### SALEM BYPASS ROADWAY — no address points in this source

### SALEM GREEN — 1 address labels; 1 road segments
`1`

### SALEM STREET — 26 address labels; 6 road segments
`1`, `5`, `9`, `11`, `15`, `17`, `26 28`, `27`, `31`, `32 34`, `35`, `38`, `39`, `40`, `41`, `51`, `56`, `58`, `60`, `61`, `63`, `64`, `65`, `68 70`, `69`, `80`

### SALT WALL LANE — 11 address labels; 1 road segments
`2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`

### SALTONSTALL PARKWAY — 14 address labels; 1 road segments
`1 3`, `2`, `4`, `5`, `6`, `8`, `9`, `10`, `13 15`, `17`, `21`, `24`, `25`, `26`

### SARGENT STREET — no address points in this source

### SAUNDERS STREET — 12 address labels; 2 road segments
`2 - 4`, `5`, `8`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `18`, `24`

### SAVONA STREET — 7 address labels; 1 road segments
`1`, `2`, `3`, `5`, `7`, `9 15`, `[no number] SAVONA STREET`

### SAVOY ROAD — 20 address labels; 1 road segments
`1`, `4`, `5`, `6`, `7`, `9`, `10`, `11`, `12`, `13`, `14`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `24`, `25`

### SCENIC AVENUE — 12 address labels; 4 road segments
`1`, `4`, `7`, `9`, `13`, `14`, `16`, `18`, `20`, `22`, `24`, `26`

### SCENIC PLACE — 3 address labels; 1 road segments
`2`, `4`, `6`

### SCENIC TERRACE — 4 address labels; 1 road segments
`2`, `3`, `4`, `6`

### SCENIC WAY — 2 address labels; 3 road segments
`1`, `3`

### SCHOOL STREET — 42 address labels; 11 road segments
`2`, `5`, `8`, `12`, `14`, `18 20`, `21`, `22`, `25 27`, `28`, `29`, `32`, `33`, `36`, `38`, `40 42`, `43`, `44`, `45 47`, `46`, `48`, `49`, `52`, `56`, `57`, `60`, `65`, `67`, `68`, `69`, `70`, `71`, `73`, `75 77`, `76`, `78`, `79`, `96`, `98`, `100`, `102`, `103`

### SCHOOL STREET COURT — 5 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`

### SCOTIA STREET — 10 address labels; 1 road segments
`4`, `7`, `8`, `9`, `10`, `11`, `12`, `14`, `15`, `16`

### SEEMORE STREET — 4 address labels; 1 road segments
`2`, `3`, `6`, `7`

### SETTLERS WAY — 36 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `32`, `33`, `34`, `35`, `36`

### SEWALL STREET — 2 address labels; 1 road segments
`1`, `8`

### SHILLABER STREET — 12 address labels; 3 road segments
`2`, `4`, `5`, `10`, `11`, `14`, `17`, `18`, `22`, `24`, `26`, `28`

### SHORE AVENUE — 24 address labels; 3 road segments
`1`, `5`, `6`, `7`, `8`, `9`, `11`, `12`, `14`, `16`, `17`, `19`, `21 23`, `22`, `24`, `25`, `26`, `27`, `28`, `30`, `32`, `34`, `36`, `38`

### SILVER STREET — 12 address labels; 2 road segments
`2`, `4`, `6`, `12`, `18`, `20`, `22`, `26`, `27`, `28`, `29`, `30`

### SKERRY STREET — 13 address labels; 2 road segments
`3`, `4`, `5`, `6`, `7`, `8`, `9`, `11`, `12 20`, `13`, `15`, `17`, `19`

### SKERRY STREET COURT — 4 address labels; 1 road segments
`1`, `3`, `4`, `5`

### SMITH AVENUE — 2 address labels; 1 road segments
`1`, `2`

### SMITH STREET — 6 address labels; 1 road segments
`2 4`, `3`, `6`, `7`, `8`, `10`

### SOPHIA ROAD — 6 address labels; 1 road segments
`2`, `3`, `4`, `5`, `6`, `8`

### SOUTH MASON STREET — 7 address labels; 2 road segments
`1`, `3`, `7`, `9`, `10`, `11`, `12`

### SOUTH PINE STREET — 6 address labels; 1 road segments
`4`, `4 REAR`, `5`, `6`, `7 9`, `11`

### SOUTH RIDGE CIRCLE — 7 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `7`, `9`

### SOUTH STREET — 13 address labels; 3 road segments
`2`, `3`, `6`, `8`, `9`, `11`, `12`, `13`, `14`, `16`, `18`, `20`, `24`

### SOUTHWICK STREET — 11 address labels; 2 road segments
`5`, `6`, `8`, `12`, `18`, `20`, `21`, `22`, `23`, `24`, `26`

### SPRING PATH — 1 address labels; 0 road segments
`3`

### SPRING STREET — 6 address labels; 1 road segments
`3`, `7`, `9`, `13`, `18`, `20`

### SPRINGSIDE AVENUE — 4 address labels; 1 road segments
`1`, `2`, `3`, `4`

### SPRUANCE WAY — 4 address labels; 2 road segments
`1`, `2`, `3`, `4`

### ST PAUL STREET — 4 address labels; 0 road segments
`5`, `6`, `7`, `18`

### ST PETER STREET — 5 address labels; 0 road segments
`22 24`, `26 30`, `34`, `45`, `50`

### STAR AVENUE — 3 address labels; 3 road segments
`2`, `6`, `8`

### STATE ROAD — no address points in this source

### STATION ROAD — 37 address labels; 4 road segments
`2`, `2A`, `3`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `13`, `15`, `17`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `27`, `29`, `31 33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `41`, `42`, `43`, `44`, `45`, `46`, `[no number] REAR STATION ROAD`

### STEARNS PLACE — 6 address labels; 1 road segments
`7`, `8`, `9`, `10`, `11 13`, `12`

### STILLWELL DRIVE — 5 address labels; 2 road segments
`1`, `2`, `3`, `4`, `5`

### STODDER PLACE — 4 address labels; 1 road segments
`1`, `3`, `4`, `5`

### STORY ROAD — 6 address labels; 2 road segments
`1`, `6`, `8`, `10`, `12`, `14`

### STORY STREET — 6 address labels; 1 road segments
`8`, `9`, `10`, `11`, `14`, `15`

### STRONGWATER DRIVE — 45 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `31`, `32`, `33`, `34`, `36`, `37`, `38`, `39`, `40`, `41`, `42`, `43`, `44`, `45`, `47`, `49`

### SUMMER STREET — 43 address labels; 8 road segments
`5`, `10`, `11`, `12 14`, `15`, `16`, `18`, `18 1/2`, `23`, `27`, `34`, `36 38`, `40`, `47`, `49`, `51`, `53`, `55`, `57`, `59`, `59 1/2`, `61`, `64`, `65`, `67`, `68`, `69`, `70`, `71`, `73`, `73 1/2`, `75`, `77`, `78`, `79`, `80`, `81`, `82`, `83`, `83 1/2`, `85`, `86 88`, `90`

### SUMMIT AVENUE — 37 address labels; 6 road segments
`1`, `2`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `20`, `21`, `22`, `23`, `25`, `28`, `29`, `31`, `32`, `33`, `35`, `37`, `39`, `40`, `42`, `43`, `45`, `46`, `47`, `48`, `51`, `53`

### SUMMIT STREET — 32 address labels; 4 road segments
`5`, `6`, `7`, `11`, `12`, `13`, `15`, `16`, `17`, `19`, `20`, `23`, `25`, `26`, `29`, `30`, `31`, `32`, `34`, `36`, `38`, `47`, `48`, `49`, `50`, `51`, `52`, `53`, `54`, `55`, `56`, `57`

### SUMNER ROAD — 30 address labels; 2 road segments
`1`, `3`, `4`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `32`, `33`

### SUNSET ROAD — 22 address labels; 1 road segments
`2`, `2A`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `16 REAR`, `17`, `18`, `20`, `22`, `24`

### SURREY ROAD — 22 address labels; 4 road segments
`2`, `3`, `4`, `5`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `15`, `16`, `17`, `20`, `21`, `22`, `23`, `24`, `26`, `27`, `28`

### SUTTON AVENUE — 20 address labels; 2 road segments
`2`, `3`, `4`, `5`, `6`, `7`, `9`, `10`, `11`, `11 1/2`, `12`, `14`, `15`, `16`, `17`, `17 1/2`, `18`, `19`, `21`, `22`

### SUTTON STREET — no address points in this source

### SUTTON TERRACE — 8 address labels; 1 road segments
`1`, `3`, `5`, `6`, `7`, `8`, `10`, `12`

### SWAMPSCOTT ROAD — 23 address labels; 7 road segments
`1`, `3`, `12 34`, `21`, `21R`, `36`, `38 52`, `54`, `56`, `58`, `80`, `96`, `98`, `100`, `101`, `115`, `116`, `120`, `140`, `149`, `161`, `216 226`, `[no number] SWAMPSCOTT ROAD`

### SYLVAN STREET — 11 address labels; 1 road segments
`1`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `15`

### SYMONDS STREET — 23 address labels; 3 road segments
`1`, `3`, `5`, `9`, `10`, `11`, `12`, `14`, `15`, `16`, `16 1/2`, `17`, `18`, `20`, `21`, `22`, `23`, `24`, `26`, `27`, `28`, `30`, `31`

### SZETELA LANE — 3 address labels; 5 road segments
`2`, `4`, `17 23`

### TAFT ROAD — 5 address labels; 1 road segments
`5`, `6`, `7`, `8`, `9`

### TANGLEWOOD LANE — 30 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `31`

### TECHNOLOGY WAY — 3 address labels; 0 road segments
`1`, `4`, `6`

### TEDESCO POND PLACE — 14 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`

### TEDESCO STREET — no address points in this source

### THOMAS CIRCLE — 9 address labels; 2 road segments
`2`, `3`, `5`, `7`, `9`, `11`, `13`, `19`, `21`

### THORNDIKE STREET — 13 address labels; 2 road segments
`2`, `6`, `8`, `12`, `13`, `14`, `15`, `16`, `18`, `20`, `21`, `22`, `23`

### TINKERS ISLAND — 2 address labels; 0 road segments
`0`, `[no number] TINKERS ISLAND`

### TRADER'S WAY — no address points in this source

### TRADERS WAY — 4 address labels; 0 road segments
`1 15`, `2 10`, `45`, `50`

### TREMONT PLACE — 3 address labels; 1 road segments
`1`, `2`, `6`

### TREMONT STREET — 58 address labels; 14 road segments
`4`, `6`, `8`, `10`, `14`, `16`, `20`, `22`, `26`, `28`, `30`, `34`, `38`, `40`, `42`, `44`, `46`, `48`, `52`, `53`, `54`, `55`, `56`, `58`, `60`, `64`, `65`, `66`, `67`, `68`, `69`, `71`, `73`, `74`, `75`, `78`, `80`, `81`, `81 REAR`, `82`, `83`, `85`, `86`, `88`, `89`, `90`, `91`, `92`, `93`, `94`
`96`, `97`, `98`, `99`, `100`, `101`, `102`, `104`

### TULIP STREET — 2 address labels; 1 road segments
`2`, `4 6`

### TURNER STREET — 30 address labels; 2 road segments
`1`, `3`, `4`, `5`, `7`, `9`, `10`, `11`, `14`, `15`, `16`, `17`, `18`, `20`, `21`, `23`, `26`, `27`, `37`, `39`, `41`, `42`, `43`, `45`, `47`, `49`, `53`, `55`, `57`, `57 REAR`

### TYBEE LANE — 6 address labels; 0 road segments
`2`, `4`, `6`, `8`, `10`, `12`

### UGO ROAD — 7 address labels; 2 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`

### UNION STREET — 14 address labels; 3 road segments
`4`, `6`, `7`, `8`, `10`, `12`, `13`, `14`, `19`, `23`, `31`, `37`, `39`, `43`

### UNNAMED ROAD — no address points in this source

### UPHAM STREET — 32 address labels; 2 road segments
`0 REAR`, `1`, `4`, `6`, `7`, `8`, `9`, `10`, `13`, `14`, `15`, `17`, `18`, `19`, `25`, `26`, `27`, `28`, `29`, `29 REAR`, `29 RR`, `30`, `30 1/2`, `31`, `32`, `33`, `34`, `36`, `37`, `38`, `39`, `41`

### VALE STREET — 9 address labels; 1 road segments
`1`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `13`

### VALIANT WAY — 65 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `41`, `42`, `43`, `44`, `45`, `46`, `47`, `48`, `49`, `50`
`51`, `52`, `53`, `54`, `55`, `56`, `57`, `58`, `59`, `60`, `61`, `62`, `63`, `64`, `65`

### VALLEY STREET — 61 address labels; 6 road segments
`2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `13`, `14`, `17`, `17 1/2`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `26 1/2`, `27`, `28`, `29`, `31`, `36`, `40`, `41`, `42`, `43`, `44`, `45`, `46`, `48`, `50`, `51`, `54`, `56`, `57`, `61`, `62`, `63`, `64`, `65`, `66`, `68`, `69`, `70`, `71`
`72`, `73`, `74`, `75`, `76`, `77`, `78`, `79`, `81`, `83`, `85`

### VALLEY STREET WAY — 2 address labels; 0 road segments
`1`, `2`

### VARNEY STREET — 14 address labels; 2 road segments
`3`, `5`, `10`, `11`, `12`, `13`, `15`, `16`, `17`, `18`, `19`, `21`, `22`, `25`

### VERDON STREET — 12 address labels; 1 road segments
`3`, `6`, `11`, `12`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `22`

### VERONA STREET — 2 address labels; 1 road segments
`6`, `8`

### VICTORY ROAD — 23 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`

### VINNIN STREET — 5 address labels; 5 road segments
`1`, `2`, `4`, `11`, `[no number] VINNIN STREET`

### VISTA AVENUE — 20 address labels; 1 road segments
`0`, `4`, `4 1/2`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `22`

### WAITE STREET — 7 address labels; 2 road segments
`2`, `4`, `6`, `8`, `10`, `[no number] REAR WAITE STREET`, `[no number] WAITE STREET`

### WALL STREET — 8 address labels; 2 road segments
`5`, `7`, `9`, `11`, `13`, `15`, `18`, `19`

### WALL STREET COURT — 4 address labels; 1 road segments
`2`, `3`, `4`, `5`

### WALTER STREET — 33 address labels; 5 road segments
`2`, `3`, `4`, `5`, `6`, `7`, `13`, `15`, `17`, `18`, `19`, `20`, `22`, `23`, `24`, `25`, `26`, `28`, `30`, `32`, `33`, `34`, `35`, `37`, `38`, `39`, `40`, `41`, `42`, `43`, `43 REAR`, `44`, `46`

### WARD STREET — 25 address labels; 1 road segments
`6`, `7`, `8`, `10`, `11`, `14 16`, `15`, `17`, `18`, `23`, `24`, `30`, `32`, `37`, `38`, `40`, `41`, `44`, `45 49`, `48`, `52`, `56`, `60`, `64`, `70`

### WARNER STREET — 10 address labels; 1 road segments
`1`, `2`, `3`, `3 1/2`, `4`, `5`, `6`, `7`, `8`, `10`

### WARREN COURT — no address points in this source

### WARREN STREET — 29 address labels; 6 road segments
`5`, `9`, `11`, `13`, `15`, `17`, `19`, `21`, `23`, `25`, `30`, `31`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `42`, `44`, `45`, `47`, `49`, `49B`, `51`, `55`, `57`

### WARREN STREET COURT — 2 address labels; 0 road segments
`1`, `9`

### WASHINGTON SQUARE — no address points in this source

### WASHINGTON SQUARE EAST — 12 address labels; 4 road segments
`70`, `72`, `74`, `78`, `80`, `82`, `84`, `90`, `92`, `94`, `96`, `98`

### WASHINGTON SQUARE NORTH — 15 address labels; 6 road segments
`19`, `19 1/2`, `21`, `25`, `29`, `31`, `35`, `37`, `39`, `41`, `45`, `47`, `49`, `51`, `53`

### WASHINGTON SQUARE SOUTH — 5 address labels; 1 road segments
`38`, `46`, `56`, `60 62`, `[no number] WASHINGTON SQUARE SO`

### WASHINGTON SQUARE WE — 2 address labels; 0 road segments
`13`, `18`

### WASHINGTON STREET — 43 address labels; 28 road segments
`1`, `50`, `60`, `65`, `69`, `70`, `75`, `90`, `93`, `99`, `100`, `103`, `112`, `120`, `125`, `131 1/2`, `133`, `139`, `140`, `141`, `143`, `150`, `154`, `155`, `191 211`, `212`, `231 251`, `248`, `250`, `256`, `257`, `259`, `264`, `266`, `268`, `270`, `276`, `278`, `282`, `284`, `286`, `288`, `296`

### WATERS STREET — 10 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `10`, `12`

### WATSON STREET — 4 address labels; 1 road segments
`1`, `3`, `4`, `7`

### WEATHERLY DRIVE — 70 address labels; 5 road segments
`1`, `3`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `39`, `40`, `41`, `42`, `43`, `44`, `45`, `46`, `47`, `48`, `49`, `50`, `51`, `52`
`53`, `54`, `55`, `56`, `57`, `58`, `59`, `60`, `61`, `62`, `63`, `64`, `65`, `66`, `67`, `68`, `69`, `70`, `71`, `73`

### WEBB STREET — 51 address labels; 12 road segments
`6`, `7`, `8`, `10 1/2`, `12`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `24`, `25`, `27`, `28`, `32`, `36 40`, `40 REAR`, `41`, `48`, `50`, `50 REAR`, `52`, `54`, `56`, `60`, `70`, `71`, `72 74`, `73`, `75`, `76`, `77`, `78`, `78 A`, `81`, `82`, `89`, `90`, `96`, `97`, `101`, `102`, `117`, `119`, `121`, `123`
`125`

### WEBSTER STREET — 4 address labels; 1 road segments
`1`, `3`, `4`, `5 7`

### WEST AVENUE — 27 address labels; 5 road segments
`6`, `8`, `10`, `11`, `13`, `15`, `17`, `19`, `20`, `21`, `22`, `22 REAR`, `23`, `24`, `24 REAR`, `26`, `27`, `28`, `29`, `30`, `31`, `32`, `32 REAR`, `34`, `35 37`, `36`, `53`

### WEST CIRCLE — 12 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `10`, `11`, `12`, `13`

### WEST TERRACE — 11 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `25`

### WHALERS LANE — 62 address labels; 0 road segments
`2`, `4`, `6`, `8`, `10`, `12`, `14`, `16`, `18`, `20`, `22`, `24`, `26`, `28`, `30`, `32`, `35`, `37`, `39`, `41`, `43`, `45`, `47`, `49`, `51`, `53`, `54`, `56`, `58`, `60`, `62`, `64`, `66`, `68`, `70`, `71`, `72`, `73`, `74`, `76`, `78`, `80`, `130`, `132`, `149`, `151`, `153`, `155`, `158`, `160`
`162`, `164`, `166`, `168`, `170`, `172`, `174`, `176`, `177`, `178`, `179`, `180`

### WHARF STREET — 30 address labels; 0 road segments
`57`, `60`, `61`, `62`, `63`, `64`, `65`, `66`, `67`, `68`, `69`, `70`, `71`, `72`, `73`, `74`, `75`, `76`, `78`, `80`, `82`, `84`, `86`, `88`, `90`, `92`, `94`, `98`, `100`, `102`

### WHEATLAND STREET — 16 address labels; 1 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `12`, `13`, `14`, `15`, `16`, `17`

### WHITE STREET — 4 address labels; 1 road segments
`3`, `6`, `8`, `10`

### WILFRED TERRACE — 5 address labels; 1 road segments
`1`, `2`, `3`, `4`, `6`

### WILLIAMS STREET — 29 address labels; 1 road segments
`3`, `5`, `7`, `8`, `9`, `10`, `11`, `12`, `12 1/2`, `13`, `14`, `15`, `15 1/2`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `25`, `26`, `27`, `28`, `29`, `30`, `31`, `33`

### WILLOW AVENUE — 22 address labels; 4 road segments
`1`, `2`, `3`, `3A`, `5`, `7`, `8`, `11`, `12`, `13`, `14`, `14A`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`

### WILLSON ROAD — 5 address labels; 2 road segments
`1`, `3`, `5`, `7`, `9`

### WILLSON STREET — 36 address labels; 8 road segments
`6`, `7`, `11`, `12`, `15`, `17`, `18`, `19`, `19 1/2`, `20`, `21`, `22`, `23`, `24`, `25`, `29`, `30`, `31`, `32`, `33`, `34`, `35`, `36`, `37`, `38`, `41`, `58`, `62`, `65`, `66`, `75`, `77`, `80`, `82`, `90`, `143`

### WINTER ISLAND ROAD — 21 address labels; 4 road segments
`1`, `3`, `3 A`, `4`, `5`, `9`, `11 R`, `12`, `15`, `19`, `20`, `24`, `25`, `27`, `29`, `30`, `31`, `33`, `35`, `37`, `50 120`

### WINTER STREET — 22 address labels; 4 road segments
`1`, `2`, `3`, `5`, `7`, `8`, `10`, `11`, `12`, `14`, `15`, `16`, `17`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `24 1/2`, `26`

### WINTHROP STREET — 25 address labels; 5 road segments
`5`, `7`, `8`, `12`, `16 18`, `20 22`, `24`, `30`, `31`, `34`, `35`, `40`, `44`, `45`, `46`, `47`, `48`, `52`, `55`, `56`, `58 60`, `62`, `63`, `67`, `70`

### WISTERIA STREET — 23 address labels; 2 road segments
`1 1A`, `2`, `3`, `4`, `5`, `6`, `8`, `9`, `10 12`, `11`, `18`, `19`, `20`, `21`, `22`, `23`, `24`, `25`, `26`, `27`, `29`, `39`, `40`

### WITCH HILL ROAD — 4 address labels; 1 road segments
`2`, `4`, `6`, `8`

### WITCH WAY — 13 address labels; 2 road segments
`1`, `2`, `3`, `4`, `5`, `7`, `9`, `11`, `12`, `13`, `14`, `16`, `18`

### WITCHCRAFT ROAD — 12 address labels; 2 road segments
`1`, `2`, `3`, `4`, `5`, `7`, `9`, `11`, `13`, `15`, `17`, `19`

### WOODBURY COURT — 9 address labels; 1 road segments
`2`, `4`, `5 11`, `8`, `9`, `10`, `11 REAR`, `12`, `14`

### WOODLANDS ROAD — 19 address labels; 0 road segments
`1`, `2`, `3`, `4`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `15`, `17`, `19`, `20`, `21`, `22`

### WOODSIDE STREET — 25 address labels; 2 road segments
`1`, `1A`, `2`, `2A`, `3`, `4`, `4 1/2`, `5`, `6`, `7`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `15`, `17`, `19`, `22`, `23`, `25`, `27`, `29`

### WYMAN AVENUE — 5 address labels; 1 road segments
`3`, `4`, `5`, `6`, `8`

### WYMAN DRIVE — 9 address labels; 2 road segments
`4`, `5`, `6`, `7`, `10`, `13`, `14`, `15`, `16`

### WYMAN PLACE — 4 address labels; 0 road segments
`4`, `6`, `8`, `10`

### WYMAN ROAD — 5 address labels; 0 road segments
`1`, `3`, `4`, `11`, `22`

### WYMAN STREET — 12 address labels; 2 road segments
`1`, `2`, `5`, `6`, `8`, `9`, `10`, `11`, `12`, `13`, `14`, `16`

### WYMAN TERRACE — 3 address labels; 1 road segments
`3`, `5`, `6`

### ZIELINSKI WAY — no address points in this source

## Public spaces and municipal parking

### Parks and open spaces

- **Bates Elementary School** — 55 Liberty Hill Avenue (source feature `13`)
- **Broad Street Park** — 24 Jackson Street (source feature `10`)
- **Cabot Farm** — 2 Kernwood (source feature `44`)
- **Camp Naumkeag** — 85 Memorial Drive (source feature `30`)
- **Castle Hill Playground** — 14 Story Road (source feature `7`)
- **Charles R. Curtis Memorial Park** — 19 March Street (source feature `24`)
- **Charlotte Forten Park** —  289 Derby Street (source feature `19`)
- **Collins Cove Playground** — 31 Collins Street (source feature `26`)
- **David J. Beattie Park** — 4 Fort Avenue (source feature `39`)
- **Derby Square** — Derby Square (source feature `23`)
- **DiBiase Park** — 46-48 Dell St (source feature `41`)
- **East India Square** — 158 Essex Street (source feature `22`)
- **Forest River Park** — 38 Clifton Avenue (source feature `34`)
- **Fort Lee** — 100 Memorial Drive (source feature `29`)
- **Furlong Park** — 20 Franklin Street (source feature `12`)
- **Gallows Hill Park** — 53 Hanson Street (source feature `4`)
- **Gonyea Park** — 41 Northey Street (source feature `37`)
- **High Street Park** — 2 High Street Court (source feature `9`)
- **Highland Park (Salem Woods)** — 75 Willson Street (source feature `6`)
- **Irzyk at Memorial Park** — 17 Fort Avenue (source feature `38`)
- **Juniper Playground** — 28 Beach Avenue (source feature `31`)
- **Lafayette Park** — 124 lafayette street (source feature `17`)
- **Lappin Park** — 112 Washington Street (source feature `32`)
- **Leslie's Retreat Park** — 71 North Street (source feature `40`)
- **Mack Park** — 29-37 Grove Street (source feature `33`)
- **Mansell Park** — 50 Proctor Street (source feature `3`)
- **Mary Jane Lee Park** — 41 Palmer Street (source feature `16`)
- **McCabe Park and Marina** — 24 Kernwood Street (source feature `14`)
- **McGlew Park** — 201-1/2 North Street (source feature `5`)
- **McGrath Park** — 46 Marlborough Road (source feature `1`)
- **Memorial Park** — 17 Fort Avenue (source feature `28`)
- **Palmer Cove** — 30 Leavitt Street (source feature `20`)
- **Patten Park** — 41 Buffum Street (source feature `11`)
- **Peabody Street Park** — 15 Peabody Street (source feature `18`)
- **Pickman Park** — 20 Lincoln Road (source feature `15`)
- **Remond Park** —  1 Bridge Street (source feature `25`)
- **Salem Common** — Washington Square SO (source feature `21`)
- **Salem Willows Park** — 200 Fort Avenue (source feature `35`)
- **Splaine Park** — 23 May Street (rear) (source feature `42`)
- **Swiniuch Park** — 128 Derby Street (source feature `27`)
- **Willow Beach** — 24 Willow Avenue (source feature `43`)
- **Winter Island Park** — 50 Winter Island Road (source feature `36`)
- **Witchcraft Heights** — 1 Frederick Street (source feature `2`)

### Municipal parking lots

- Municipal parking lot `1` (source polygon; label intentionally generic)
- Municipal parking lot `3` (source polygon; label intentionally generic)
- Municipal parking lot `4` (source polygon; label intentionally generic)
- Municipal parking lot `5` (source polygon; label intentionally generic)
- Municipal parking lot `6` (source polygon; label intentionally generic)
- Municipal parking lot `7` (source polygon; label intentionally generic)
- Municipal parking lot `8` (source polygon; label intentionally generic)
- Municipal parking lot `9` (source polygon; label intentionally generic)
- Municipal parking lot `10` (source polygon; label intentionally generic)
- Municipal parking lot `13` (source polygon; label intentionally generic)
- Municipal parking lot `14` (source polygon; label intentionally generic)
- Municipal parking lot `15` (source polygon; label intentionally generic)
- Municipal parking lot `16` (source polygon; label intentionally generic)

## Address-only labels and road-only labels

Road-only labels: ABORN STREET COURT, ARIELLE LANE, BARR STREET COURT, BATES TERRACE, BROWN STREET COURT, CARROLTON STREET, CLOVER STREET, DI PIETRO AVENUE, DURKIN, EAST INDIA SQUARE MALL, EMERALD STREET, FARREL, FERRY STREET, GARDEN TERRACE, GIFFORDS COURT, HOWARD STREET EXTENSION, INDIA STREET, JOHN H CANN WAY, LILY, MAIN STREET, MERRILL AVENUE, MESSERVY COURT, MILL STREET, NORTON TERRACE, OAK VIEW AVENUE, OUTLOOK HILL ROAD, PIONEER, RAMP-RT 107 TO RT 114 EB, RAMP-RT 107 TO RT 114 WB, RAMP-RT 114 EB TO RT 107, RAYMOND, RELIANCE ROW, RICHARD ROAD, ROSE STREET, SAINT PAUL STREET, SAINT PETER STREET, SALEM BYPASS ROADWAY, SARGENT STREET, STATE ROAD, SUTTON STREET, TEDESCO STREET, TRADER'S WAY, UNNAMED ROAD, WARREN COURT, WASHINGTON SQUARE, ZIELINSKI WAY

Address-only labels: A OCEAN AVENUE WEST, ADMIRALS LANE, ALMEDA STREET WEST, AMANDA WAY, AURORA LANE, AUTUMN VIEW, BAKERS ISLAND, BEMIS STREET, BENGAL LANE, BLOCK HOUSE SQUARE, BRITTANIA CIRCLE, BUENA VISTA AVENUE WEST, BUFFUM STREET EXT, CAPTAINS LANE, CARRIAGE HILL LANE, CARROLLTON ST EXT, CARROLLTON STREET, CAVENDISH CIRCLE, CEDARVIEW STREET SOUTH, CELESTIAL WAY, CHANELLE CIRCLE, CHILDRENS ISLAND, CLEVELAND ROAD EXT, COLUMBUS SQUARE, COUNTRYSIDE LANE, CUNNEY ISLAND, DELL STREET, DERBY SQUARE, DIPIETRO AVENUE, DURKIN ROAD, EAST INDIA SQUARE, ECLIPSE LANE, FAYS AVENUE, FLYING CLOUD LANE, FORTUNE WAY, FREEDOM HOLLOW, FRIENDSHIP LANE, GIFFORD COURT, GOOD CIRCLE, GOOD HOPE LANE, GRAND TURK WAY, GREAT MISERY ISLAND, HIBERNIA LANE, HIGGINSON SQUARE, INDIAN HILL LANE, JANUS LANE, LIGHTNING LANE, LILY STREET, LIONS LANE, LITTLE MISERY ISLAND, LONGFELLOW LANE, MAJESTIC WAY, MARCH STREET REAR, MARINERS WAY, MARTIN LANE, MASSEY WAY, MAYFLOWER LANE, MICHAEL ROAD, NIGHTINGALE LANE, NURSE WAY, OAKVIEW AVENUE, OCEAN AVENUE WEST, OLDE VILLAGE DRIVE, ORIENT WAY, OSBORNE HILL DRIVE, OUTLOOK HILL, PARALLEL STREET WEST, PATRIOT LANE, PIONEER TERRACE, PORCELLO LANE, QUEENSBERRY DRIVE, RAM ISLAND, RAYMOND TERRACE, REAR FAYS AVENUE, REAR OAKVIEW AVENUE, RED JACKET LANE, RICHARDS ROAD, ROCKMERE STREET, SABLE ROAD WEST, SETTLERS WAY, SOUTH RIDGE CIRCLE, SPRING PATH, ST PAUL STREET, ST PETER STREET, STRONGWATER DRIVE, TANGLEWOOD LANE, TECHNOLOGY WAY, TEDESCO POND PLACE, TINKERS ISLAND, TRADERS WAY, TYBEE LANE, VALIANT WAY, VALLEY STREET WAY, WARREN STREET COURT, WASHINGTON SQUARE WE, WHALERS LANE, WHARF STREET, WOODLANDS ROAD, WYMAN PLACE, WYMAN ROAD

## Map capture status

The companion `Salem_Street_Photo_Queue.csv` contains one review task for every address point, road-centerline samples at the configured spacing, each park/open-space polygon, and each municipal parking lot. Every spatial task has a Google Maps Street View panorama link and a satellite-map link. These open the nearest available imagery for human/AI review; they do not certify imagery coverage or date.

## Accuracy notes

- The index is an inventory, not an assessor, ownership, or occupancy dataset. Owner names and business names are not requested or exported.
- A City address point can sit at a building or parcel center rather than the sidewalk. Use the nearest panorama only to review the frontage, then verify that the visible scene matches the address.
- City road centerlines provide street shape, not a complete game-ready pedestrian graph. Keep sidewalks, crossings, stairs, plazas, dead ends, access gates, and private paths as separate map features when verified.
- Aerial and Street View imagery can differ in capture date. Preserve each image’s own timestamp when one is visible; do not infer current conditions from imagery alone.
- Capture and label public-facing exteriors and public spaces. Do not add business names, logos, resident names, or private interior details to the playable world.
