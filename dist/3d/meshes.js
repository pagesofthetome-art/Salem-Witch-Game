// Salem 3D — mesh building.
// Turns one normalized cell into a handful of merged meshes (walls, roofs, ground, trees),
// so a cell costs about five draw calls. Visual floor is roughly Direct3D 8.1-era:
// per-vertex colour × small tiling texture, Lambert light, linear fog, no real-time shadows.
import * as THREE from "three";
import { CELL_SIZE, hash, random } from "./data.js";

const BAY_W = 3.2, FLOOR_H = 3.0;          // façade texture tile = 4 bays × 2 floors
const TEX_BAYS = 4, TEX_FLOORS = 2;
const Y = { ground: 0, park: 0.012, walk: 0.03, road: 0.05 };

const WALLS_SMALL = ["#e6e1d3", "#d8cfb8", "#c29569", "#d0b989", "#7f8783", "#89916f", "#b4a497", "#5d6b73", "#3f4a44", "#8c3b33", "#c4c0ae"];
const WALLS_LARGE = ["#8a4a3a", "#9b5745", "#7b3f33", "#a65f4b", "#b4a497", "#c4c0ae", "#7f8783"];
const ROOFS = ["#3a3e42", "#51484a", "#615b52", "#4c574e", "#3c4348", "#5a4038"];
const GREENS = ["#5f7d3e", "#6b8a45", "#4f6e38", "#7a9150", "#58763f"];

const col = new THREE.Color();
function rgb(hex, k = 1) { col.set(hex); return [col.r * k, col.g * k, col.b * k]; }

// ---------- procedural textures (tiny, mipmapped) ----------
function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  return t;
}

function makeTextures(anisotropy) {
  const bw = 64, bh = 64, W = bw * TEX_BAYS, H = bh * TEX_FLOORS;
  const r = random(7);
  const lit = [];
  for (let i = 0; i < TEX_BAYS * TEX_FLOORS; i++) lit.push(r() < 0.55);
  const facade = canvasTex(W, H, (g) => {
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(0,0,0,.07)";                        // clapboard/brick coursing
    for (let y = 0; y < H; y += 6) g.fillRect(0, y, W, 1);
    for (let fy = 0; fy < TEX_FLOORS; fy++) for (let bx = 0; bx < TEX_BAYS; bx++) {
      const x = bx * bw, y = fy * bh;
      g.fillStyle = "#f1ece2"; g.fillRect(x + 17, y + 11, 30, 40);  // trim
      g.fillStyle = "#28313a"; g.fillRect(x + 20, y + 14, 24, 34);  // glass
      g.fillStyle = "#f1ece2"; g.fillRect(x + 31, y + 14, 2, 34); g.fillRect(x + 20, y + 29, 24, 2); // muntins
      g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x + 21, y + 15, 9, 13);
      g.fillStyle = "#cfc8ba"; g.fillRect(x + 15, y + 51, 34, 3);  // sill
    }
  });
  const glow = canvasTex(W, H, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    for (let fy = 0; fy < TEX_FLOORS; fy++) for (let bx = 0; bx < TEX_BAYS; bx++) {
      if (!lit[fy * TEX_BAYS + bx]) continue;
      const x = bx * bw, y = fy * bh;
      g.fillStyle = (bx + fy) % 3 ? "#ffcf86" : "#ffe2b0"; g.fillRect(x + 20, y + 14, 24, 34);
      g.fillStyle = "#000"; g.fillRect(x + 31, y + 14, 2, 34); g.fillRect(x + 20, y + 29, 24, 2);
    }
  });
  const roof = canvasTex(64, 64, (g) => {
    g.fillStyle = "#fff"; g.fillRect(0, 0, 64, 64);
    const rr = random(11);
    for (let y = 0; y < 64; y += 8) {
      g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(0, y + 7, 64, 1);
      for (let x = (y / 8) % 2 ? 0 : 8; x < 64; x += 16) { g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(x, y, 1, 8); }
      for (let x = 0; x < 64; x += 4) { const v = rr() * 0.12; g.fillStyle = "rgba(0,0,0," + v.toFixed(3) + ")"; g.fillRect(x, y, 4, 7); }
    }
  });
  const grain = canvasTex(64, 64, (g) => {
    const img = g.createImageData(64, 64), rr = random(5);
    for (let i = 0; i < img.data.length; i += 4) { const v = 215 + rr() * 40; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0);
  });
  for (const t of [facade, glow, roof, grain]) t.anisotropy = anisotropy;
  return { facade, glow, roof, grain };
}

