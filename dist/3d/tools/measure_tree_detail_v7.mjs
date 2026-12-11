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

const levels = ["near", "mid", "far"];
const maxima = Object.fromEntries(levels.map(level => [level, { triangles: 0, species: null, architecture: null, variant: null, bytes: 0 }]));
const unique = new Map();
const cacheLimit = 96;
let requests = 0, peakCacheEntries = 0, peakCacheBytes = 0;
setTreePrototypeCacheLimitV7(cacheLimit);

function geometryBytes(geometry) {
  let bytes = 0;
  for (const attribute of Object.values(geometry.attributes)) {
    if (!ArrayBuffer.isView(attribute.array)) throw new Error("non-typed vertex data");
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
        maxima[level] = { triangles: prototype.triangleCount, species: profile.key, architecture: profile.architecture, variant, bytes };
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
  targetsPass: maxima.near.triangles <= 15000 && maxima.mid.triangles <= 2000 && maxima.far.triangles <= 200
};
console.log(JSON.stringify(report, null, 2));
clearTreePrototypeCacheV7();
if (resolvedSpecies !== TREE_SPECIES_CATALOG_V7.length || !report.targetsPass) process.exitCode = 1;
