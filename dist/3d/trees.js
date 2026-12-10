// Street-tree kit hook (owner: the characters & environment lane).
// meshes.js calls buildTreeKit for every cell before its built-in instanced cone trees. Return true when
// this kit has added the cell's trees to `group`; return false to keep the built-in trees (the default,
// and what Low quality should keep).
//
//   trees    [{ id, x, z, k?, y?, c? }]: street-tree layer points plus square.js extras
//            (k = scale, y = height offset, c = colour hint)
//   H        terrain height sampler H(x, z)
//   mats     the city materials (mats.trees is the current tree material)
//   opts     { stride, sea, quality } as passed to buildCell
// Trees with k > 0.6 already become trunk colliders in meshes.js; keep that list unchanged.
export function buildTreeKit(group, trees, H, mats, opts) {
  return false;
}
