# dist/3d/assets/

Binary assets for the 3D route: GLB models, PNG/JPG/WebP textures.

- Load every file through `assetURL(path)` from `../assets.js`, e.g. `new GLTFLoader().loadAsync(assetURL("characters/UAL1_Core4.glb"))` or `new THREE.TextureLoader().load(assetURL("tex/brick_base.jpg"))`.
- `tools/build_single_file.py` embeds everything here (`.glb .gltf .bin .png .jpg .jpeg .webp .ktx2 .json`) in the single-file copy automatically. Nobody needs to edit the tool for a new asset.
- Put a licence or provenance file next to anything not made from scratch. The repository is public: only original work or CC0/permissive files whose licence allows redistribution.
- One folder per lane: `characters/` (AI 2), `trees/` (AI 2), `tex/` (AI 3).
