# SALEM WITCHCRAFT RPG

## 3D Asset Library — Batch 001

Android target • PS1 / early PS2 survival-horror language • New designs, informed by the source archive

# PURPOSE

This library now contains 16 original low-poly 3D model prototypes as separate GLB files, plus an editable Blender source scene. The concept sheet is a visual reference only. The meshes were built from scratch; no source-pack geometry or textures were copied.

# ART DIRECTION

Build a plausible New England town, then let the occult disturb it. Use crooked timber, clapboard, brick, fieldstone, iron, damp earth, old paper, and dead orchard wood. Keep forms simple and readable at game-camera distance. Use restrained rust red, soot brown, slate blue, peat, dead-leaf green, and small amber or cold-green supernatural accents. Wear and damage should tell local stories: a shutter nailed from inside, a bell rope cut too high to reach, a grave marker turned toward the tree line.

# ANDROID MODEL TARGETS

These are starting budgets for a first mobile prototype, not engine guarantees. Test on an actual Android device and adjust after the first scene.  
• Hero building assembled from a kit: about 1,500–3,500 triangles; individual modular pieces usually 100–700.  
• Small interactive props: about 80–450 triangles; hero evidence props may reach about 600\.  
• NPCs: about 1,500–3,000 triangles each; one shared body atlas with a few clothing/face variants.  
• Rootling encounter creature: about 700–1,500 triangles.  
• Use 64–128 px textures for small props and shared 128–256 px atlases for larger kits. Prefer nearest-neighbour filtering, shared materials, vertex color variation, and simple baked or vertex lighting. Reserve transparency for small flame/fog cards to limit overdraw.

# BATCH 001 ASSETS

## A. TOWN AND INTERIOR KITS

ENV-001 — Meetinghouse modular kit  
A compact timber meetinghouse with a lopsided bell tower, mismatched repairs, a porch, and shutter variations. Break it into wall, corner, door, roof, stair, and tower modules. Gameplay: first safe social hub; later the bell tower becomes a sightline landmark. Target: 2,000–3,500 triangles assembled; shared 256 px wood/roof atlas.

ENV-002 — Tavern and general-store kit  
A narrow two-story clapboard building with a projecting sign bracket, side delivery door, cellar bulkhead, and removable awning. Create clean, weathered, and boarded-up variants from shared pieces. Gameplay: NPC hub, rumors, and a clue drop. Target: 1,500–2,800 triangles assembled.

ENV-003 — Cellar stair and hatch  
A fieldstone stair dropping below a timber hatch, with an interior door and a blocked branch. Make the hatch, lintel, and stone wall separate pieces. Gameplay: hidden route, sound cue, and a compact encounter entrance. Target: 250–600 triangles.

ENV-004 — Brick backlane corner  
A reusable brick wall corner with one bricked-up window, a drain mouth, a rain barrel, and two ground decals. Gameplay: shortcut behind town buildings and a place to find discarded evidence. Target: 350–900 triangles plus simple decal cards.

ENV-005 — Stocks and notice frame  
A portable wooden stocks frame with a separate notice board, blank parchment, and rope loop. Keep the prop unoccupied; the scene tells its story through stains, scratches, and torn notices. Gameplay: town-square landmark and quest context. Target: 250–500 triangles.

ENV-006 — Cemetery gate and grave cluster  
A bent iron gate, two stone posts, six grave-marker silhouettes, and a low fieldstone wall. Build the graves as mix-and-match tops and bases. Gameplay: boundary between safe town and forest; markers can carry clues. Target: 600–1,200 triangles for the set.

ENV-007 — Trail and boundary-wall kit  
Three dirt-path bends, a split-rail fence, a low fieldstone wall, a gap, and a fallen section. Use modular ends so paths can be assembled without visible seams. Gameplay: route readability and encounter staging. Target: 100–450 triangles per piece.

ENV-008 — Marsh boardwalk  
Three warped plank segments, one missing plank, two posts, and a small flooded patch. Gameplay: slower crossing, a sound-producing surface, and a route to an isolated site. Target: 180–450 triangles per segment.

## B. TREES, GROUND, AND SUPERNATURAL FORMS

NAT-001 — Dead apple tree family  
Four different skeletons: split trunk, low fork, wind-leaning crown, and hollow base. Share bark textures but vary branch geometry; add one small apple variant for a disturbing color accent. Gameplay: orchard navigation landmarks. Target: 250–600 triangles per tree; 128 px shared bark atlas.

