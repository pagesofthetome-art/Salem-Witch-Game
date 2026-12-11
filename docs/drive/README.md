# Docs copied from the Salem Google Drive workspace

Copied on 2026-12-11 from the "Salem Witch Game" Drive folder so collaborators can read them without Drive access. Google Docs were exported to Markdown. Drive stays the original; if a file here and in Drive differ, Drive wins until this copy is refreshed.

| Folder | What it holds |
|---|---|
| `handoff/` | AI onboarding and handoff guides (engineering guide, Site handoff, playable-copy handoff, start-here notes) |
| `worklogs/` | The live work logs and changelog |
| `specs/` | Worldspace spec, city-map readme, street-reference pipeline, asset brief and triage notes, building-shell readmes |
| `commit-notes/` | Dated `COMMIT_*` notes recorded in Drive for each playable-copy change on 2026-12-09 |

Related copies elsewhere in the repo:

- `data/map/`: street address index, street photo queue, street photo reference module (JSON), map layer index, asset use catalog and index templates
- `data/buildings/`: 500 building-shell inventory and the Batch 001 model inventory
- `tools/drive/`: Python generators and the street-reference pipeline script from Drive

Not copied (kept in Drive and on the Shadow PC only):

- Photos (about 950 street and camera photos, several GB).
- 3D model packs: the 500 building-shell `.glb` files, `tree_pack_1.1`, `retro_nature_pack`, `Roads.dae`, `Trees.dae`, and the Quaternius and Stylized Nature packs. Most are third-party downloads whose license isn't recorded next to them (the one CC0 `legalcode.txt` in Drive sits in a separate folder), so they stay out of this public repo until each pack's license is confirmed. Once confirmed, add them under `assets/` with Git LFS.
- The `CHIMERA_*` handoff zips and other zips and .rar archives (over 3 GB).
- Older HTML/JS playable snapshots that the code in `dist/` supersedes.
