# Android and desktop runtime decision

**Status:** Open. No native Android APK or desktop PC build has been produced.

The private Site has two browser routes: the Canvas 2D prototype at the root and a separate Three.js/WebGL 2 renderer at `/3d/`. The WebGL route uses true depth-tested mesh geometry and shared streamed Salem data. It is a browser renderer, not a completed native Android/PC engine or a packaged APK/EXE.

Before multiple AI workers write engine-specific systems, compare candidate runtimes against:

- Android touch controls and a practical APK export path.
- Windows PC input and packaging, with room for Linux later.
- A walkable 3D scene with collision, navigation, streaming, lighting, and interiors.
- Source-controlled files that contributors can edit on isolated branches.
- City-scale performance on mid-range Android hardware.
- Modular 3D assets and reusable building/interior kits.
- A custom Salem game layer, with authored exploration now and RPG systems in a later phase.

Keep the map and game-content schemas independent of the engine decision. A focused vertical slice should cover one mapped block, one modular building with a room, one NPC schedule, Android controls, and a desktop input path.

Treat the Three.js route as the current browser-renderer candidate. Review it on Android and desktop, check Salem alignment, cell streaming, collision, and touch controls, and profile actual frame rate before deciding whether to maintain it as the target runtime or port the content to a native cross-platform engine.
