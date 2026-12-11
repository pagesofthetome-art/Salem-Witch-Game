// Salem street-tree kit (AI 2, round 2).
// GIS x/z points and common_name are authoritative. This snapshot has no usable
// canopy-diameter field, so height, crown size, and species family are procedural
// estimates from common_name, street width, sidewalk width, park membership, and id.
// Visual references: Washington St 112 (Drive ID 1HlxlF-RlFDHPl-dWDjVN7qmjS5TH4nUZ,
// high confidence), Holyoke Square 29 Holyoke Sq (1zHuN1wOLx91H_I_1ZPCqrU6TQrZcFsjo,
// high confidence), Barton Square 99 (1m7ojGnKLEaEQZAS4FRHtPbH8eGVmlNzK, high confidence),
// Barton Square 58 (1Z4k41ycT7L7vF7ZIg50krAZHZUowJfny, high confidence), and the Essex/Derby
// aerial (18e-YIZo_8JHn5lKeRCH-YkgbqwQaagw-, medium confidence; checked against the aerial).
// One vertex-colour mesh is merged per cell to preserve the old tree draw-call count.
import * as THREE from "three";
export { TREE_DETAIL_CONTRACT_V7, TREE_SPECIES_CATALOG_V7, TREE_MODEL_VARIANTS_V7, resolveTreeAssetV7, buildTreePrototypeV7, acquireTreePrototypeV7, releaseTreePrototypeV7, setTreePrototypeCacheLimitV7, treePrototypeCacheStatsV7, clearTreePrototypeCacheV7, selectTreeLodV7, treeInstanceMatrixV7, treeInstanceTintV7, createTreeMaterialsV7, setTreeSeasonV7, treeImpostorFrameV7, loadTreeImpostorTextureV7 } from "./tree-detail-v7.js";

const CROWN = {           // summer canopy, within the round-2 palette (#4f6b36-#6f8a4a, slightly wider for ornamentals)
  maple: [0x5a7a3e, 0x648443, 0x6e8a4a],
  vase: [0x587540, 0x618046, 0x6b874c],
  column: [0x4f6b38, 0x587440],
  ornamental: [0x6f8a4a, 0x7a8f52, 0x86905a],
  airy: [0x63803f, 0x6e8a4a, 0x79905a],
  shrub: [0x4e6b37, 0x58733f]
};
const TRUNK = 0x514238;
const TWO_PI = Math.PI * 2;
const ico = new THREE.IcosahedronGeometry(1, 0);
const oct = new THREE.OctahedronGeometry(1, 0);
const trunkGeo = new THREE.CylinderGeometry(0.09, 0.135, 1, 6, 1, false).toNonIndexed();
trunkGeo.translate(0, 0.5, 0);

class Float32Writer {
  constructor(capacity = 16384) { this.data = new Float32Array(capacity); this.length = 0; }
  ensure(count) {
    const needed = this.length + count;
    if (needed <= this.data.length) return;
    let size = this.data.length; while (size < needed) size *= 2;
    const grown = new Float32Array(size); grown.set(this.data); this.data = grown;
  }
  push3(a, b, c) { this.ensure(3); this.data[this.length++] = a; this.data[this.length++] = b; this.data[this.length++] = c; }
  push1(value) { this.ensure(1); this.data[this.length++] = value; }
  finish() { return this.data.subarray(0, this.length); }
}

