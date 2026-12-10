// Street-prop / clutter kit hook (owner: the characters & environment lane, AI2).
// meshes.js calls buildProps once per cell after trees. Add meshes to `group` (instanced or batched;
// a few draw calls per cell at most) and return an array of colliders ([] by default).
//
//   cell  the cell data: roads [{ id, pts, width, sideL, sideR, ... }], buildings, trees, terrain
//   ctx   { H, mats, index, lines, gx, gy, quality, colliders, posts }
//         index.at(x, z) -> 2 carriageway, 1 sidewalk, 0 neither. Props go where it returns 1 (or in
//         plazas), never 2. lines = densified road centrelines. colliders = buildings already placed.
//
// Colliders: building-style { ring, box:[minX,minZ,maxX,maxZ], top, base }, pushed out by the walker.
// Thin posts (hydrants, sign poles, bollards): push [x, z] into ctx.posts instead; they collide like
// tree trunks (radius ~0.5 m) and cost nothing extra.
// Placement must follow street-view / aerial evidence or a stated rule (e.g. hydrant every ~90 m at
// the kerb). Do not place real business names, logos or copied sign artwork.
export function buildProps(group, cell, ctx) {
  return [];
}
