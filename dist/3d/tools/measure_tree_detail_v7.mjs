import {
  TREE_SPECIES_CATALOG_V7,
  TREE_MODEL_VARIANTS_V7,
  buildTreePrototypeV7,
  resolveTreeAssetV7,
  selectTreeLodV7
} from "../tree-detail-v7.js";

const architectures = [...new Set(TREE_SPECIES_CATALOG_V7.map(profile => profile.architecture))];
const levels = ["near", "mid", "far"];
const maxima = Object.fromEntries(levels.map(level => [level, { triangles: 0, architecture: null, variant: null, attributeBytes: 0 }]));
let profileVariantCount = 0;
for (const architecture of architectures) {
  const profile = TREE_SPECIES_CATALOG_V7.find(candidate => candidate.architecture === architecture);
  for (let variant = 0; variant < TREE_MODEL_VARIANTS_V7.length; variant++) {
    profileVariantCount++;
    for (const level of levels) {
      const prototype = buildTreePrototypeV7(profile, variant, level);
      const geometries = [prototype.branches, prototype.foliage, prototype.impostor].filter(Boolean);
      let attributeBytes = 0;
      for (const geometry of geometries) {
        for (const attribute of Object.values(geometry.attributes)) {
          if (!ArrayBuffer.isView(attribute.array)) throw new Error(`${profile.key}/${variant}/${level}: non-typed vertex data`);
          attributeBytes += attribute.array.byteLength;
        }
        if (geometry.index) {
          if (!ArrayBuffer.isView(geometry.index.array)) throw new Error(`${profile.key}/${variant}/${level}: non-typed index data`);
          let maxIndex = 0;
          for (const index of geometry.index.array) maxIndex = Math.max(maxIndex, index);
          if (maxIndex >= geometry.attributes.position.count) throw new Error(`${profile.key}/${variant}/${level}: index ${maxIndex} exceeds vertex count`);
          attributeBytes += geometry.index.array.byteLength;
        }
      }
      if (prototype.triangleCount > maxima[level].triangles) {
        maxima[level] = { triangles: prototype.triangleCount, architecture, variant, attributeBytes };
      }
    }
  }
}
const resolvedSpecies = TREE_SPECIES_CATALOG_V7.filter(profile =>
  resolveTreeAssetV7({ common_name: profile.commonName, id: profile.key }).key === profile.key
).length;
const lodThresholds = {
  at25m: selectTreeLodV7(25),
  at25_1m: selectTreeLodV7(25.1),
  at100m: selectTreeLodV7(100),
  at100_1m: selectTreeLodV7(100.1)
};
const report = {
  species: TREE_SPECIES_CATALOG_V7.length,
  variantsPerSpecies: TREE_MODEL_VARIANTS_V7.length,
  architectures: architectures.length,
  architectureVariantPairs: profileVariantCount,
  resolvedSpecies,
  lodThresholds,
  maxima,
  targetsPass: maxima.near.triangles <= 15000 && maxima.mid.triangles <= 2000 && maxima.far.triangles <= 200
};
console.log(JSON.stringify(report, null, 2));
if (resolvedSpecies !== TREE_SPECIES_CATALOG_V7.length || !report.targetsPass) process.exitCode = 1;