export function makeMaterials(anisotropy = 1) {
  const tex = makeTextures(anisotropy);
  return {
    tex,
    walls: new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.facade, emissive: 0xffffff, emissiveMap: tex.glow, emissiveIntensity: 0 }),
    roofs: new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.roof, side: THREE.DoubleSide }),
    ground: new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.grain }),
    trees: new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })
  };
}

// ---------- geometry builder ----------
class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; }
  vert(x, y, z, nx, ny, nz, c, u, v) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(c[0], c[1], c[2]); this.uv.push(u, v); }
  // Triangle with computed face normal. `hint` (x,y,z) flips the triangle to face that way.
  tri(a, b, c, color, hint) {
    let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (hint && nx * hint[0] + ny * hint[1] + nz * hint[2] < 0) { const t = b; b = c; c = t; nx = -nx; ny = -ny; nz = -nz; }
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    for (const p of [a, b, c]) this.vert(p[0], p[1], p[2], nx, ny, nz, color, p[3], p[4]);
  }
  flat(a, b, c, color) { this.tri(a, b, c, color, UP); }
  get empty() { return this.p.length === 0; }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    g.computeBoundingSphere();
    return g;
  }
}
const UP = [0, 1, 0];

// Minimum-area oriented rectangle over a ring (tests each edge direction).
function orientedBox(ring) {
  let best = null;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.5) continue;
    const ax = (b[0] - a[0]) / L, az = (b[1] - a[1]) / L;
    let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity;
    for (const [x, z] of ring) { const u = x * ax + z * az, w = -x * az + z * ax; if (u < u0) u0 = u; if (u > u1) u1 = u; if (w < w0) w0 = w; if (w > w1) w1 = w; }
    const area = (u1 - u0) * (w1 - w0);
    if (!best || area < best.area) best = { ax, az, u0, u1, w0, w1, area };
  }
  if (!best) return null;
  if (best.u1 - best.u0 < best.w1 - best.w0) {          // make u the long axis
    const { ax, az, u0, u1, w0, w1 } = best;
    best = { ax: -az, az: ax, u0: w0, u1: w1, w0: -u1, w1: -u0, area: best.area };
  }
  return best;
}

function addWalls(g, b, wallC) {
  const { ring, h } = b, n = ring.length;
  let run = (hash(b.id) % 7) * BAY_W;                    // vary window phase per building
  const su = 1 / (BAY_W * TEX_BAYS), sv = 1 / (FLOOR_H * TEX_FLOORS);
  for (let i = 0; i < n; i++) {
    const a = ring[i], c = ring[(i + 1) % n];
    const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 0.05) continue;
    const shade = 0.86 + 0.14 * Math.abs(dx / L);          // cheap baked side variation
    const cc = [wallC[0] * shade, wallC[1] * shade, wallC[2] * shade];
    const u0 = run * su, u1 = (run + L) * su, v1 = h * sv;
    const a0 = [a[0], 0, a[1], u0, 0], c0 = [c[0], 0, c[1], u1, 0], a1 = [a[0], h, a[1], u0, v1], c1 = [c[0], h, c[1], u1, v1];
    const out = [dz, 0, -dx];
    g.tri(a0, c1, c0, cc, out); g.tri(a0, a1, c1, cc, out);
    run += L;
  }
}

function addFlatRoof(g, b, roofC) {
  const contour = b.ring.map(([x, z]) => new THREE.Vector2(x, z));
  let tris;
  try { tris = THREE.ShapeUtils.triangulateShape(contour, []); } catch (e) { return; }
  const h = b.h;
  for (const [i, j, k] of tris) {
    const p = [b.ring[i], b.ring[j], b.ring[k]].map(([x, z]) => [x, h, z, x / 6, z / 6]);
    g.flat(p[0], p[1], p[2], roofC);
  }
}

