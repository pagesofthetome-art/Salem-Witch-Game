# Salem World-First Design Philosophy

**Status:** Owner-directed planning baseline, prepared 2026-12-11. This records the project direction and the newly agreed tree/physics rule. It does not claim that the proposed systems are implemented.

## Project purpose

Build a walkable, geographically grounded, one-to-one-scale Salem world as the lasting platform. Gameplay modes are optional systems layered onto that shared world. The same streets, buildings, objects, weather, and persistent world state should support later modes such as a student game, skating, exploration, scavenging, or narrative play without rebuilding Salem for each mode.

This is a long-term direction. The current prototype and its mapped-city milestone remain the foundation; the full simulation is not expected to arrive in one step.

## Design principles

### 1. Salem is the shared world, not a backdrop

Maintain real-world scale and coordinate consistency. The current 3D data uses one game unit per metre and streams mapped Salem data in 256-metre cells. Streets, terrain, building footprints, parks, trees, and water provide the geographic structure. Interiors, clutter, and interactions extend that structure.

World and mode systems stay separate. A mode may add controls, rules, missions, loot, characters, or UI, but should use the same world and object catalog.

### 2. Mark what is known and what is estimated

Keep measured, recorded, inferred, and artist-authored data distinguishable. Visual reviews should compare exteriors with available reference images and record uncertainty instead of presenting estimates as surveys. Asset records should retain source, license or reuse basis, and review notes.

### 3. Keep high-fidelity source assets; stream the world

Do not impose an arbitrary small total asset-library size as the primary quality limit. Keep detailed source assets and textures. Control runtime work with cell streaming, level of detail, texture and geometry quality profiles, and selective loading. Near objects can receive full detail; distant views should use convincing simplified forms. Build PC and mobile profiles from the same authored world where practical.

The 256-metre GIS cells are the current source-data unit. The high-detail physics area can be smaller than a rendered cell; loading a cell must not mean simulating every object in it at full precision.

### 4. The environment has persistent state

Time, season, sunlight, weather, wind, wetness, snow, water, fire, damage, and debris are shared world systems. A surface that gets wet should visibly become wet; burning should leave char and damage; breaking or cutting should affect geometry, materials, collision, and debris where the object supports it.

Save important changes by stable object and cell identifiers. When a cell unloads, retain meaningful changes such as a cut tree, a fire-damaged wall, a broken window, or an unusually large pile of debris. Reconstruct ordinary seasonal and weather effects from world time and stable procedural seeds instead of saving every temporary pose.

### 5. Objects are authored for interaction

Maintain a reusable asset catalog. Each interactive object should have a stable ID, type, scale, placement rules, material, collision profile, LODs, interaction affordances, and relevant state behavior. Building and room types can provide context for object placement and loot tables. Decorative assets can remain noninteractive when interaction adds no value.

### 6. Physics is active where it matters

All objects should have a defined relationship to forces and collision, but the entire city does not need a full rigid-body simulation running at every frame. Use detailed, force-responsive simulation in the active area around the player. Sleeping objects remain still until a force or interaction wakes them. Far and unloaded cells use simplified, deterministic state and restore saved changes when loaded.

This supports a rich local simulation without treating the whole city as if every object were constantly moving.

## Tree, branch, and leaf rule

Trees should retain species-specific structure and the detailed branch forms the owner has preferred in recent previews.

- Trunks and roots remain anchored and mostly static, with only subtle movement where appropriate.
- Branches form a hierarchical structure. Wind can flex branch segments through a constrained or spring-like response; the entire rooted tree should not behave like an unconstrained rigid body.
- Every leaf remains an individually addressable mesh attached to a branch. Attached leaves inherit branch motion and may receive light wind response, but do not run an individual rigid-body simulation while attached.
- When a leaf sheds or is knocked free, it becomes an individual physics object. It can tumble, collide with the ground, settle, and remain as visible litter. A settled leaf can sleep and wake again if wind or an interaction moves it.
- Reuse leaf textures or texture atlases across individual leaf meshes; unique geometry and identity do not require a separate image file for every leaf.
- For off-screen or unloaded cells, derive canopy retention and leaf-litter distribution from season, species, tree ID, weather history, and a stable seed. On loading the cell, show the appropriate seasonal tree and ground state without simulating every off-screen leaf.
- Wind or another force can change local branches and loose leaves. Without a meaningful force, inactive trees and settled leaves should remain stable.

This rule preserves individually modeled leaves while reserving full leaf physics for leaves that have actually detached.

## Destruction, water, and material response

Represent damage as persistent object state, not only a temporary visual effect. Small impacts can add cracks, marks, wetness, or burn layers. Supported breakable objects can change collision and produce debris. Major structural destruction should use authored break sections or replacement states rather than trying to fracture every building into arbitrary fragments.

Water and weather should affect visible surfaces and local ground state. Puddles, runoff, wet pavement, leaf drift, and snow accumulation can begin with bounded local simulation and preserve their results across cell unloading.

## Runtime and preview workspace

The shared GitHub repository, [pagesofthetome-art/Salem-Witch-Game](https://github.com/pagesofthetome-art/Salem-Witch-Game), on **main** is the source of truth. Follow the repository's branch and pull-request workflow; do not use the packaged executable or a separate Shadow PC folder as the master source.

For the always-available visual workbench, use a persistent checkout of the repository on the Shadow PC and serve its static files locally. Keep the Three.js preview at `/3d/` open in a browser window so the player can inspect the same source tree being edited. The repository currently has no build step, so a local static server and browser reload are the simplest first version. A small start/stop launcher and safe file-change reload can be added after this plan is reviewed.

Keep the existing owner-only published Site as the stable reference. Its root route is the Canvas fallback; `/3d/` is the WebGL renderer. Publish only reviewed source, and preserve the owner's access setting. Treat each Windows executable as a packaged build tied to a specific source commit; the uploaded EXE has been confirmed by the owner to run, but its source commit is not yet recorded in the repository.

Incoming helper work should be reconciled against the current main branch, reviewed in a focused branch and pull request, and then previewed from the same workbench. Before merging, record what changed, data provenance, visual review, runtime impact, and whether the change follows this philosophy.

## Current baseline and limits

- The repository's current main branch contains a Canvas route and a separate Three.js WebGL route. The WebGL route already streams 256-metre GIS cells and includes time, day/night, weather, and quality profiles.
- The current tree renderer merges geometry for rendering; the V6 tree handoff's five hero GLBs each contain one mesh, with foliage merged. Its branch/root interaction manifest is preparation metadata. Neither currently implements leaf shedding, branch physics, or persistent litter.
- The building-attributes handoff contains useful measured LiDAR data and explicit provenance, alongside roof and wall estimates that still require visual review. Reconcile that handoff with the current main branch before integrating its patch.
- Physics, destruction, detailed interiors, movable water, and modular gameplay modes are goals for future development, not current prototype capabilities.

## Suggested sequence

1. Keep the reviewed GitHub source and a local reloadable `/3d/` preview connected.
2. Agree on stable IDs and data contracts for cells, buildings, trees, materials, and interactive objects.
3. Build a small, visually reviewed Salem slice to validate scale, lighting, weather, collision, and asset quality.
4. Add persistent world-state behaviors for wetness, leaf litter, breakage, fire, and object interaction.
5. Expand detailed assets and simulation by streamed cell and quality tier.
6. Add gameplay modes as optional modules after the shared world contracts are stable.

This sequence is a planning guide, not an assignment list. No helper tasks are assigned by this document.
