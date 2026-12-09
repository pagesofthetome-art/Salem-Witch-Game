# Salem Witch Game status

Updated: 2026-12-09

## Canonical source

- GitHub source of truth: https://github.com/pagesofthetome-art/Salem-Witch-Game, branch `main`.
- Project activity log: https://docs.google.com/document/d/1wkB1xvrpp4aet857iBmUL3eXTJgqgSFg/edit.
- Current Drive archive: [Salem 3D Walk playable ZIP](https://drive.google.com/file/d/1uxRYRJHCRIsL0pxnmFFlztaBYF0T8tsG/view), SHA-256 `ea41911dd4e0b2a0cbbca8cb0f4fa8d4b09551d607332abe9c887eac6ac9d769`.

## Published previews

- Site: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/
- 3D WebGL route: https://salem-site-atlas-game.mailyisthebest.chatgpt.site/3d/
- Published Site version: 6, deployed successfully from Site-mirror commit `f34c1f3438aff590a8e9946bb4f91783f4f353f3`.
- GitHub renderer integration: commit `52000211c2d7b762dc307d887cc139f094ef88f6`, PR #12.
- Site project ID: `appgprj_6b199f801d4c8191aa5a0b75b81dc995`. Keep the existing custom owner-only access policy.

## Current build scope

The root route preserves the Canvas 2D prototype. The new `/3d/` route uses Three.js meshes, procedural tiled materials, Salem cell streaming, keyboard/mouse/touch controls, collision, first/third-person cameras, day/night, and graphics presets. The renderer is browser-playable on Android and desktop browsers; it is not a native APK or Windows executable.

The 3D route reads the existing Salem GIS cell dataset in `dist/data/salem/`. Footprints, road features, trees, parks, and municipal boundary come from public GIS layers. Building heights, roof forms, façades, windows, and tree forms remain estimates. The preview has no verified per-building 3D survey or complete interiors.

A follow-up branch adds live submitted-triangle and draw-call counts to the lower-left 3D HUD. The counters are renderer-wide frame totals, not per-building polygon counts. The HUD change has not yet been published to the Site.

## Parallel AI coordination

Use `AI_TASK_BOARD.md` and GitHub Issues with isolated branches and PRs. PR #12 integrated the renderer core. PR #10 remains open in a dirty merge state with 609 changed files, including a terrain-data expansion; review that separately before merging.

## Next work

1. Review the 3D route on Android and desktop, then tune mobile frame time and controls.
2. Review PR #10 terrain data in a bounded change set.
3. Continue the GIS coverage audit (#5), asset provenance catalog (#2), platform decision (#3), and engine-neutral NPC/RPG contract (#4).
