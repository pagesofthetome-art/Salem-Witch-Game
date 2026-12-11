# Commit: Batch 001 GLB Technical QA Audit, Scale & Collision Rules

- **Date:** 2026-12-09  
- **Workspace:** Salem Witch Game (`10_Original 3D Asset Library / 03_Bundles_Previews_and_Inventory`)  
- **Scope:** Binary glTF/GLB geometry inspection of all 16 Batch 001 prototypes (`Salem_3D_Model_Library_Batch_001.zip`), cross-check against `Salem_3D_Model_Inventory_Batch_001.csv` and `Salem_500_Building_Shells_Inventory.csv`, and pre-import Android optimization rules.

## Summary of Findings

All 16 Batch 001 GLB models are valid glTF 2.0 binaries with UVs present and exact triangle counts matching `Salem_3D_Model_Inventory_Batch_001.csv` (**3,540 total triangles** across the full batch). However, direct binary inspection surfaced **four actionable issues** that should be resolved before locking the Android playable slice:

1. **Unapplied node rotations (2 models):** `SAL_MarshBoardwalkSegment.glb` carries a `-90°` X-axis node rotation (`min_Y = -2.0 m` in local mesh space), and `SAL_DeadAppleTree.glb` carries a `-3.49°` Z-axis node rotation. Mesh-only importers will orient the boardwalk vertically unless transforms are applied in Blender (`Ctrl+A -> Rotation & Scale`).  
2. **Off-zero ground origins (6 models):** Six meshes deviate from `min_Y = 0.0`, led by `SAL_CourtLedger_Sealed.glb` (`-0.585 m`), `SAL_MarshBoardwalkSegment.glb` (`-2.000 m` local), and `SAL_RootStoneShrine.glb` (`-0.150 m`).  
3. **Preview-scaled props (6 models):** Small interactive/interior props are exported at hero/preview-grid scale rather than real-world meters (e.g., `SAL_CourtLedger_Sealed.glb` is `1.65 m` tall; `SAL_OilLantern_SicklyFlame.glb` is `1.90 m` tall).  
4. **High material/draw-call ratio for Android:** The 16 models split 3,540 triangles across **64 material primitives** (e.g., 10 materials on `SAL_Meetinghouse.glb` for 542 triangles). Consolidating shared flat colors into a single 128x128 palette atlas will significantly reduce mobile draw calls.

## Batch 001 Binary GLB Audit Table

| Asset File | Tris (GLB / CSV) | Mats / Prims | GLB Size X × Y × Z (m) | Local `min_Y` (m) | Node Transform | Status / Required Fix |
| :---- | :---: | :---: | :---: | :---: | :---: | :---- |
| `SAL_Meetinghouse.glb` | 542 / 542 | 10 | 9.40 × 7.55 × 7.63 | 0.000 | Clean | Merge 10 flat mats to shared atlas |
| `SAL_Tavern_GeneralStore.glb` | 258 / 258 | 7 | 8.08 × 4.80 × 6.40 | 0.000 | Clean | Merge 7 flat mats to shared atlas |
| `SAL_Cemetery_Gate.glb` | 216 / 216 | 3 | 11.70 × 2.59 × 2.09 | 0.000 | Clean | Ready (landmark scale) |
| `SAL_GraveMarker_Cracked.glb` | 56 / 56 | 3 | 0.95 × 1.77 × 0.65 | 0.000 | Clean | Ready (check height vs. 1.75 m player) |
| `SAL_GraveMarker_Leaning.glb` | 44 / 44 | 2 | 0.90 × 1.67 × 0.65 | 0.000 | Clean | Ready |
| `SAL_GraveMarker_Tablet.glb` | 48 / 48 | 3 | 0.82 × 1.43 × 0.60 | 0.000 | Clean | Ready |
| `SAL_Stocks_Frame.glb` | 168 / 168 | 3 | 3.20 × 2.20 × 0.32 | 0.000 | Clean | Scale down \~0.65x–0.75x for colonial proportions |
| `SAL_OilLantern_SicklyFlame.glb` | 188 / 188 | 3 | 0.62 × 1.90 × 0.72 | \+0.020 | Clean | Zero `min_Y`; scale \~0.20x for handheld/hanging (keep emissive `MAT_Flame_Sickly`) |
| `SAL_HandPump_Trough.glb` | 176 / 176 | 4 | 1.88 × 2.12 × 2.05 | 0.000 | Clean | Scale down \~0.70x for realistic \~1.45 m pump height |
| `SAL_HerbDryingRack.glb` | 304 / 304 | 5 | 2.70 × 2.27 × 0.20 | 0.000 | Clean | Scale down \~0.70x–0.80x for interior rooms |
| `SAL_ApothecaryCabinet.glb` | 468 / 468 | 5 | 2.34 × 2.70 × 0.88 | 0.000 | Clean | Scale down \~0.80x so height clears 2.4–2.6 m colonial ceilings |
| `SAL_CourtLedger_Sealed.glb` | 80 / 80 | 4 | 1.30 × 1.65 × 0.62 | \-0.585 | Clean | Re-zero `min_Y`; scale \~0.22x–0.25x for tabletop/inventory folio |
| `SAL_DeadAppleTree.glb` | 272 / 272 | 3 | 4.36 × 6.63 × 1.04 | \-0.108 | Rot Z `-3.49°` | Apply rotation in Blender; keep \~10 cm root bury intentional |
| `SAL_RootStoneShrine.glb` | 212 / 212 | 5 | 3.18 × 1.90 × 1.41 | \-0.150 | Clean | Document intentional bury or re-zero `min_Y` |
| `SAL_FieldstoneWallSegment.glb` | 340 / 340 | 3 | 5.66 × 1.32 × 0.79 | \-0.020 | Clean | Minor 2 cm sink; acceptable for uneven terrain |
| `SAL_MarshBoardwalkSegment.glb` | 168 / 168 | 3 | 2.00 × 4.00 × 0.80 | \-2.000 | Rot X `-90°` | **Blocker:** Apply X rotation in Blender and re-zero `min_Y` so planks lie flat (`4.0 m` long × `2.0 m` wide × `0.8 m` tall) |

