# Commit: Vertical Slice 01 — Level Layout, Asset Manifest & 5-Minute Gameplay Loop

- **Date:** 2026-12-09  
- **Workspace:** Salem Witch Game (`10_Original 3D Asset Library / 03_Bundles_Previews_and_Inventory`)  
- **Depends On:**  
  - [Salem\_3D\_Model\_Library\_Batch\_001\_Patched\_v1.1.zip](https://drive.google.com/file/d/1l4JC3oca2oTaMfKefo7tnQj4tmPN6W2w/view?usp=drivesdk)  
  - `Salem_500_Original_Building_Shells_Android_Cache.zip` (`First_Period` & `Colonial_Georgian` shells)  
  - `Salem Witchcraft RPG - 3D Asset Library Brief 001`

## Slice Goal & Runtime Envelope

Connect **Meetinghouse Square \-\> Cemetery Gate \-\> Dead Orchard & Marsh Boardwalk \-\> Root-and-Stone Shrine** into a self-contained **5-minute Android vertical slice** (`~130 m` linear traversal) showcasing PS1/early-PS2 survival-horror atmosphere, investigation clues, and one non-combat supernatural encounter.

- **Coordinate System:** 1 unit \= 1 meter (`+Y` up, `+Z` North from Meetinghouse Square toward the Orchard).  
- **Camera & Fog:** Third-person over-shoulder or fixed/follow horror camera (`FOV 55°–60°`), exponential distance fog starting at `12 m` and fully opaque by `34 m` (hides distant pop-in and frames the Meetinghouse bell tower as a silhouette landmark).  
- **Android Static Budget (Built Assets):** **9,396 triangles** across 35 placed instances (29 Batch 001 v1.1 instances \+ 6 period-matched building shells).  
- **Reserved Dynamic / Remaining Slice Budget:** **\~7,100 triangles** (`CHR-001`, `CHR-002`, `CRE-001`, `ENV-007`, `FX-001`).  
- **Grand Total Slice Budget:** **\~16,496 triangles** (comfortably within 60 FPS mobile budgets once static flat colors share a 128×128 palette atlas).

## Zone-by-Zone Placement & Asset Manifest

### Zone 1: Meetinghouse Square (`Z = 0 m` to `40 m`) — Safe Social Hub & Evidence Start

*Static subtotal: **4,624 triangles** (15 instances).*

| Placement Role | Exact Asset File | Qty | Approx. Pos `(X, Z)` | Tris | Gameplay / Sightline Function |
| :---- | :---- | :---: | :---: | :---: | :---- |
| Focal Landmark | `SAL_Meetinghouse.glb` | 1 | `(0, 8)` | 542 | Safe hub; bell tower establishes skyline anchor on spawn |
| Rumor / Clue Hub | `SAL_Tavern_GeneralStore.glb` | 1 | `(-14, 18)` | 258 | NPC rumor point; porch lantern draws eye west |
| Town-Square Prop | `SAL_Stocks_Frame.glb` (v1.1) | 1 | `(4, 18)` | 168 | Unoccupied landmark with torn-notice environmental clue |
| Ambient Interaction | `SAL_HandPump_Trough.glb` (v1.1) | 1 | `(-5, 22)` | 176 | Interactive water/creak sound cue |
| Evidence Drop | `SAL_CourtLedger_Sealed.glb` (v1.1) | 1 | `(-10.5, 18)` | 80 | Collectible contradiction clue on tavern porch crate/step |
| Light / Occult Cue | `SAL_OilLantern_SicklyFlame.glb` (v1.1) | 2 | `(-11, 18)`, `(12, 24)` | 376 | 1 warm/flickering porch lantern; 1 carried or Herbalist lantern whose cold-green flame intensifies near occult traces |
| Herbalist Porch | `SAL_HerbDryingRack.glb` (v1.1) | 1 | `(13, 25)` | 304 | Marks `CHR-002` Herbalist's cottage; missing-bundle visual cue |
| Herbalist Alcove | `SAL_ApothecaryCabinet.glb` (v1.1) | 1 | `(14, 27)` | 468 | Searchable clue container (missing jar space) |
| West Street Shell 1 | `SAL_SHELL_458_First_Period_gambrel.glb` | 1 | `(-16, 4)` | 226 | 1F clapboard gambrel; frames south-west square edge |
| West Street Shell 2 | `SAL_SHELL_276_First_Period_gambrel.glb` | 1 | `(-18, 32)` | 238 | 1F clapboard gambrel with ell; narrows sightline north |
| East Street Shell 1 | `SAL_SHELL_072_First_Period_gable.glb` | 1 | `(15, 10)` | 318 | 1F clapboard gable; anchors east square edge |
| East Street Shell 2 | `SAL_SHELL_344_First_Period_saltbox.glb` | 1 | `(15, 24)` | 318 | 1F saltbox; acts as `CHR-002` Herbalist exterior |
| North-West Anchor | `SAL_SHELL_047_Colonial_Georgian_gable.glb` | 1 | `(-14, 42)` | 546 | 2F clapboard Georgian; blocks western horizon before cemetery |
| North-East Anchor | `SAL_SHELL_100_Colonial_Georgian_gable.glb` | 1 | `(14, 40)` | 606 | 2F brick Georgian; shuttered window hosts `FX-001` whisper cue |

### Zone 2: Cemetery Threshold (`Z = 40 m` to `75 m`) — Transition & Clue Trail

*Static subtotal: **2,068 triangles** (15 instances).*

| Placement Role | Exact Asset File | Qty | Approx. Pos `(X, Z)` | Tris | Gameplay / Sightline Function |
| :---- | :---- | :---: | :---: | :---: | :---- |
| Threshold Portal | `SAL_Cemetery_Gate.glb` | 1 | `(0, 48)` | 216 | Clear visual boundary leaving safe town; open iron gate frames fog |
| Perimeter Walls | `SAL_FieldstoneWallSegment.glb` | 4 | `(-9, 48)`, `(9, 48)`, `(-12, 62)`, `(12, 62)` | 1,360 | Channels player through gate and along cemetery lane |
| Grave Cluster A | `SAL_GraveMarker_Cracked.glb` | 3 | `(-5, 55)`, `(6, 58)`, `(-3, 66)` | 168 | Inspectable weathered markers; one turned abnormally toward the orchard |
| Grave Cluster B | `SAL_GraveMarker_Leaning.glb` | 3 | `(4, 54)`, `(-7, 61)`, `(5, 68)` | 132 | Silhouettes breaking fog horizon |
| Grave Cluster C | `SAL_GraveMarker_Tablet.glb` | 4 | `(-2, 57)`, `(2, 62)`, `(-6, 68)`, `(7, 64)` | 192 | Carries name/date clue contradicting `SAL_CourtLedger_Sealed` |

### Zone 3: Dead Orchard, Marsh Boardwalk & Root Shrine (`Z = 75 m` to `130 m`) — Supernatural Encounter

*Static subtotal: **2,704 triangles** (12 instances).*

| Placement Role | Exact Asset File | Qty | Approx. Pos `(X, Z)` | Tris | Gameplay / Sightline Function |
| :---- | :---- | :---: | :---: | :---: | :---- |
| Orchard Canopy | `SAL_DeadAppleTree.glb` (v1.1) | 6 | Scattered `X ∈ [-14, 14]`, `Z ∈ [78, 118]` | 1,632 | Varied Y-rotations (`0°–360°`) and `0.85x–1.15x` scale; dull apples give subtle color cue |
| Marsh Crossing | `SAL_MarshBoardwalkSegment.glb` (v1.1) | 4 | `(0, 92)` to `(0, 108)` (chained every `4.0 m`) | 672 | Narrow `2.0 m` walkable plank path; triggers wet-wood footstep & slowdown audio |
| Climax Site | `SAL_RootStoneShrine.glb` | 1 | `(4, 122)` | 212 | Folk-altar discovery at end of boardwalk; resolves ledger/herbalist contradiction |
| Shrine Lantern Cue | `SAL_OilLantern_SicklyFlame.glb` (v1.1) | 1 | `(3.2, 121)` | 188 | Cold-green emissive flame (`MAT_Flame_Sickly`) pulses when `CRE-001` approaches |

## 5-Minute Playable Loop

1. **0:00–1:00 — Arrival at Meetinghouse Square:** Player spawns facing `SAL_Meetinghouse` (`Z = 0`). `CHR-001` (Town Constable) patrols past `SAL_Stocks_Frame`, warning that the cemetery gate is off-limits after dusk. Player inspects `SAL_CourtLedger_Sealed` on the tavern porch and notices a redacted entry tied to the orchard boundary.  
2. **1:00–2:00 — Herbalist's Alcove:** Player crosses to `SAL_HerbDryingRack` / `SAL_ApothecaryCabinet` (`X = 13–14`), speaks with `CHR-002` (Herbalist/Midwife), and receives the `SAL_OilLantern_SicklyFlame` (whose flame shifts cold-green near occult traces). As the player turns north, `FX-001` briefly flickers in the 2F shuttered window of `SAL_SHELL_100`.  
3. **2:00–3:15 — Cemetery Crossing:** Passing `SAL_Cemetery_Gate`, fog thickens (`12–34 m`). One `SAL_GraveMarker_Tablet` carries a date contradicting the sealed court ledger, and a `SAL_GraveMarker_Cracked` is turned unnaturally toward the orchard gap.  
4. **3:15–4:30 — Boardwalk & Orchard Rootling:** Crossing the 16 m `SAL_MarshBoardwalkSegment` chain slows movement and produces wet-plank audio cues. Among the `SAL_DeadAppleTree` trunks, `CRE-001` (Orchard Rootling) uncurls from a stump silhouette. Player can **distract** (toss stone/douse lantern) or **retreat** back across the boardwalk rather than fighting.  
5. **4:30–5:00 — Root-and-Stone Shrine Resolution:** Reaching `SAL_RootStoneShrine` (`Z = 122`), the lantern flame flares cold-green, revealing the missing herb bundle from the Herbalist's rack and logging the slice's final journal contradiction.

## Remaining Asset Blockers to Close Slice 01

| Asset ID | Status | Triangle Target | Minimal Slice Requirement |
| :---- | :---- | :---: | :---- |
| `ENV-007` | Missing | 100–450 / piece | 3 dirt-path decals/strips \+ 2 split-rail fence segments bridging `Z = 68` to `92` |
| `CHR-001` | Missing | 1,800–2,800 | Town Constable (idle, walk, stop-to-listen poses) |
| `CHR-002` | Missing | 1,800–2,800 | Herbalist/Midwife (calm idle, guarded dialogue pose) |
| `CRE-001` | Missing | 700–1,500 | Orchard Rootling (crouched stump idle, lurching reveal) |
| `FX-001` | Missing | \< 100 | Window silhouette card \+ 2 low-altitude scrolling fog strips |