// Gable or hip roof over the oriented box. Only used for near-rectangular footprints.
function addPitchedRoof(walls, roofs, b, box, wallC, roofC, hip) {
  const { ax, az, u0, u1, w0, w1 } = box, h = b.h;
  const span = w1 - w0, rh = Math.max(1.4, Math.min(5.5, span * 0.42)), wm = (w0 + w1) / 2, o = 0.35;
  const P = (u, w, y, tu, tv) => [u * ax - w * az, y, u * az + w * ax, tu, tv];
  const inset = hip ? Math.min(span / 2, (u1 - u0) / 2) : 0;
  const ra = P(u0 + inset, wm, h + rh, 0, 0), rb = P(u1 - inset, wm, h + rh, (u1 - u0) / 2, 0);
  const sl = Math.hypot(span / 2 + o, rh) / 1.2;
  const e00 = P(u0 - o, w0 - o, h - 0.2, 0, sl), e10 = P(u1 + o, w0 - o, h - 0.2, (u1 - u0) / 2, sl);
  const e01 = P(u0 - o, w1 + o, h - 0.2, 0, sl), e11 = P(u1 + o, w1 + o, h - 0.2, (u1 - u0) / 2, sl);
  const cx = (u0 + u1) / 2, ctr = P(cx, wm, h, 0, 0);
  const away = (...pts) => { let x = 0, y = 0, z = 0; for (const p of pts) { x += p[0]; y += p[1]; z += p[2]; } return [x / pts.length - ctr[0], 0.6, z / pts.length - ctr[2]]; };
  roofs.tri(e00, e10, rb, roofC, away(e00, e10)); roofs.tri(e00, rb, ra, roofC, away(e00, e10));
  roofs.tri(e01, e11, rb, roofC, away(e01, e11)); roofs.tri(e01, rb, ra, roofC, away(e01, e11));
  if (hip) {
    roofs.tri(e00, e01, ra, roofC, away(e00, e01)); roofs.tri(e10, e11, rb, roofC, away(e10, e11));
  } else {                                                // gable end triangles in plain wall colour
    const g0 = P(u0, w0, h, 0.01, 0.02), g1 = P(u0, w1, h, 0.01, 0.02), gt = P(u0, wm, h + rh, 0.01, 0.02);
    const g2 = P(u1, w0, h, 0.01, 0.02), g3 = P(u1, w1, h, 0.01, 0.02), gu = P(u1, wm, h + rh, 0.01, 0.02);
    walls.tri(g0, g1, gt, wallC, [-ax, 0, -az]); walls.tri(g2, g3, gu, wallC, [ax, 0, az]);
  }
}

// Road ribbon with miter joins; separate left/right offsets allow asymmetric sidewalks.
function addRibbon(g, pts, left, right, y, color, vScale) {
  const n = pts.length; if (n < 2) return;
  const off = [];
  for (let i = 0; i < n; i++) {
    const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)];
    let tx = q[0] - p[0], tz = q[1] - p[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    let m = 1;
    if (i > 0 && i < n - 1) {
      const ax = pts[i][0] - pts[i - 1][0], az = pts[i][1] - pts[i - 1][1], al = Math.hypot(ax, az) || 1;
      const cos = (ax / al) * tx + (az / al) * tz; m = 1 / Math.max(0.5, cos);
    }
    off.push([-tz * m, tx * m]);
  }
  const s = 1 / vScale, V = (x, z) => [x, y, z, x * s, z * s];   // world-space UVs: no stretched grain
  for (let i = 0; i < n - 1; i++) {
    const a = pts[i], b = pts[i + 1], oa = off[i], ob = off[i + 1];
    const al = V(a[0] + oa[0] * left, a[1] + oa[1] * left), ar = V(a[0] - oa[0] * right, a[1] - oa[1] * right);
    const bl = V(b[0] + ob[0] * left, b[1] + ob[1] * left), br = V(b[0] - ob[0] * right, b[1] - ob[1] * right);
    g.flat(al, ar, br, color); g.flat(al, br, bl, color);
  }
}

let treeGeo = null;
function getTreeGeometry() {
  if (treeGeo) return treeGeo;
  const parts = [];
  const trunk = new THREE.CylinderGeometry(0.12, 0.18, 2.4, 5, 1, true).toNonIndexed(); trunk.translate(0, 1.2, 0);
  const crown = new THREE.IcosahedronGeometry(1.7, 0); crown.scale(1, 1.15, 1); crown.translate(0, 3.5, 0);
  const crown2 = new THREE.IcosahedronGeometry(1.1, 0); crown2.translate(0.6, 4.6, 0.3);
  for (const [geo, hex] of [[trunk, "#6b5444"], [crown, "#ffffff"], [crown2, "#eef3e4"]]) {
    const n = geo.attributes.position.count, c = rgb(hex), arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) arr.set(c, i * 3);
    geo.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    geo.deleteAttribute("uv");
    parts.push(geo);
  }
  // merge by hand (keeps us off the addons folder)
  let total = 0; for (const p of parts) total += p.attributes.position.count;
  const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), cl = new Float32Array(total * 3);
  let o = 0;
  for (const p of parts) { pos.set(p.attributes.position.array, o * 3); nor.set(p.attributes.normal.array, o * 3); cl.set(p.attributes.color.array, o * 3); o += p.attributes.position.count; }
  treeGeo = new THREE.BufferGeometry();
  treeGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  treeGeo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  treeGeo.setAttribute("color", new THREE.BufferAttribute(cl, 3));
  return treeGeo;
}