## Locked Scale, Collision & Android Batching Rules

### 1\. Reference Scale (1 Blender Unit \= 1 Meter)

- **Player capsule:** `1.75 m` height, `0.35 m` radius (camera eye height `~1.60 m` for first-person or `~1.80 m` pivot for third-person).  
- **Doorway clearance:** Minimum `1.0 m` wide × `2.1 m` tall.  
- **Interior ceiling clearance:** `2.5–2.8 m` (keep wall cabinets and racks `<= 2.2 m` tall).  
- **Handheld / tabletop evidence props:** `0.15–0.45 m` max dimension.

### 2\. Collision Primitives (No Per-Triangle Mesh Colliders on Mobile)

- **Buildings (`SAL_Meetinghouse`, `SAL_Tavern_GeneralStore`, 500 Shells):** Simple compound Box colliders per wing/porch; omit roof-detail collision.  
- **Boundary & Path Modules (`SAL_FieldstoneWallSegment`, `SAL_Cemetery_Gate`):** Single Box collider per wall section; leave gate opening passable with two post Boxes.  
- **Walkable Surfaces (`SAL_MarshBoardwalkSegment`):** Single thin Box collider across plank top (ignore missing-plank gap for collision or use a narrow trigger zone for splash/slowdown audio).  
- **Small Props (`SAL_CourtLedger_Sealed`, `SAL_OilLantern_SicklyFlame`):** Sphere/Box trigger only (no physics blocker) when used as pickup/inspectables.  
- **Trees & Shrines (`SAL_DeadAppleTree`, `SAL_RootStoneShrine`):** Single Capsule collider on trunk/stone core; ignore upper branches.

### 3\. Android Material Batching Target

- Bake shared opaque flat colors (`MAT_Wood_Dark`, `MAT_Wood_AshBrown`, `MAT_Wood_Weathered`, `MAT_Fieldstone`, `MAT_Plaster_Gray`, `MAT_Roof_Slate`, `MAT_Iron_Rusted`, `MAT_Gravestone`, `MAT_Paper_Old`, `MAT_Wax_Red`) into **1 shared 128×128 nearest-neighbor palette atlas** (1 opaque draw call for all static town geometry).  
- Keep `MAT_Flame_Sickly` (currently exported with `emissiveFactor: [0.264, 0.840, 0.384]`) as a dedicated lightweight unlit/emissive material so lantern glow can pulse via shader uniform without breaking static batching.

## 500 Building Shells Cross-Check (`Salem_500_Building_Shells_Inventory.csv`)

- **Total assets:** 500 procedural shells, **198–1,953 triangles** per shell (average **927.7 triangles**), well inside the 1,500–3,500 Android hero-building budget.  
- **Style distribution:** `Victorian_Eclectic` (80), `Federal` (70), `Italianate_Second_Empire` (65), `Colonial_Georgian` (60), `First_Period` (55), `Colonial_Revival` (55), `Greek_Revival` (55), `Workers_Vernacular` (40), `Commercial_Civic` (20).  
- **Playable-slice recommendation:** Pull background street silhouettes exclusively from `First_Period` (55) and `Colonial_Georgian` (60) around `SAL_Meetinghouse` and `SAL_Tavern_GeneralStore` to maintain period cohesion in the first vertical slice.

## Next Action Queue

1. Apply transforms and re-zero origins in `Salem_3D_Model_Library_Batch_001.blend` for `SAL_MarshBoardwalkSegment`, `SAL_DeadAppleTree`, `SAL_CourtLedger_Sealed`, and `SAL_OilLantern_SicklyFlame`, then re-export GLBs.  
2. Normalize prop scales for `SAL_CourtLedger_Sealed`, `SAL_OilLantern_SicklyFlame`, `SAL_Stocks_Frame`, `SAL_HandPump_Trough`, `SAL_HerbDryingRack`, and `SAL_ApothecaryCabinet`.  
3. Build remaining vertical-slice assets from Brief 001: modular trail/fence variants (`ENV-007`) plus `CHR-001` (Town Constable), `CHR-002` (Herbalist/Midwife), and `CRE-001` (Orchard Rootling).