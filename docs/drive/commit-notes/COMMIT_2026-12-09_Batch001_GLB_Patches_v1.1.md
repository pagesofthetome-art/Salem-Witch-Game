# Commit: Batch 001 GLB Patches (v1.1)

- **Date:** 2026-12-09  
- **Workspace:** Salem Witch Game (`10_Original 3D Asset Library / 03_Bundles_Previews_and_Inventory`)  
- **Output Package:** [Salem\_3D\_Model\_Library\_Batch\_001\_Patched\_v1.1.zip](https://drive.google.com/file/d/1l4JC3oca2oTaMfKefo7tnQj4tmPN6W2w/view?usp=drivesdk) (63.5 KB — includes all 16 GLBs, `Salem_3D_Model_Inventory_Batch_001_v1.1.csv`, and reproducible `patch_batch001_glbs.py`)  
- **Originals Preserved:** `Salem_3D_Model_Library_Batch_001.zip` and all files in `01_GLB_Model_Exports` remain untouched.

## What Changed

Applied non-destructive glTF 2.0 binary fixes to **8 of the 16 Batch 001 GLB models** flagged in `COMMIT_2026-12-09_Batch001_GLB_QA_Audit_and_Scale_Rules.md`:

- **Baked unapplied node rotations** into vertex `POSITION` and `NORMAL` buffers (with unit-length normal renormalization) and removed node-level `rotation` transforms.  
- **Normalized preview-grid prop scales** to real-world meters (`1 unit = 1 m`) for Android first/third-person camera and colonial ceiling clearance.  
- **Re-zeroed ground origins (`min_Y = 0.0`)** on floating/sunk props and the boardwalk while preserving the slight root bury on `SAL_DeadAppleTree.glb`.  
- **Recomputed exact `POSITION` accessor `min`/`max` bounds** and validated 4-byte chunk alignment, identical triangle counts, and clean node transforms on every output file.

## Before / After Patch Table

| Model File | Tris | Scale | Before Size X×Y×Z (m) | Before `min_Y` | After Size X×Y×Z (m) | After `min_Y` | Change Applied |
| :---- | :---: | :---: | :---: | :---: | :---: | :---: | :---- |
| `SAL_MarshBoardwalkSegment.glb` | 168 | 1.00x | 2.00 × 4.00 × 0.80 | \-2.000 | **2.000 × 0.800 × 4.000** | **0.000** | Baked `-90°` X node rotation; re-zeroed `min_Y` so planks lie flat |
| `SAL_DeadAppleTree.glb` | 272 | 1.00x | 4.36 × 6.63 × 1.04 | \-0.108 | **4.324 × 6.584 × 1.042** | **\-0.067** | Baked `-3.49°` Z node rotation; preserved intentional root bury |
| `SAL_CourtLedger_Sealed.glb` | 80 | 0.24x | 1.30 × 1.65 × 0.62 | \-0.585 | **0.311 × 0.396 × 0.149** | **0.000** | Scaled to tabletop folio size; re-zeroed `min_Y` |
| `SAL_OilLantern_SicklyFlame.glb` | 188 | 0.20x | 0.62 × 1.90 × 0.72 | \+0.020 | **0.125 × 0.380 × 0.144** | **0.000** | Scaled to 38 cm handheld/hanging lantern; re-zeroed `min_Y`; preserved emissive `MAT_Flame_Sickly` |
| `SAL_Stocks_Frame.glb` | 168 | 0.70x | 3.20 × 2.20 × 0.32 | 0.000 | **2.240 × 1.540 × 0.222** | **0.000** | Scaled to colonial proportions |
| `SAL_HandPump_Trough.glb` | 176 | 0.70x | 1.88 × 2.12 × 2.05 | 0.000 | **1.312 × 1.487 × 1.431** | **0.000** | Scaled to village hand-pump proportions (\~1.49 m tall) |
| `SAL_HerbDryingRack.glb` | 304 | 0.75x | 2.70 × 2.27 × 0.20 | 0.000 | **2.025 × 1.702 × 0.153** | **0.000** | Scaled for colonial interior rooms |
| `SAL_ApothecaryCabinet.glb` | 468 | 0.80x | 2.34 × 2.70 × 0.88 | 0.000 | **1.872 × 2.160 × 0.704** | **0.000** | Scaled to clear 2.4–2.6 m colonial ceilings |

## Unchanged Models Included in v1.1 Package (8)

Verified clean in QA audit and copied intact into `models/`: `SAL_Meetinghouse.glb`, `SAL_Tavern_GeneralStore.glb`, `SAL_Cemetery_Gate.glb`, `SAL_GraveMarker_Cracked.glb`, `SAL_GraveMarker_Leaning.glb`, `SAL_GraveMarker_Tablet.glb`, `SAL_RootStoneShrine.glb`, `SAL_FieldstoneWallSegment.glb`.

## Verification Checks Passed

- All 16 GLBs re-parsed as valid glTF 2.0 binaries.  
- Zero triangle-count drift across all 8 patched meshes (total batch remains **3,540 triangles**).  
- Zero remaining node-level `rotation` transforms on any Batch 001 model.  
- All 7 ground-zeroed patched models verified at `|min_Y| < 0.001 m`.

## Remaining Technical Debt

- Consolidate the 64 flat-color material primitives across Batch 001 into a single shared 128×128 palette atlas (plus 1 emissive material for `MAT_Flame_Sickly`) when setting up the Android engine material pipeline.  
- Sync the patched scales/rotations back into `Salem_3D_Model_Library_Batch_001.blend` if further Blender edits are planned.