function hash32(value) {
  let h = 2166136261;
  for (const c of String(value)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  h += h << 13; h ^= h >>> 7; h += h << 3; h ^= h >>> 17; h += h << 5;
  return h >>> 0;
}
function random(seed) {
  let s = seed || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}
function inRing(ring, x, z) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
function insideBuilding(tree, buildings) {
  for (const building of buildings || []) if (inRing(building.ring || [], tree.x, tree.z)) return true;
  return false;
}
function typeFor(tree, randomValue, narrow) {
  const name = String(tree.name || "").toLowerCase();
  const id = String(tree.id || "").toLowerCase();
  if (/^(shrub|hedge)/.test(id)) return "shrub";
  if (/armstrong|columnar|fastigiate/.test(name)) return "column";
  if (/elm|zelkova|ash|linden|basswood/.test(name)) return "vase";
  if (/pear|cherry|dogwood|redbud|crabapple|hawthorn/.test(name)) return "ornamental";
  if (/locust|honey.?locust/.test(name)) return "airy";
  if (/maple|plane|sycamore|oak|beech/.test(name)) return "maple";
  // Unknown species remain deterministic by GIS ID; this is an estimate, not a claim.
  const unknown = narrow ? ["ornamental", "column"] : ["maple", "vase", "ornamental", "airy", "column"];
  return unknown[Math.floor(randomValue * unknown.length)];
}
function nearestSetting(tree, roads) {
  let closest = null, best = Infinity;
  for (const road of roads || []) {
    const pts = road.pts || [];
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1];
      const l2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((tree.x - a[0]) * dx + (tree.z - a[1]) * dz) / l2));
      const px = a[0] + dx * t, pz = a[1] + dz * t, d = Math.hypot(tree.x - px, tree.z - pz);
      if (d < best) {
        const sideRight = (-dz * (tree.x - px) + dx * (tree.z - pz)) > 0;
        closest = { road, distance: d, sidewalk: sideRight ? road.sideR : road.sideL };
        best = d;
      }
    }
  }
  return closest;
}
function isInPark(tree, parks) {
  for (const park of parks || []) for (const ring of park.rings || []) if (inRing(ring, tree.x, tree.z)) return true;
  return false;
}
function profileFor(type, h, radius, rand) {
  const parts = [];
  const leaf = (geometry, x, y, z, sx, sy, sz, tone = 1) => parts.push({ geometry, center: [x, y, z], scale: [sx, sy, sz], tone });
  const trunkH = type === "shrub" ? 0.26 * h : (type === "ornamental" ? 0.50 : 0.58) * h;
  if (type !== "shrub") {
    parts.push({ geometry: trunkGeo, center: [0, 0, 0], scale: [1, trunkH, 1], tone: 0.72, trunk: true });
  }
  if (type === "maple") {
    leaf(ico, 0, 0.72 * h, 0, radius * 0.72, 0.19 * h, radius * 0.72);
    for (const [x, z] of [[-0.55, 0], [0.55, 0], [0, -0.55], [0, 0.55]])
      leaf(oct, x * radius, (0.70 + rand() * 0.09) * h, z * radius, radius * 0.44, h * 0.14, radius * 0.44, 0.88 + rand() * 0.2);
  } else if (type === "vase") {
    leaf(ico, 0, 0.70 * h, 0, radius * 0.58, 0.29 * h, radius * 0.58);
    for (const side of [-1, 1]) leaf(oct, side * radius * 0.42, 0.74 * h, 0, radius * 0.46, h * 0.17, radius * 0.43, 0.88 + rand() * 0.18);
  } else if (type === "column") {
    leaf(ico, 0, 0.71 * h, 0, radius * 0.51, 0.35 * h, radius * 0.51);
    for (const y of [0.55, 0.78]) leaf(oct, (rand() - 0.5) * radius * 0.18, y * h, (rand() - 0.5) * radius * 0.18, radius * 0.48, h * 0.14, radius * 0.48, 0.90 + rand() * 0.16);
  } else if (type === "ornamental") {
    leaf(ico, 0, 0.76 * h, 0, radius * 0.78, 0.20 * h, radius * 0.78);
    for (const [x, z] of [[-0.43, -0.22], [0.38, -0.28], [0.08, 0.45]])
      leaf(oct, x * radius, (0.76 + rand() * 0.08) * h, z * radius, radius * 0.47, h * 0.13, radius * 0.47, 0.90 + rand() * 0.17);
  } else if (type === "airy") {
    leaf(ico, 0, 0.72 * h, 0, radius * 0.68, 0.24 * h, radius * 0.65, 0.92);
    for (const [x, z] of [[-0.5, 0.12], [0.48, -0.18]])
      leaf(oct, x * radius, (0.68 + rand() * 0.12) * h, z * radius, radius * 0.42, h * 0.14, radius * 0.42, 0.82 + rand() * 0.23);
  } else {
    const long = radius * (1.25 + rand() * 0.4);
    leaf(ico, 0, 0.42 * h, 0, long, 0.45 * h, radius * 0.65);
    leaf(oct, -radius * 0.68, 0.48 * h, 0, radius * 0.58, 0.42 * h, radius * 0.56, 0.9);
    leaf(oct, radius * 0.7, 0.43 * h, 0, radius * 0.58, 0.39 * h, radius * 0.55, 0.88);
  }
  return parts;
}