NAT-002 — Pine, bramble, and needle-ground kit  
Three distinct pine silhouettes, two bramble clumps, and two ground patches. Make the crown shapes different rather than scaling one tree. Gameplay: forest depth, concealment, and blocking sightlines. Target: 180–500 triangles per plant/tree.

NAT-003 — Knotted root cluster  
A root mass that can be placed around stones, a tree base, or a cellar wall. Include a plain version and a version with a faintly visible carved mark. Gameplay: clue framing and a recurring supernatural motif. Target: 200–500 triangles.

NAT-004 — Root-and-stone shrine  
Three upright stones, a low bowl, tangled roots, and a branch frame. Keep it ambiguous whether it is a folk altar or something older. Gameplay: optional discovery and ritual interaction. Target: 400–900 triangles for the complete set.

## C. INTERACTIVE PROPS AND EVIDENCE

PROP-001 — Oil lantern with wrong flame  
A dented metal lantern with a separate glass cage and a tiny cold-green flame card. Include carried, hanging, and extinguished states. Gameplay: light source clue; the flame changes near supernatural traces. Target: 120–300 triangles plus a small emissive card.

PROP-002 — Hand pump and trough  
An iron pump on a stone footing with a wooden trough, chipped handle, and a wet patch decal. Gameplay: water interaction and an environmental sound. Target: 250–500 triangles.

PROP-003 — Herbal drying rack  
A rough timber rack with four removable bundles, one empty hook, and one bundle with a different color/shape. Gameplay: identifies a household and supports ingredient collection. Target: 150–350 triangles for the rack and bundles.

PROP-004 — Apothecary cabinet  
A shallow wall shelf with drawers, jars, folded paper packets, and one missing space. Use a single shared jar set and color variants. Gameplay: searchable clue storage. Target: 300–650 triangles.

PROP-005 — Court ledger and wax seal  
A heavy book with a simple readable cover mark, thick page block, red wax seal, and one loose page. Gameplay: inventory evidence and a source for testimony contradictions. Target: 80–180 triangles.

PROP-006 — Thread-bound poppet  
A palm-sized cloth figure, rough twine, and a small attached paper tag. Avoid gore; make the unease come from the familiar stitching and a thread leading out of frame. Gameplay: evidence object, not a combat item. Target: 80–160 triangles.

PROP-007 — Witness satchel  
A patched leather or canvas bag with a buckle, folded paper, and a hidden inner pocket. Gameplay: searchable container and NPC identity clue. Target: 120–260 triangles.

PROP-008 — Cracked looking glass  
A small wall mirror with darkened silvering and a broken lower corner. Use a non-reflective dark texture rather than real-time reflections. Gameplay: a visual clue appears only from one viewing angle. Target: 100–220 triangles.

PROP-009 — Broken village bell  
A small bell split at its lip, with a short cut rope. Provide wall-hung and fallen versions. Gameplay: sound landmark and evidence of an earlier disturbance. Target: 180–400 triangles.

PROP-010 — Ash bucket and hearth tools  
A dented bucket, poker, tongs, and a cold ash patch. Gameplay: searchable domestic clutter and a way to reveal a hidden token. Target: 100–250 triangles for the set.

PROP-011 — Boundary charm set  
Iron nail, red thread, feather, and a small folded note. Three combinations allow the same set to tell different stories at doors, trees, or graves. Gameplay: environmental storytelling and clue matching. Target: 30–100 triangles per piece.

## D. PEOPLE AND ENCOUNTER ASSETS

CHR-001 — Town constable  
A sturdy, low-detail coat silhouette with a weathered hat, belt, and lantern hook. Build a neutral stance, walk, turn, and stop-to-listen pose first. Gameplay: patrol schedule and town authority. Target: 1,800–2,800 triangles; shared body atlas.

CHR-002 — Herbalist and midwife  
Layered shawl, apron, herb pouch, and one distinct hand gesture. Build a calm idle and a guarded conversation pose. Gameplay: source of practical knowledge whose explanations remain partly uncertain. Target: 1,800–2,800 triangles.

