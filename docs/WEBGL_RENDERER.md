# Salem WebGL renderer

The project has two browser routes: the original Canvas 2D fallback at the Site root and a separate Three.js/WebGL 2 renderer at `/3d/`. The 3D route uses the Salem 3D Walk archive and the repository's shared `dist/data/salem/` map cells. It is a browser renderer; it does not decide the eventual native Android/PC runtime.

## Geometry and style

The renderer streams GIS cells and builds cell-level meshes for building shells and roofs, streets and sidewalks, parks, mapped trees, and a simple player figure. Small procedural textures, mipmapping, hemisphere/directional lighting, fog, day/night palette, and low/medium/high quality presets aim for an early-2000s console look. Low is the mobile floor: one ring of 256 m cells, pixel ratio 1, no MSAA or real-time shadows. Adaptive rendering lowers pixel resolution if frame rate remains low.

The Salem snapshot has 11,474 building roofprints, 2,340 road features, 5,497 mapped tree points, 45 park/open-space polygons, and 310 cells. It uses EPSG:26986 with one metre per world unit. Roofprints, roads, parks, and tree points are mapped data; building heights, roof forms, façade colors, window placement, and some tree dimensions are estimates. These meshes are not surveyed building models or verified interiors.

## Live renderer counters

The lower-left HUD reports the latest frame's submitted triangle count and draw-call count, alongside buildings, loaded cells, FPS, and adaptive resolution. The triangle/draw-call totals come from Three.js `renderer.info.render`. They help compare relative scene cost as the player moves, but they are not unique per-building polygon counts and do not remove occluded geometry from the totals.

## Local preview and publishing

Serve the repository root over HTTP and open `http://localhost:8000/dist/3d/`; ES modules and GIS JSON requests need HTTP. No compile step or Three.js CDN is required. The published Site has an owner-only `/3d/` route. A pull request must be reviewed before the next Site-mirror sync and private deployment.

## Review still needed

The HUD change is proposed in [PR #14](https://github.com/pagesofthetome-art/Salem-Witch-Game/pull/14). No browser smoke test, visual review, or target-device profile was run for it. Check the route on Android and desktop: movement, collision, cell loading, camera, touch input, Salem alignment, and HUD behavior. Record device, browser, quality preset, resolution, FPS, triangles, and draw calls before tuning budgets or claiming console-equivalent performance.
