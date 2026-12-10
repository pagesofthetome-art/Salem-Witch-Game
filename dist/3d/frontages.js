// Salem frontages: hand-built buildings keyed by GIS footprint source ID (owner: the urban-asset lane).
// meshes.js asks this module about every footprint after square.js has had its turn, so a new building
// never needs an edit to meshes.js or square.js. Add an entry to FRONTAGES and, if needed, materials below.
//
//   FRONTAGES[sourceId] = (b, H, M, bag, roofs) => collider | null
//     b      footprint { id, ring:[[x,z]...], box, area, h, ... } in game space (x = east, z = -north)
//     H      terrain height sampler H(x, z)
//     M      this module's materials (makeFrontageMaterials)
//     bag    per-cell accumulator: bag.geo(material, castShadow) returns a Geo to add triangles to;
//            bag.colliders is a list for extra solids (steps, walls) beside the returned building collider
//     roofs  the city's shared roof Geo, if a roof should match the procedural city
//   Return the building's collider { ring, box, top, base } (or any shape main.js accepts), or null to
//   fall back to the procedural building.
import { Geo } from "./meshes.js";

export const FRONTAGES = {};

// Source ID as square.js reads it: the number after the last "-" in the footprint ID.
export const sourceId = b => Number(String(b.id).split("-").pop());

// Materials for frontages. `patches` lists [material, snowK, wetK] for sky.js weather; `tex` is merged
// into the city's texture set for anisotropy and disposal.
export function makeFrontageMaterials(anisotropy = 1) {
  return { tex: {}, patches: [] };
}

// Per cell: null when no registered footprint is in the cell (the common, free path).
export function beginFrontages(cell, H, mats) {
  if (!cell.buildings.some(b => FRONTAGES[sourceId(b)])) return null;
  const geos = new Map(), colliders = [];
  const bag = { colliders, geo(mat, cast = true) { const k = mat.uuid + (cast ? "c" : ""); if (!geos.has(k)) geos.set(k, [new Geo(), mat, cast]); return geos.get(k)[0]; } };
  return {
    colliders,
    building(b, roofs) { const fn = FRONTAGES[sourceId(b)]; return fn ? fn(b, H, mats.fr, bag, roofs) : null; },
    meshes() { return [...geos.values()].filter(([g]) => !g.empty); }
  };
}
