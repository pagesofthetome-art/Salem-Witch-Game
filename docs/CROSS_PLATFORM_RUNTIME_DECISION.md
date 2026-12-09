# Android and desktop runtime decision

Status: open. No native Android APK or desktop PC build has been produced yet.

The current `dist/` prototype is browser-playable and useful for map, scale, and visual iteration. Its renderer is Canvas 2D perspective drawing; it is not a fully meshed 3D game. The owner-only preview is not an Android/PC release.

Before multiple AI workers write engine-specific systems, settle one runtime decision. Compare candidate engines against these project needs:

- Android touch controls and a practical APK export path.
- Windows PC input and packaging, with room for Linux later.
- A genuinely 3D, walkable low-poly scene with collision, navigation, streaming, lighting, and interiors.
- Source-controlled project files that several contributors can edit in isolated branches.
- Runtime performance for a city-scale map on mid-range Android hardware.
- Import of modular 3D assets and reusable building/interior kits.
- A custom Salem RPG layer for dialogue, quests, schedules, inventory, and witchcraft systems.

Keep the Salem map and game-content schemas independent of the engine while that decision is pending. Once selected, create one small vertical slice: one mapped block, one modular building with a room, one NPC with a schedule, Android controls, and a desktop input path. Validate that slice before parallelizing larger engine systems.

The intended direction is a custom-built RPG layer and game rules on a maintained cross-platform runtime, rather than immediately attempting to write an entire renderer, physics stack, Android packaging system, and editor from scratch. Treat the runtime choice as a project decision to be documented and reviewed before engine-dependent code is added.
