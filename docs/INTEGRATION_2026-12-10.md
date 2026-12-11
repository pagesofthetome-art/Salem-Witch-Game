# Combined build: road surfaces, frontages and characters (2026-12-10)

PRs #16 (`ai/road-surfaces`), #17 (`ai/building-frontages`) and #18 (`ai/characters-integration`) were merged, in that order, onto `claude/eager-bardeen-dom8s4`. That branch already held the docs update from PR #15, so PR #15 now delivers all three to `main`.

## Review

- **Ownership.** Each branch changed only the files its brief assigned. The shared task board was the only conflict.
- **Licences and names.** The character GLB (Quaternius Universal Animation Library, CC0) ships with its licence text. The frontage textures are drawn in code at runtime, and the frontage evidence index holds Drive media IDs, not image bytes. No business names or logos.
- **Scope.** No SSR, composer, second three.js or WebGPU. Player customization, named NPCs and schedules are not included.

## Fix made during integration

- `meshes.js`, `addLamps`: PR #16 passed the road tangent `[tx, tz]` to `lightPool` from outside the loop that defines it. Every cell with street lamps threw `ReferenceError: tx is not defined`, so the map failed to load. Each lamp spot now carries its own tangent. PR #16 had not been run in a browser; this was the first runtime test.

## Tests run on the combined build

Headless Chromium with SwiftShader software WebGL. Frame rates in this setup are capped at about 20 fps and say nothing about phones.

- Web build and single-file build: 49 cells, no console errors. The single file is 14.8 MB and embeds the character GLB through `assetURL()`.
- Surfaces: 48 cells each carry separate `asphalt`, `roadEdge`, `curb` and `sidewalk` meshes with stable IDs.
- Frontages: source IDs 4779, 4576, 2189 and 7641 build; 6 frontage meshes in the default view.
- Characters: pedestrians reach 22 at High. In first person the player view is unchanged. In third person the rigged mannequin walks with the player.
- Phone controls (Pixel 7 landscape emulation): the rotate prompt, 8-way stick, camera drag and sprint all work. Sprint covers 3.7 m in 1.5 s and switches off after 1.2 s idle.
- Screenshots: Essex St at noon, in rain at dusk and in rain at night. Dry asphalt reads matte. Wet asphalt is darker with soft lamp pools. Curbs and sidewalks are not glossy.

### Cost at the default spawn, same camera

| Build | Quality | Triangles | Draw calls | Shader programs | Textures |
|---|---|---|---|---|---|
| `main` (`ed51e86`) | Low | 175,946 | 68 | 11 | 19 |
| combined | Low | 190,524 | 86 | 17 | 23 |
| `main` (`ed51e86`) | High | 869,229 | 196 | 18 | 22 |
| combined | High | 884,273 | 243 | 26 | 50 |

The extra draw calls are the agreed road-surface split (up to two per cell) plus pedestrians. Low is 8% more triangles, mostly from the 10 pedestrians.

## Follow-ups

- **AI 1, renderer & weather.**
  - Run your next change in a browser before handing it back.
  - `registerLight` toggles `light.visible` on schedules. A change in the visible light count recompiles every lit material, which is likely to hitch on phones at dusk. Keep the light count constant (set intensity to 0 instead) before anything registers lights.
- **AI 2, characters & environment.** Lane 4 (street trees through `trees.js`) is next.
- **AI 3, urban assets.**
  - The four frontage buildings stay dark at night, while the procedural buildings light their windows. Add glow maps the way `square.js` does (day/glow canvas pairs, emissive set by `sky.js`).
  - Candidates 1498, 3171 and 7800 are still pending evidence.
- **Owner.** Check on the Galaxy S25: Essex St frontages; wet roads at dusk and night; pedestrians never in the road; stick and sprint feel.
