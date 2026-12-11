import {
  TREE_SPECIES_CATALOG_V7,
  TREE_MODEL_VARIANTS_V7,
  buildTreePrototypeV7,
  resolveTreeAssetV7,
  selectTreeLodV7,
  setTreePrototypeCacheLimitV7,
  treePrototypeCacheStatsV7,
  clearTreePrototypeCacheV7
} from "../tree-detail-v7.js";

const levels = ["hero", "near", "mid", "far"];
const ceilings = { hero: 150000, near: 15000, mid: 2000, far: 200 };
const maxima = Object.fromEntries(levels.map(level => [level, { triangles: 0, branchTriangles: 0, foliageTriangles: 0, species: null, architecture: null, variant: null, bytes: 0 }]));
const qualityMinima = Object.fromEntries(["near", "mid"].map(level => [level, {
  foliageShare: { value: 1, species: null, architecture: null, variant: null },
  leafCards: { value: Infinity, species: null, architecture: null, variant: null }
}]));
const unique = new Map();
const cacheLimit = 96;
let requests = 0, peakCacheEntries = 0, peakCacheBytes = 0;
setTreePrototypeCacheLimitV7(cacheLimit);

function geometryBytes(geometry) {
  let bytes = 0;
  const vertexCount=geometry.attributes.position?.count;
  if(!Number.isInteger(vertexCount))throw new Error("prototype has no valid position attribute");
  for (const attribute of Object.values(geometry.attributes)) {
    if (!ArrayBuffer.isView(attribute.array)) throw new Error("non-typed vertex data");
    if(attribute.count!==vertexCount)throw new Error(`attribute ${attribute.name||"?"} has ${attribute.count} values for ${vertexCount} vertices`);
    bytes += attribute.array.byteLength;
  }
  if (geometry.index) {
    const array = geometry.index.array, vertexCount = geometry.attributes.position.count;
    if (!ArrayBuffer.isView(array)) throw new Error("non-typed index data");
    const expected = vertexCount <= 65536 ? Uint16Array : Uint32Array;
    if (!(array instanceof expected)) throw new Error(`expected ${expected.name} for ${vertexCount} vertices, got ${array.constructor.name}`);
    for (const index of array) if (index >= vertexCount) throw new Error(`index ${index} exceeds vertex count ${vertexCount}`);
    bytes += array.byteLength;
  }
  return bytes;
}

for (const profile of TREE_SPECIES_CATALOG_V7) {
  for (let variant = 0; variant < TREE_MODEL_VARIANTS_V7.length; variant++) {
    for (const level of levels) {
      requests++;
      const prototype = buildTreePrototypeV7(profile, variant, level);
      if (!prototype) throw new Error(`failed to build ${profile.key}/${variant}/${level}`);
      const geometries = [prototype.branches, prototype.foliage, prototype.impostor].filter(Boolean);
      let bytes = 0;
      for (const geometry of geometries) bytes += geometryBytes(geometry);
      const key = prototype.sharingKey;
      if (!unique.has(key)) unique.set(key, { bytes, triangles: prototype.triangleCount, architecture: profile.architecture, leafFamily: profile.leafFamily });
      const current = maxima[level];
      if (prototype.triangleCount > current.triangles) {
        maxima[level] = { triangles: prototype.triangleCount, branchTriangles: prototype.branchTriangles, foliageTriangles: prototype.foliageTriangles, species: profile.key, architecture: profile.architecture, variant, bytes };
      }
      if (level === "near" || level === "mid") {
        const foliageShare = prototype.triangleCount ? prototype.foliageTriangles / prototype.triangleCount : 0;
        const leafCards = prototype.foliageTriangles / 2;
        if (foliageShare < qualityMinima[level].foliageShare.value) qualityMinima[level].foliageShare = { value: foliageShare, species: profile.key, architecture: profile.architecture, variant };
        if (leafCards < qualityMinima[level].leafCards.value) qualityMinima[level].leafCards = { value: leafCards, species: profile.key, architecture: profile.architecture, variant };
      }
      const stats = treePrototypeCacheStatsV7();
      peakCacheEntries = Math.max(peakCacheEntries, stats.entries);
      peakCacheBytes = Math.max(peakCacheBytes, stats.bytes);
    }
  }
}

const resolvedSpecies = TREE_SPECIES_CATALOG_V7.filter(profile =>
  resolveTreeAssetV7({ common_name: profile.commonName, id: profile.key }).key === profile.key
).length;
const lodThresholds = {
  at25m: selectTreeLodV7(25), at25_1m: selectTreeLodV7(25.1),
  at100m: selectTreeLodV7(100), at100_1m: selectTreeLodV7(100.1)
};
const uniqueBytes = [...unique.values()].reduce((sum, item) => sum + item.bytes, 0);
const report = {
  species: TREE_SPECIES_CATALOG_V7.length,
  variantsPerSpecies: TREE_MODEL_VARIANTS_V7.length,
  levels,
  prototypeRequests: requests,
  uniquePrototypeKeys: unique.size,
  uniquePrototypeGeometryBytes: uniqueBytes,
  cache: { configuredLimit: cacheLimit, peakEntries: peakCacheEntries, peakGeometryBytes: peakCacheBytes },
  resolvedSpecies,
  lodThresholds,
  maxima,
  qualityMinima,
  targetsPass: maxima.hero.triangles <= ceilings.hero && maxima.near.triangles <= ceilings.near && maxima.mid.triangles <= ceilings.mid && maxima.far.triangles <= ceilings.far && qualityMinima.near.foliageShare.value >= 0.60 && qualityMinima.mid.foliageShare.value >= 0.60 && qualityMinima.mid.leafCards.value >= 400
};
console.log(JSON.stringify(report, null, 2));
clearTreePrototypeCacheV7();
if (resolvedSpecies !== TREE_SPECIES_CATALOG_V7.length || !report.targetsPass) process.exitCode = 1;