// Ground tiles: 16 m quads inside the municipal boundary (jagged edge at coast/town line).
function addGround(g, gx, gy, boundary) {
  const step = 16, half = CELL_SIZE / 2;   // grid_y indexes game z (= -north), like grid_x indexes x
  const x0 = gx * CELL_SIZE - half, z0 = gy * CELL_SIZE - half;
  const r = random(hash(gx * 7919 + gy));
  for (let i = 0; i < CELL_SIZE / step; i++) for (let j = 0; j < CELL_SIZE / step; j++) {
    const ax = x0 + i * step, az = z0 + j * step;
    if (!boundary.contains(ax + step / 2, az + step / 2)) continue;
    const c = rgb("#6c7556", 0.94 + r() * 0.1);
    const s = 1 / 8;
    const p00 = [ax, 0, az, ax * s, az * s], p10 = [ax + step, 0, az, (ax + step) * s, az * s];
    const p11 = [ax + step, 0, az + step, (ax + step) * s, (az + step) * s], p01 = [ax, 0, az + step, ax * s, (az + step) * s];
    g.flat(p00, p01, p11, c); g.flat(p00, p11, p10, c);
  }
}

function addPark(g, park) {
  const [outer, ...holes] = park.rings;
  let tris;
  try { tris = THREE.ShapeUtils.triangulateShape(outer.map(([x, z]) => new THREE.Vector2(x, z)), holes.map(h => h.map(([x, z]) => new THREE.Vector2(x, z)))); } catch (e) { return; }
  const all = outer.concat(...holes), c = rgb("#668a45");
  for (const [i, j, k] of tris) {
    const p = [all[i], all[j], all[k]].map(([x, z]) => [x, Y.park, z, x / 8, z / 8]);
    g.flat(p[0], p[1], p[2], c);
  }
}

// Build all meshes for a cell. Returns { group, colliders, roads }.
export function buildCell(cell, gx, gy, mats, boundary) {
  const walls = new Geo(), roofs = new Geo(), ground = new Geo();
  addGround(ground, gx, gy, boundary);
  for (const p of cell.parks) addPark(ground, p);
  const walk = rgb("#a19d93"), asphalt = rgb("#45474b");
  for (const rd of cell.roads) {
    if (rd.sideL || rd.sideR) addRibbon(ground, rd.pts, rd.width / 2 + rd.sideL, rd.width / 2 + rd.sideR, Y.walk, walk, 4);
  }
  for (const rd of cell.roads) addRibbon(ground, rd.pts, rd.width / 2, rd.width / 2, Y.road, asphalt, 5);

  for (const b of cell.buildings) {
    const r = random(hash(b.id));
    const wallC = rgb((b.area > 650 ? WALLS_LARGE : WALLS_SMALL)[Math.floor(r() * (b.area > 650 ? WALLS_LARGE : WALLS_SMALL).length)]);
    const roofC = rgb(ROOFS[Math.floor(r() * ROOFS.length)]);
    addWalls(walls, b, wallC);
    let pitched = false;
    if (b.area < 520 && b.ring.length <= 12) {
      const box = orientedBox(b.ring);
      if (box && b.area / box.area > 0.8 && r() < 0.9) { addPitchedRoof(walls, roofs, b, box, wallC, roofC, r() < 0.35); pitched = true; }
    }
    if (!pitched) addFlatRoof(roofs, b, rgb(ROOFS[0], 0.9 + r() * 0.2));
  }

  const group = new THREE.Group();
  group.name = "cell " + gx + "," + gy;
  for (const [geo, mat] of [[ground, mats.ground], [walls, mats.walls], [roofs, mats.roofs]]) {
    if (geo.empty) continue;
    const m = new THREE.Mesh(geo.build(), mat); m.matrixAutoUpdate = false; group.add(m);
  }
  if (cell.trees.length) {
    const inst = new THREE.InstancedMesh(getTreeGeometry(), mats.trees, cell.trees.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
    cell.trees.forEach((t, i) => {
      const r = random(hash(t.id)), k = 0.75 + r() * 0.6;
      q.setFromEuler(e.set(0, r() * 6.28, 0)); s.set(k, k * (0.9 + r() * 0.3), k); p.set(t.x, 0, t.z);
      inst.setMatrixAt(i, m4.compose(p, q, s));
      inst.setColorAt(i, col.set(GREENS[Math.floor(r() * GREENS.length)]));
    });
    inst.computeBoundingSphere();
    group.add(inst);
  }
  group.updateMatrixWorld(true);
  return {
    group,
    colliders: cell.buildings.map(b => ({ ring: b.ring, box: b.box, h: b.h })),
    trees: cell.trees.map(t => [t.x, t.z]),
    roads: cell.roads,
    count: cell.buildings.length
  };
}

export function disposeGroup(group) {
  group.traverse(o => { if (o.geometry && o.geometry !== treeGeo) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); });
}
