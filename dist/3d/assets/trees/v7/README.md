# Salem Tree Detail V7 Assets

This package provides compact foliage cards and far silhouettes for the Salem 3D renderer. The atlas contract is in `dist/3d/tree-detail-v7.js`; this directory contains only raster assets, provenance, and licensing.

## Contents

- Eight 768×768 RGBA foliage color atlases: palmate, lobed, compound, oval, heart, needle, fan, and narrow.
- Eight matching 512×512 tangent-space normal atlases.
- Eight matching 256×256 foliage transmission atlases, consumed by the V7 back-light scattering shader.
- Five 512×256 RGBA eight-view impostor atlases, each arranged as 4 columns × 2 rows.

The three mesh-derived leaf families and five impostors were rendered from the Salem project's offline hero specimens. Those source GLBs are intentionally not included in the game repository. Compound, heart, needle, fan, and narrow cards are original procedural atlas art; they are not claimed to be scans or exact leaf photographs. Atlas colors are deliberately subdued for the overcast, weathered Salem art direction.

See `manifest.json` for per-file dimensions, byte size, SHA-256, and specimen mapping.
