// Generic-building kit hook (owner: the urban assets / frontages lane, AI3).
// meshes.js asks this kit first for every mapped footprint that is not a square.js building or a
// frontages.js frontage. Return a collider to say "this kit built it"; return null to keep the built-in
// walls + roof (the default).
//
//   b     { id, ring, area, h, floors, measured, box }: footprint ring in metres (x east, z = -north)
//   H     terrain height sampler H(x, z)
//   mats  the city materials; mats.bk is what makeBuildingMaterials returned (null by default)
//   geo   { walls, bricks, roofs }: the cell's shared Geo batches (vertex colour + facade/brick/roof maps).
//         Prefer adding to these, or to your own few batched Geo objects, over one mesh per building.
//   ctx   { rand, gx, gy, quality }: rand() is a seeded 0..1 generator for this footprint
//
// Collider: { ring, box, top, base }, as the built-in path returns.
// New materials: build them in makeBuildingMaterials and register them for wet/snow/night with
// mats.ground.userData.salemSky?.register(mat, snowK, wetK, profileId) when the sky exists.
export function makeBuildingMaterials(anisotropy) {
  return null;
}
export function buildGenericBuilding(b, H, mats, geo, ctx) {
  return null;
}