export function buildTreeKit(group, trees, H, mats, opts = {}) {
  if (!trees?.length) return false;
  const cell = opts.cell || {}, roads = cell.roads || [], parks = cell.parks || [];
  if (opts.quality === "low") {
    // buildCell owns this filtered array and immediately uses it for the legacy cone
    // fallback. Drop GIS points inside footprints here so Low keeps its light cones
    // without drawing trunks through mapped buildings.
    if (cell.buildings?.length) {
      for (let i = trees.length - 1; i >= 0; i--) {
        if (insideBuilding(trees[i], cell.buildings)) trees.splice(i, 1);
      }
    }
    return false;
  }
  if (!mats?.trees) return false;
  const position = new Float32Writer(), color = new Float32Writer(), foliage = new Float32Writer(), scratchColor = new THREE.Color();
  let triangles = 0, omittedInFootprint = 0;
  for (const tree of trees) {
    if (insideBuilding(tree, cell.buildings)) { omittedInFootprint++; continue; }
    const r = random(hash32(tree.id)), setting = nearestSetting(tree, roads), park = isInPark(tree, parks);
    const narrow = setting?.sidewalk > 0 && setting.sidewalk < 2.5;
    const type = typeFor(tree, r(), narrow);
    let height = type === "ornamental" ? 4.1 + r() * 1.3 : type === "column" ? 6.5 + r() * 1.6 : 6 + r() * 2.2;
    let radius = type === "column" ? 1.05 + r() * 0.42 : type === "ornamental" ? 1.15 + r() * 0.62 : 1.8 + r() * 0.72;
    const wide = setting && (setting.sidewalk > 3.5 || setting.road.width > 11);
    const size = (narrow ? 0.76 + r() * 0.08 : 0.96 + r() * 0.12) * (park ? 1.14 : wide ? 1.08 : 1) * (tree.k || 1);
    height *= size;
    radius *= size * (setting && setting.road.width < 6.5 ? 0.90 : 1);
    if (type === "shrub") { height = 0.9 + r() * 0.35; radius = 1.25 + r() * 0.75; }
    if (String(tree.id).toLowerCase().startsWith("sqtree")) { height *= 0.74; radius *= 0.8; }
    const parts = profileFor(type, height, radius, r);
    const palette = CROWN[type] || CROWN.maple;
    const leafColor = new THREE.Color(palette[Math.floor(r() * palette.length)]);
    leafColor.multiplyScalar(0.91 + r() * 0.18);
    const trunkColor = new THREE.Color(TRUNK).multiplyScalar(0.9 + r() * 0.18);
    const yaw = r() * TWO_PI, cy = Math.cos(yaw), sy = Math.sin(yaw), baseY = H(tree.x, tree.z) - 0.08 + (tree.y || 0);
    for (const part of parts) {
      const src = part.geometry.attributes.position.array;
      const baseColor = part.trunk ? trunkColor : leafColor.clone().multiplyScalar(part.tone || 1);
      const sx = part.scale[0], syScale = part.scale[1], sz = part.scale[2];
      for (let i = 0; i < src.length; i += 3) {
        const lx = src[i] * sx + part.center[0];
        const ly = src[i + 1] * syScale + part.center[1];
        const lz = src[i + 2] * sz + part.center[2];
        position.push3(tree.x + lx * cy + lz * sy, baseY + ly, tree.z - lx * sy + lz * cy);
        scratchColor.copy(baseColor);
        color.push3(scratchColor.r, scratchColor.g, scratchColor.b);
        foliage.push1(part.trunk ? 0 : 1);
      }
      triangles += src.length / 9;
    }
  }
  if (!position.length) return false;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(position.finish(), 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(color.finish(), 3));
  geometry.setAttribute("salemFoliage", new THREE.BufferAttribute(foliage.finish(), 1));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, mats.trees);
  mesh.name = "salem-varied-street-trees";
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData.treeTriangleCount = triangles;
  mesh.userData.treeModelContractVersion = 7;
  mesh.userData.treesOmittedInBuildingFootprints = omittedInFootprint;
  group.add(mesh);
  return true;
}
