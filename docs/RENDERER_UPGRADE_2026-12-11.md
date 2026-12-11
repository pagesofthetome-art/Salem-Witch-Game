# Renderer upgrade — Ultra tier and photo PBR materials (11 Dec 2026)

Owner request: keep the game in HTML/three.js, make the graphics much better, and upgrade the renderer as far as it will go while it stays smooth on the Galaxy S25.

Branch: `claude/eager-bardeen-dom8s4` (in the combined-build PR #15). Manager-owned files: `dist/3d/post.js`, `dist/3d/pbr.js`, `dist/3d/assets/tex/pbr/`, `tools/pbr_convert.py`.

## What changed

| Tier | Before | Now |
|---|---|---|
| Low | Lambert + canvas textures, fog | Unchanged (the floor) |
| Medium | Lambert + canvas textures | Unchanged, plus the sky environment for the GLB characters |
| High | Lambert + canvas textures, 2048 shadows | **Photo PBR**: ground, road edge, sidewalk, curb, terrain, roofs, both façade sets and the square pavers use MeshStandardMaterial with CC0 colour, normal, roughness and AO maps; the sky environment adds reflections |
| Ultra (new) | — | High plus 4× MSAA (half-float target), GTAO ambient occlusion with denoise, bloom (lamps and windows, stronger at night), 4096 shadows, pixel ratio 2.5, 32 local lights |

### Photo materials (`pbr.js`)
- **Source.** Maps come from ambientCG and are CC0 (`dist/3d/assets/tex/pbr/README.md`).
  - Formats: 1K WebP (grass and granite at 512).
  - Total size: 3.3 MB, or about 4.4 MB inside the single-file build.
  - Each set has three maps: colour, normal, and roughness packed with AO.
- **Roughness.** The maps are remapped to street-weathered values. ambientCG's studio roughness (polished granite 0.02, grass 0.26) turned curbs and lawns into mirrors.
- **Colour.** Tinted sets are stored at a neutral grey mean. Each twin's colour is the old canvas texture's mean divided by the stored mean. The result keeps the round-2 brightness and per-street and per-building palettes, with photo detail on top.
- **Façades.**
  - The window atlas stays: it is rebuilt as an RGBA DataTexture whose alpha marks bare wall.
  - Photographed brick or clapboard is applied in **world space** (along the wall, by height), on wall pixels only. Courses run level across storeys, gables and parapets, with no per-storey seams.
  - Glass gets low roughness, so it reflects the sky.
  - Brick sits halfway between the photo's own red and buff hue and the round-2 palette red.
- **Switching.** On a quality change the twins replace the Lambert materials in place on every built mesh, and in the shared `mats` slots that future cells use. They are registered with `sky.js`, so wet, snow and fog work the same.
- **Sky light.** three.js applies `scene.environmentIntensity`, not the material's `envMapIntensity`, to `scene.environment`. `post.js` sets it to 0.2, so the environment adds reflections and does not act as a second, cooler fill light.

### Geometry
- Pitched and hipped roofs now write metric UVs (6 m per unit, along the ridge and up the slope), as flat roofs already did. Before, every roof stretched one texture tile across its whole surface. This applies on all tiers.

### Fixes inside vendored three.js addons
- `GTAOPass.js` (r180) crashes when given an external depth texture: `normalRenderTarget` is undefined. Three lines are patched and marked `Salem patch`.

## Checks (SwiftShader in Playwright; frame rates there are not meaningful)

| Check | Result |
|---|---|
| Load at High and Ultra | No console errors. 49 cells. |
| Quality cycle Low → Medium → High → Ultra → Low | No errors. The twins swap in and out: 0 / 264 / 336 / 0 PBR meshes. |
| Streaming 500 m away at High | New cells build with the PBR twins. |
| Single-file build at Ultra | Loads with PBR and the post chain on, no errors. 19.2 MB. |
| Clear noon, clear 21:30 and rain 19:14 | All render. At night, bloom halos the lamps and lit shop windows. In rain, wet darkening still applies to the twins. |
| Geometry | Unchanged: High 766k triangles / 249 calls. Shader programs: High 31 (was 29), Ultra 42. |

### Cost notes for the S25
- **Per pixel.** The added cost is MeshStandardMaterial shading plus three extra texture fetches on the city surfaces. Ultra adds MSAA resolve, half-resolution GTAO with denoise, and half-resolution bloom.
- **Texture memory.** The maps upload only when High or Ultra is used: about 120 MB of GPU memory with mipmaps (21 maps at 1K, 3 at 512). Low and Medium never upload them.
- **First load.** About 3.3 MB of WebP decodes during boot, in parallel with the map index.

## Not measured / open
- No on-device frame rate yet. **Owner check:** S25 at High and Ultra, downtown, noon and night.
- AO strength and bloom were tuned on desktop screenshots only.
- The Lambert tar-patch and crack canvas is not carried into the PBR asphalt. The photo set is cleaner; patches could come back as decals.
- **Next lane (meshes and assets):**
  - Tree leaf cards in place of faceted crowns.
  - Vehicle models in place of boxes.
  - Window reveals and cornices as geometry.
  - Street furniture with PBR maps.