CHR-003 — Accused villager  
A plain, everyday outfit with one personal repair detail—a mismatched sleeve, patched cuff, or worn shoe. Provide two body silhouettes and three colorways without implying that appearance proves guilt. Gameplay: dialogue and testimony. Target: 1,800–2,800 triangles; shared body atlas; facial animation can be minimal.

CRE-001 — Orchard rootling  
A small, hunched creature assembled from roots, dead leaves, and a broken wooden charm. Its silhouette should read as a crouched stump until it moves. Gameplay: one brief forest encounter, with a retreat or distraction option. Target: 700–1,500 triangles; use a small shared atlas.

FX-001 — Whispering window and fog cue  
A dark window plane, a brief silhouette card, and a low fog strip that can be triggered independently. Keep the effect short and localized for Android. Gameplay: points the player toward a clue without adding a full-screen effect.

# AVAILABLE 3D MODEL DROP

# The first model batch contains 16 original GLB models, each exported as a separate ground-origin mesh with simple flat-color materials. The Blender source scene holds the editable models in a preview grid; the camera, ground, and lights are marked preview-only.

# 

# Architecture: SAL\_Meetinghouse; SAL\_Tavern\_GeneralStore.

# Cemetery: SAL\_Cemetery\_Gate; SAL\_GraveMarker\_Cracked; SAL\_GraveMarker\_Leaning; SAL\_GraveMarker\_Tablet.

# Props: SAL\_Stocks\_Frame; SAL\_OilLantern\_SicklyFlame; SAL\_HandPump\_Trough; SAL\_HerbDryingRack; SAL\_ApothecaryCabinet; SAL\_CourtLedger\_Sealed.

# Forest and environment: SAL\_DeadAppleTree; SAL\_RootStoneShrine; SAL\_FieldstoneWallSegment; SAL\_MarshBoardwalkSegment.

# 

# GLB models folder: [https\://drive.google.com/drive/folders/1NLFTFa3BkF8d-gmQc49vTgXTLWb8835o](https://drive.google.com/drive/folders/1NLFTFa3BkF8d-gmQc49vTgXTLWb8835o)

# Full batch ZIP: [https\://drive.google.com/file/d/1oSWbpAjZxtj2MlHyRdIQG5OjUxwzTcot/view?usp=drivesdk](https://drive.google.com/file/d/1oSWbpAjZxtj2MlHyRdIQG5OjUxwzTcot/view?usp=drivesdk)

# Editable Blender source: [https\://drive.google.com/file/d/1h8-07DxuG\_JDFaF7SdE\_Woh8aAC24W9W/view?usp=drivesdk](https://drive.google.com/file/d/1h8-07DxuG_JDFaF7SdE_Woh8aAC24W9W/view?usp=drivesdk)

# Model inventory: [https\://drive.google.com/file/d/1mC8jByiE\_xOddJ5z7226DjjjlHZZtZOQ/view?usp=drivesdk](https://drive.google.com/file/d/1mC8jByiE_xOddJ5z7226DjjjlHZZtZOQ/view?usp=drivesdk)

# Rendered preview: [https\://drive.google.com/file/d/1EaOc3zUNe7QDeIdH4WzA-y-ygUZvGADM/view?usp=drivesdk](https://drive.google.com/file/d/1EaOc3zUNe7QDeIdH4WzA-y-ygUZvGADM/view?usp=drivesdk)

# 

# NEXT PLAYABLE SLICE

The first mesh drop already covers the meetinghouse, tavern, cemetery gate and markers, stocks, lantern, hand pump, herb rack, cabinet, ledger, dead apple tree, root shrine, fieldstone wall, and marsh boardwalk. To complete the slice, build trail/fence variants plus CHR-001, CHR-002, and CRE-001. Connect the meetinghouse square to the cemetery gate and orchard path.

# REFERENCE CONCEPT SHEET

Salem\_Original\_Asset\_Concept\_Sheet\_001.png  
[https\://drive.google.com/file/d/13a5m3-yQ14E9UOqofjJCyloMHpYNokE4/view?usp=drivesdk](https://drive.google.com/file/d/13a5m3-yQ14E9UOqofjJCyloMHpYNokE4/view?usp=drivesdk)

# MODEL DEVELOPMENT NEXT

Continue with modular trail/fence pieces and the three character/creature models. Then profile the GLBs in the chosen Android engine, lock scale and collision rules, and refine materials or texture atlases against the actual in-game camera.