// Salem 3D — mesh building.
// Turns one normalized cell into a handful of merged meshes (walls, roofs, ground, trees),
// so a cell costs about five draw calls. Visual floor is roughly Direct3D 8.1-era:
// per-vertex colour × small tiling texture, Lambert light, linear fog, no real-time shadows.
import * as THREE from "three";
import { CELL_SIZE, hash, random } from "./data.js";
import { SQUARE, inSquare, makeSquareMaterials, buildSquareBuilding, buildSquareStreets } from "./square.js";
import { makeFrontageMaterials, beginFrontages } from "./frontages.js";
import { buildTreeKit } from "./trees.js";
import { makeBuildingMaterials, buildGenericBuilding } from "./buildings.js";
import { buildProps } from "./props.js";

const BAY_W = 3.2, FLOOR_H = 3.0;          // façade texture tile = 4 bays × 2 floors
const TEX_BAYS = 4, TEX_FLOORS = 2;

const WALLS_SMALL = ["#e6e1d3", "#d8cfb8", "#c29569", "#d0b989", "#7f8783", "#89916f", "#b4a497", "#5d6b73", "#3f4a44", "#8c3b33", "#c4c0ae"];
const WALLS_LARGE = ["#8a4a3a", "#9b5745", "#7b3f33", "#a65f4b", "#b4a497", "#c4c0ae", "#7f8783"];
const BRICK = new Set(["#8a4a3a", "#9b5745", "#7b3f33", "#a65f4b", "#8c3b33"]);
const ROOFS = ["#3a3e42", "#51484a", "#615b52", "#4c574e", "#3c4348", "#5a4038"];
const GREENS = ["#5f7d3e", "#6b8a45", "#4f6e38", "#7a9150", "#58763f"];

const col = new THREE.Color();
export function rgb(hex, k = 1) { col.set(hex); return [col.r * k, col.g * k, col.b * k]; }

// ---------- procedural textures (tiny, mipmapped) ----------
export function canvasTex(w, h, draw, repeat = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  return t;
}

// Procedural textures, drawn once at load. They multiply the per-building/per-surface vertex
// colours, so they hold detail and shading in near-white tones.
export function noiseFill(g, w, h, seed, lo, hi, cell = 1) {           // blocky value noise in grey, lo..hi
  const img = g.getImageData(0, 0, w, h), rr = random(seed);
  for (let y = 0; y < h; y += cell) for (let x = 0; x < w; x += cell) {
    const v = lo + rr() * (hi - lo);
    for (let yy = y; yy < Math.min(h, y + cell); yy++) for (let xx = x; xx < Math.min(w, x + cell); xx++) {
      const k = (yy * w + xx) * 4; img.data[k] = img.data[k] * v / 255; img.data[k + 1] = img.data[k + 1] * v / 255; img.data[k + 2] = img.data[k + 2] * v / 255;
    }
  }
  g.putImageData(img, 0, 0);
}
export function blotches(g, w, h, seed, n, rMin, rMax, alpha, dark = true) {
  const rr = random(seed);
  for (let i = 0; i < n; i++) {
    const x = rr() * w, y = rr() * h, r = rMin + rr() * (rMax - rMin);
    for (const [ox, oy] of [[0, 0], [-w, 0], [w, 0], [0, -h], [0, h]]) {   // wrap so the tile repeats seamlessly
      const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
      const c = dark ? "0,0,0" : "255,255,255";
      gr.addColorStop(0, "rgba(" + c + "," + (alpha * (0.5 + rr() * 0.5)).toFixed(3) + ")"); gr.addColorStop(1, "rgba(" + c + ",0)");
      g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
    }
  }
}
function drawWindows(g, bw, bh, brick) {
  for (let fy = 0; fy < TEX_FLOORS; fy++) for (let bx = 0; bx < TEX_BAYS; bx++) {
    const x = bx * bw, y = fy * bh;
    if (brick) { g.fillStyle = "#d9d2c3"; g.fillRect(x + 30, y + 16, 68, 8); }      // stone lintel
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x + 34, y + 24, 62, 82);            // reveal shadow
    g.fillStyle = brick ? "#ebe5d8" : "#f4efe5"; g.fillRect(x + 34, y + 22, 60, 80); // trim
    const gx = x + 40, gy = y + 28, gw = 48, gh = 68;
    const gr = g.createLinearGradient(gx, gy, gx + gw, gy + gh);
    gr.addColorStop(0, "#4a5866"); gr.addColorStop(0.45, "#25303a"); gr.addColorStop(1, "#1a2129");
    g.fillStyle = gr; g.fillRect(gx, gy, gw, gh);
    g.fillStyle = "rgba(255,255,255,.14)"; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + 20, gy); g.lineTo(gx, gy + 30); g.fill();
    g.fillStyle = "#f1ece2";                                                        // 6-over-6 sash muntins
    g.fillRect(gx, gy + gh / 2 - 2, gw, 4); g.fillRect(gx + gw / 3 - 1, gy, 2, gh); g.fillRect(gx + 2 * gw / 3 - 1, gy, 2, gh);
    g.fillRect(gx, gy + gh / 4 - 1, gw, 2); g.fillRect(gx, gy + 3 * gh / 4 - 1, gw, 2);
    g.fillStyle = brick ? "#d9d2c3" : "#ddd6c8"; g.fillRect(x + 30, y + 102, 68, 6); // sill
    g.fillStyle = "rgba(0,0,0,.22)"; g.fillRect(x + 30, y + 108, 68, 3);
    if (!brick && (bx + fy) % 2 === 0) {                                            // shutters on some bays
      g.fillStyle = "#3d4a42"; g.fillRect(x + 20, y + 22, 13, 80); g.fillRect(x + 95, y + 22, 13, 80);
      g.fillStyle = "rgba(0,0,0,.25)"; for (let k = 0; k < 80; k += 5) { g.fillRect(x + 20, y + 22 + k, 13, 1); g.fillRect(x + 95, y + 22 + k, 13, 1); }
    }
  }
}

function makeTextures(anisotropy) {
  const bw = 128, bh = 128, W = bw * TEX_BAYS, H = bh * TEX_FLOORS;
  const r = random(7);
  const lit = [];
  for (let i = 0; i < TEX_BAYS * TEX_FLOORS; i++) lit.push(r() < 0.55);
  const facade = canvasTex(W, H, (g) => {                  // painted clapboard siding
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    const rr = random(21);
    for (let y = 0; y < H; y += 10) {
      const t = 0.94 + rr() * 0.06;
      g.fillStyle = "rgba(0,0,0," + (1 - t).toFixed(3) + ")"; g.fillRect(0, y, W, 10);
      const gr = g.createLinearGradient(0, y, 0, y + 10);
      gr.addColorStop(0, "rgba(0,0,0,.26)"); gr.addColorStop(0.18, "rgba(255,255,255,.18)"); gr.addColorStop(1, "rgba(0,0,0,.04)");
      g.fillStyle = gr; g.fillRect(0, y, W, 10);
    }
    noiseFill(g, W, H, 22, 236, 255, 2);
    for (let x = 0; x < W; x += bw) { g.fillStyle = "rgba(0,0,0,.06)"; g.fillRect(x, 0, 2, H); }
    drawWindows(g, bw, bh, false);
  });
  const brick = canvasTex(W, H, (g) => {                   // running-bond brick with light mortar
    g.fillStyle = "#e9e3d8"; g.fillRect(0, 0, W, H);
    const rr = random(31);
    for (let y = 0; y < H; y += 6) {
      const off = (y / 6) % 2 ? 8 : 0;
      for (let x = -off; x < W; x += 16) {
        const v = 0.78 + rr() * 0.22, c = Math.round(255 * v);
        g.fillStyle = "rgb(" + c + "," + Math.round(c * (0.96 + rr() * 0.04)) + "," + Math.round(c * (0.93 + rr() * 0.05)) + ")";
        g.fillRect(x + 1, y + 1, 14, 4);
      }
    }
    blotches(g, W, H, 32, 40, 10, 40, 0.08);
    noiseFill(g, W, H, 33, 225, 255, 1);
    drawWindows(g, bw, bh, true);
  });
  const glow = canvasTex(W, H, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    for (let fy = 0; fy < TEX_FLOORS; fy++) for (let bx = 0; bx < TEX_BAYS; bx++) {
      if (!lit[fy * TEX_BAYS + bx]) continue;
      const x = bx * bw, y = fy * bh, gx = x + 40, gy = y + 28, gw = 48, gh = 68;
      const gr = g.createRadialGradient(gx + gw / 2, gy + gh * 0.6, 4, gx + gw / 2, gy + gh * 0.6, gh * 0.7);
      gr.addColorStop(0, (bx + fy) % 3 ? "#ffd99a" : "#fff0cf"); gr.addColorStop(1, "#d98b3c");
      g.fillStyle = gr; g.fillRect(gx, gy, gw, gh);
      g.fillStyle = "#000";
      g.fillRect(gx, gy + gh / 2 - 2, gw, 4); g.fillRect(gx + gw / 3 - 1, gy, 2, gh); g.fillRect(gx + 2 * gw / 3 - 1, gy, 2, gh);
      g.fillRect(gx, gy + gh / 4 - 1, gw, 2); g.fillRect(gx, gy + 3 * gh / 4 - 1, gw, 2);
      if ((bx * 3 + fy) % 4 === 0) { g.fillStyle = "rgba(60,30,10,.55)"; g.fillRect(gx, gy, gw * 0.42, gh); }   // half-drawn curtain
    }
  });
  const roof = canvasTex(128, 128, (g) => {                // staggered asphalt/slate shingles
    g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128);
    const rr = random(11);
    for (let y = 0; y < 128; y += 12) {
      let x = (y / 12) % 2 ? -8 : 0;
      while (x < 128) {
        const w = 12 + Math.floor(rr() * 10), v = 0.72 + rr() * 0.28;
        g.fillStyle = "rgba(0,0,0," + (1 - v).toFixed(3) + ")"; g.fillRect(x, y, w - 1, 11);
        g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x + w - 1, y, 1, 11);
        x += w;
      }
      const gr = g.createLinearGradient(0, y, 0, y + 12);
      gr.addColorStop(0, "rgba(255,255,255,.12)"); gr.addColorStop(0.8, "rgba(0,0,0,.05)"); gr.addColorStop(1, "rgba(0,0,0,.45)");
      g.fillStyle = gr; g.fillRect(0, y, 128, 12);
    }
    blotches(g, 128, 128, 12, 10, 6, 18, 0.12);
    noiseFill(g, 128, 128, 13, 210, 255, 1);
  });
  const asphalt = canvasTex(256, 256, (g) => {             // aggregate speckle, tar patches, a few cracks
    g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256);
    blotches(g, 256, 256, 41, 18, 20, 60, 0.09);
    blotches(g, 256, 256, 42, 12, 12, 40, 0.1, false);
    noiseFill(g, 256, 256, 43, 212, 255, 1);
    noiseFill(g, 256, 256, 44, 238, 255, 3);
    const rr = random(45);
    g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      let x = rr() * 256, y = rr() * 256; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 8; k++) { x += (rr() - 0.5) * 30; y += (rr() - 0.3) * 22; g.lineTo(x, y); }
      g.stroke();
    }
  });
  const sidewalk = canvasTex(256, 256, (g) => {            // poured concrete slabs, ~1.3 m
    g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256);
    const rr = random(51);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const v = 0.9 + rr() * 0.1; g.fillStyle = "rgba(0,0,0," + (1 - v).toFixed(3) + ")";
      g.fillRect(i * 85.33, j * 85.33, 85.33, 85.33);
    }
    blotches(g, 256, 256, 52, 14, 10, 34, 0.08);
    noiseFill(g, 256, 256, 53, 222, 255, 1);
    g.fillStyle = "rgba(0,0,0,.4)";
    for (let k = 0; k < 3; k++) { g.fillRect(Math.round(k * 85.33), 0, 2, 256); g.fillRect(0, Math.round(k * 85.33), 256, 2); }
  });
  const grass = canvasTex(256, 256, (g) => {               // mottled turf with short blade strokes
    g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256);
    blotches(g, 256, 256, 61, 26, 16, 50, 0.16);
    blotches(g, 256, 256, 62, 16, 10, 30, 0.1, false);
    const rr = random(63);
    for (let i = 0; i < 2600; i++) {
      const x = rr() * 256, y = rr() * 256, l = 2 + rr() * 4, a = (rr() - 0.5) * 0.8;
      g.strokeStyle = rr() < 0.5 ? "rgba(0,0,0,.16)" : "rgba(255,255,255,.12)";
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); g.stroke();
    }
    noiseFill(g, 256, 256, 64, 228, 255, 1);
  });
  const grain = canvasTex(64, 64, (g) => {
    const img = g.createImageData(64, 64), rr = random(5);
    for (let i = 0; i < img.data.length; i += 4) { const v = 215 + rr() * 40; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0);
  });
  for (const t of [facade, brick, glow, roof, grain, asphalt, sidewalk, grass]) t.anisotropy = anisotropy;
  const radial = canvasTex(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  });
  radial.wrapS = radial.wrapT = THREE.ClampToEdgeWrapping; radial.colorSpace = THREE.SRGBColorSpace;
  return { facade, brick, glow, roof, grain, asphalt, sidewalk, grass, radial };
}

export function makeMaterials(anisotropy = 1) {
  const tex = makeTextures(anisotropy);
  const sq = makeSquareMaterials(anisotropy), fr = makeFrontageMaterials(anisotropy);
  Object.assign(tex, sq.tex, fr.tex);
  const bk = makeBuildingMaterials(anisotropy);
  if (bk?.tex) Object.assign(tex, bk.tex);
  return {
    sq, fr, bk,
    tex,
    walls: new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.facade, emissive: 0xffffff, emissiveMap: tex.glow, emissiveIntensity: 0 }),
    wallsBrick: new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.brick, emissive: 0xffffff, emissiveMap: tex.glow, emissiveIntensity: 0 }),
    sidewalks: new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.sidewalk }),
    curb: new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.sidewalk }),
    roadEdge: new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.asphalt }),
    roofs: new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.roof, side: THREE.DoubleSide }),
    ground: new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.asphalt }),
    trees: new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
    terrain: new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.grass, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 6 }),
    water: new THREE.MeshLambertMaterial({ vertexColors: true, map: tex.grain }),
    // street lamps: iron posts, lanterns that glow after dark, light pools on the street and halos in the air
    posts: new THREE.MeshLambertMaterial({ color: 0x24262a, flatShading: true }),
    lanterns: new THREE.MeshLambertMaterial({ color: 0x2e2a22, emissive: 0xffc06a, emissiveIntensity: 0, flatShading: true }),
    pools: new THREE.MeshBasicMaterial({ map: tex.radial, color: 0xffb35c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }),
    halos: new THREE.PointsMaterial({ map: tex.radial, color: 0xffc47a, size: 2.6, sizeAttenuation: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
  };
}

// ---------- geometry builder ----------
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; }
  vert(x, y, z, nx, ny, nz, c, u, v) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(c[0], c[1], c[2]); this.uv.push(u, v); }
  // Triangle with computed face normal. `hint` (x,y,z) flips the triangle to face that way.
  tri(a, b, c, color, hint) {
    let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const cs = Array.isArray(color[0]) ? color.slice() : [color, color, color];   // one colour or one per vertex
    if (hint && nx * hint[0] + ny * hint[1] + nz * hint[2] < 0) { const t = b; b = c; c = t; const u = cs[1]; cs[1] = cs[2]; cs[2] = u; nx = -nx; ny = -ny; nz = -nz; }
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const P = [a, b, c];
    for (let k = 0; k < 3; k++) this.vert(P[k][0], P[k][1], P[k][2], nx, ny, nz, cs[k], P[k][3], P[k][4]);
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

// Walls run from just below the lowest ground point under the footprint to the eave line,
// so buildings on Salem's slopes show a taller downhill side instead of floating.
function addWalls(g, b, wallC, y0, top, H) {
  const { ring } = b, n = ring.length;
  let run = (hash(b.id) % 7) * BAY_W;                    // vary window phase per building
  const su = 1 / (BAY_W * TEX_BAYS), sv = 1 / (FLOOR_H * TEX_FLOORS), floor0 = top - b.h;
  const vb = (y0 - floor0) * sv, vt = b.h * sv;          // windows line up with the estimated floors
  for (let i = 0; i < n; i++) {
    const a = ring[i], c = ring[(i + 1) % n];
    const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 0.05) continue;
    const shade = 0.86 + 0.14 * Math.abs(dx / L);          // cheap baked side variation
    const cc = [wallC[0] * shade, wallC[1] * shade, wallC[2] * shade];
    const u0 = run * su, u1 = (run + L) * su;
    const out = [dz, 0, -dx];
    // Baked ambient occlusion: walls darken toward the ground over the first ~1.6 m.
    const ya = Math.min(top - 0.1, H(a[0], a[1]) + 1.6), yc = Math.min(top - 0.1, H(c[0], c[1]) + 1.6);
    const V = (p, y, u) => [p[0], y, p[1], u, vb + (y - y0) * sv];
    const dark = [cc[0] * 0.55, cc[1] * 0.55, cc[2] * 0.55];
    const a0 = V(a, y0, u0), c0 = V(c, y0, u1), am = V(a, ya, u0), cm = V(c, yc, u1), a1 = [a[0], top, a[1], u0, vt], c1 = [c[0], top, c[1], u1, vt];
    g.tri(a0, cm, c0, [dark, cc, dark], out); g.tri(a0, am, cm, [dark, cc, cc], out);
    g.tri(am, c1, cm, cc, out); g.tri(am, a1, c1, cc, out);
    run += L;
  }
}

function addFlatRoof(g, b, roofC, h) {
  const contour = b.ring.map(([x, z]) => new THREE.Vector2(x, z));
  let tris;
  try { tris = THREE.ShapeUtils.triangulateShape(contour, []); } catch (e) { return; }
  for (const [i, j, k] of tris) {
    const p = [b.ring[i], b.ring[j], b.ring[k]].map(([x, z]) => [x, h, z, x / 6, z / 6]);
    g.flat(p[0], p[1], p[2], roofC);
  }
}

// Gable or hip roof over the oriented box. Only used for near-rectangular footprints.
function addPitchedRoof(walls, roofs, b, box, wallC, roofC, hip, h) {
  const { ax, az, u0, u1, w0, w1 } = box;
  const span = w1 - w0, rh = Math.max(1.4, Math.min(5.5, span * 0.42)), wm = (w0 + w1) / 2, o = 0.35;
  const P = (u, w, y, tu, tv) => [u * ax - w * az, y, u * az + w * ax, tu, tv];
  const inset = hip ? Math.min(span / 2, (u1 - u0) / 2) : 0;
  const ra = P(u0 + inset, wm, h + rh, 0, 0), rb = P(u1 - inset, wm, h + rh, (u1 - u0) / 2, 0);
  const sl = Math.hypot(span / 2 + o, rh) / 1.2;
  const e00 = P(u0 - o, w0 - o, h - 0.2, 0, sl), e10 = P(u1 + o, w0 - o, h - 0.2, (u1 - u0) / 2, sl);
  const e01 = P(u0 - o, w1 + o, h - 0.2, 0, sl), e11 = P(u1 + o, w1 + o, h - 0.2, (u1 - u0) / 2, sl);
  const cx = (u0 + u1) / 2, ctr = P(cx, wm, h, 0, 0);
  const away = (...pts) => { let x = 0, z = 0; for (const p of pts) { x += p[0]; z += p[2]; } return [x / pts.length - ctr[0], 0.6, z / pts.length - ctr[2]]; };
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

// Split a polyline so no piece is longer than `max` metres (lets ribbons follow the terrain).
export function densify(pts, max) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.ceil(L / max);
    for (let s = 1; s <= k; s++) out.push([a[0] + (b[0] - a[0]) * s / k, a[1] + (b[1] - a[1]) * s / k]);
  }
  return out;
}

// Ribbon with miter joins, draped on the terrain. `cols` are signed offsets from the centreline
// (positive = the driver's right for the digitised direction: x = east, z = south makes (-tz, tx) point right); one strip is emitted between each pair, each column sampling the ground.
export function addRibbon(g, pts, cols, lift, color, vScale, H, keep = null) {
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
  const s = 1 / vScale, V = (p, o, d) => { const x = p[0] + o[0] * d, z = p[1] + o[1] * d; return [x, H(x, z) + lift, z, x * s, z * s]; };
  for (let i = 0; i < n - 1; i++) {
    const a = pts[i], b = pts[i + 1], oa = off[i], ob = off[i + 1];
    for (let c = 0; c < cols.length - 1; c++) {
      const L = cols[c], R = cols[c + 1];
      const emit = (p0, p1, n0, n1, depth = 0) => {
        if (keep) {
          let clear = true;
          for (const t of [0, 0.5, 1]) for (const d of [L, (L + R) / 2, R]) {
            const x = p0[0] + (p1[0] - p0[0]) * t + (n0[0] + (n1[0] - n0[0]) * t) * d;
            const z = p0[1] + (p1[1] - p0[1]) * t + (n0[1] + (n1[1] - n0[1]) * t) * d;
            if (!keep(x, z)) { clear = false; break; }
          }
          const length = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
          // Subdivide only at junction cuts; regular street ribbon density and Low remain unchanged.
          if (!clear && length > 0.35 && depth < 8) {
            const pm = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], nm = [(n0[0] + n1[0]) / 2, (n0[1] + n1[1]) / 2];
            emit(p0, pm, n0, nm, depth + 1); emit(pm, p1, nm, n1, depth + 1); return;
          }
          if (!clear) return;
        }
        const al = V(p0, n0, L), ar = V(p0, n0, R), bl = V(p1, n1, L), br = V(p1, n1, R);
        g.flat(al, ar, br, color); g.flat(al, br, bl, color);
      };
      emit(a, b, oa, ob);
    }
  }
}

// Vertical strip along a polyline at signed offset `d` (positive = right, as for ribbons), from y = H + lo to H + hi.
// `face` (+1/-1) picks which side the strip faces. Used for granite curbs and the skirts under raised paving.
export function addCurb(g, pts, d, lo, hi, color, face, H, keep = null) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-3) continue;
    const nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
    const pa = [a[0] + nx * d, a[1] + nz * d], pb = [b[0] + nx * d, b[1] + nz * d];
    const emit = (p0, p1, depth = 0) => {
      const dx = p1[0] - p0[0], dz = p1[1] - p0[1], length = Math.hypot(dx, dz);
      if (keep) {
        const m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
        const clear = keep(p0[0], p0[1]) && keep(m[0], m[1]) && keep(p1[0], p1[1]);
        if (!clear && length > 0.35 && depth < 8) {
          emit(p0, m, depth + 1); emit(m, p1, depth + 1); return;
        }
        if (!clear) return;
      }
      const ha = H(p0[0], p0[1]), hb = H(p1[0], p1[1]), out = [nx * face, 0, nz * face];
      const A0 = [p0[0], ha + lo, p0[1], 0, 0], A1 = [p0[0], ha + hi, p0[1], 0, 0.1];
      const B0 = [p1[0], hb + lo, p1[1], length / 4, 0], B1 = [p1[0], hb + hi, p1[1], length / 4, 0.1];
      g.tri(A0, B0, B1, color, out); g.tri(A0, B1, A1, color, out);
    };
    emit(pa, pb);
  }
}

// Spatial index over a cell's street centrelines: which carriageway or sidewalk covers a point.
export const ROAD_Y = 0.24, WALK_Y = 0.38;
export class RoadIndex {
  constructor(roads, cellSize = 8) {
    this.s = cellSize; this.b = new Map(); this.roads = roads;
    roads.forEach((rd, ri) => {
      const pad = rd.width / 2 + Math.max(rd.sideL, rd.sideR) + 0.5;
      for (let i = 0; i < rd.pts.length - 1; i++) {
        const a = rd.pts[i], c = rd.pts[i + 1], seg = [a[0], a[1], c[0], c[1], ri];
        const x0 = Math.floor((Math.min(a[0], c[0]) - pad) / this.s), x1 = Math.floor((Math.max(a[0], c[0]) + pad) / this.s);
        const z0 = Math.floor((Math.min(a[1], c[1]) - pad) / this.s), z1 = Math.floor((Math.max(a[1], c[1]) + pad) / this.s);
        for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const k = x * 65536 + z; if (!this.b.has(k)) this.b.set(k, []); this.b.get(k).push(seg); }
      }
    });
  }
  // 2 = carriageway, 1 = sidewalk, 0 = neither. `skip` ignores one road (its own ribbons).
  at(x, z, skip = -1, margin = 0) {
    const list = this.b.get(Math.floor(x / this.s) * 65536 + Math.floor(z / this.s)); if (!list) return 0;
    let best = 0;
    for (const [ax, az, bx, bz, ri] of list) {
      if (ri === skip) continue;
      const rd = this.roads[ri], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
      const px = x - ax - dx * t, pz = z - az - dz * t, d = Math.hypot(px, pz), w = rd.width / 2 + margin;
      if (d < w) return 2;
      if (best < 1) {
        const side = (-dz * px + dx * pz) > 0 ? rd.sideR : rd.sideL;
        if (side && d < w + side) best = 1;
      }
    }
    return best;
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

// Flat fallback ground (used only if a cell has no terrain file): 16 m quads inside the boundary.
function addFlatGround(g, gx, gy, boundary) {
  const step = 16, half = CELL_SIZE / 2;   // grid_y indexes game z (= -north), like grid_x indexes x
  const x0 = gx * CELL_SIZE - half, z0 = gy * CELL_SIZE - half;
  const r = random(hash(gx * 7919 + gy));
  for (let i = 0; i < CELL_SIZE / step; i++) for (let j = 0; j < CELL_SIZE / step; j++) {
    const ax = x0 + i * step, az = z0 + j * step;
    if (!boundary.contains(ax + step / 2, az + step / 2)) continue;
    const c = rgb("#6c7556", 0.94 + r() * 0.1), s = 1 / 8;
    const p00 = [ax, 0, az, ax * s, az * s], p10 = [ax + step, 0, az, (ax + step) * s, az * s];
    const p11 = [ax + step, 0, az + step, (ax + step) * s, (az + step) * s], p01 = [ax, 0, az + step, ax * s, (az + step) * s];
    g.flat(p00, p01, p11, c); g.flat(p00, p11, p10, c);
  }
}

export function inRing(ring, x, z) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}

// Lidar heightfield for one cell (indexed grid, smooth normals, colour by slope / shore / park / city line),
// plus flat water surfaces for hydro-flattened ponds and rivers above sea level.
function buildTerrain(t, stride, boundary, parks, H, sea, roadIndex = null) {
  const n = t.n, m = Math.floor((n - 1) / stride) + 1, st = t.step * stride, V = m * m + 4 * m;   // + skirt vertices
  const pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), colr = new Float32Array(V * 3), uv = new Float32Array(V * 2);
  const grass = rgb("#6c7556"), rock = rgb("#77746a"), shore = rgb("#8d8468"), park = rgb("#668a45"), bed = rgb("#3e4c46");
  const parkBoxes = parks.map(p => ({ ring: p.rings[0], holes: p.rings.slice(1), box: p.rings[0].reduce((b, [x, z]) => [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)], [Infinity, Infinity, -Infinity, -Infinity]) }));
  const hAt = (i, j) => t.h[Math.min(n - 1, j) * n + Math.min(n - 1, i)];
  const water = new Geo(), wc = rgb("#45677f");
  for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
    const ni = i * stride, nj = j * stride, x = t.x0 + ni * t.step, z = t.z0 + nj * t.step, h = hAt(ni, nj), k = j * m + i;
    // Paving owns its top surface. Sink the terrain slightly under roads and sidewalks so
    // heightfield interpolation and depth-buffer ties cannot let park colour win at junctions.
    const paved = roadIndex?.at(x, z) || 0;
    pos.set([x, h - (paved === 2 ? 0.10 : paved === 1 ? 0.06 : 0), z], k * 3); uv.set([x / 8, z / 8], k * 2);
    // central differences, reaching into neighbouring cells at the borders for seamless shading
    const hl = ni > 0 ? hAt(ni - stride, nj) : H(x - st, z), hr = ni < n - 1 ? hAt(ni + stride, nj) : H(x + st, z);
    const hu = nj > 0 ? hAt(ni, nj - stride) : H(x, z - st), hd = nj < n - 1 ? hAt(ni, nj + stride) : H(x, z + st);
    let nx = hl - hr, ny = 2 * st, nz = hu - hd; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    nor.set([nx, ny, nz], k * 3);
    const slope = Math.hypot(hr - hl, hd - hu) / (2 * st);
    let c = grass.slice();
    const r = (hash(Math.round(x) * 73856093 ^ Math.round(z) * 19349663) % 1000) / 1000;
    for (let q = 0; q < 3; q++) c[q] *= 0.93 + r * 0.12;
    if (t.w[nj * n + ni]) c = bed.slice();
    else {
      if (h < sea + 2.6) { const f = Math.min(1, (sea + 2.6 - h) / 1.2); for (let q = 0; q < 3; q++) c[q] += (shore[q] - c[q]) * f; }
      // A park polygon can overlap paved GIS corridors; park tint is only valid off roads.
      if (!paved) for (const p of parkBoxes) if (x >= p.box[0] && x <= p.box[2] && z >= p.box[1] && z <= p.box[3] && inRing(p.ring, x, z) && !p.holes.some(hr2 => inRing(hr2, x, z))) { c = park.slice(); break; }
      if (slope > 0.55) { const f = Math.min(1, (slope - 0.55) / 0.45); for (let q = 0; q < 3; q++) c[q] += (rock[q] - c[q]) * f; }
    }
    if (!boundary.contains(x, z)) for (let q = 0; q < 3; q++) c[q] = c[q] * 0.8 + 0.035;   // beyond the city line
    colr.set(c, k * 3);
  }
  // Skirts: a 2 m curtain hanging from each cell edge hides hairline gaps where a neighbour uses another detail level.
  const edges = [[0, 0, 1, 0], [0, m - 1, 1, 0], [0, 0, 0, 1], [m - 1, 0, 0, 1]];
  edges.forEach(([i0, j0, di, dj], e) => {
    for (let s = 0; s < m; s++) {
      const src = (j0 + dj * s) * m + (i0 + di * s), k = m * m + e * m + s;
      pos.set([pos[src * 3], pos[src * 3 + 1] - 2, pos[src * 3 + 2]], k * 3);
      nor.set(nor.subarray(src * 3, src * 3 + 3), k * 3); colr.set(colr.subarray(src * 3, src * 3 + 3), k * 3); uv.set(uv.subarray(src * 2, src * 2 + 2), k * 2);
    }
  });
  const idx = new (V > 65535 ? Uint32Array : Uint16Array)((m - 1) * (m - 1) * 6 + 4 * (m - 1) * 12);
  let o = 0;
  edges.forEach(([i0, j0, di, dj], e) => {
    for (let s = 0; s < m - 1; s++) {
      const a = (j0 + dj * s) * m + (i0 + di * s), b = (j0 + dj * (s + 1)) * m + (i0 + di * (s + 1));
      const c = m * m + e * m + s, d = c + 1;
      idx.set([a, c, b, b, c, d, a, b, c, b, d, c], o); o += 12;          // both windings: visible from either side
    }
  });
  for (let j = 0; j < m - 1; j++) for (let i = 0; i < m - 1; i++) {
    const a = j * m + i, b = a + 1, c = a + m, d = c + 1;
    idx[o++] = a; idx[o++] = c; idx[o++] = b; idx[o++] = b; idx[o++] = c; idx[o++] = d;
    // flat water over hydro-flattened inland water (the sea is one global plane)
    const na = j * stride * n + i * stride, nb = na + stride, nc = na + stride * n, nd = nc + stride;
    if (t.w[na] && t.w[nb] && t.w[nc] && t.w[nd]) {
      const wy = Math.max(t.h[na], t.h[nb], t.h[nc], t.h[nd]);
      if (wy > sea + 0.05) {
        const x0 = pos[a * 3], z0 = pos[a * 3 + 2], y = wy + 0.06;
        const P = (x, z) => [x, y, z, x / 6, z / 6];
        water.flat(P(x0, z0), P(x0, z0 + st), P(x0 + st, z0 + st), wc); water.flat(P(x0, z0), P(x0 + st, z0 + st), P(x0 + st, z0), wc);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colr, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
  return { geo, water };
}

// Terrain + inland-water meshes for one cell at a given node stride (1 = 2 m, 2 = 4 m).
export function buildTerrainMeshes(cell, mats, boundary, H, stride, sea, roadIndex = null) {
  if (!cell.terrain) return [];
  const index = roadIndex || new RoadIndex(cell.roads || []);
  const t = buildTerrain(cell.terrain, stride, boundary, cell.parks, H, sea, index), out = [];
  const tm = new THREE.Mesh(t.geo, mats.terrain); tm.matrixAutoUpdate = false; tm.receiveShadow = true; out.push(tm);
  if (!t.water.empty) { const wm = new THREE.Mesh(t.water.build(), mats.water); wm.matrixAutoUpdate = false; out.push(wm); }
  for (const m of out) m.updateMatrixWorld(true);
  return out;
}

// Gas-lamp style street lights every ~32 m along streets that have sidewalks, alternating sides.
export function lightPool(pools, x, z, R, H, lift = 0.45, axis = [1, 0]) {
  const al = Math.hypot(axis[0], axis[1]) || 1, ax = axis[0] / al, az = axis[1] / al;
  const px = -az, pz = ax, cross = 0.42;              // long along the street, soft across it
  const white = [1, 1, 1], n = 12, C = [x, H(x, z) + lift, z, 0.5, 0.5];
  for (let k = 0; k < n; k++) {
    const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2;
    const vx0 = Math.cos(a0), vz0 = Math.sin(a0), vx1 = Math.cos(a1), vz1 = Math.sin(a1);
    const p0x = x + (ax * vx0 + px * vz0 * cross) * R, p0z = z + (az * vx0 + pz * vz0 * cross) * R;
    const p1x = x + (ax * vx1 + px * vz1 * cross) * R, p1z = z + (az * vx1 + pz * vz1 * cross) * R;
    pools.flat(C, [p0x, H(p0x, p0z) + lift, p0z, 0.5 + vx0 * 0.5, 0.5 + vz0 * 0.5], [p1x, H(p1x, p1z) + lift, p1z, 0.5 + vx1 * 0.5, 0.5 + vz1 * 0.5], white);
  }
}
function addLamps(cell, lines, H, posts, lanterns, pools, hp) {
  const box = (g, x, z, y0, y1, r, c) => {
    const P = (dx, y, dz) => [x + dx, y, z + dz, 0, 0];
    const q = [[-r, -r], [r, -r], [r, r], [-r, r]];
    for (let k = 0; k < 4; k++) {
      const [ax, az] = q[k], [bx, bz] = q[(k + 1) % 4], out = [ax + bx, 0, az + bz];
      g.tri(P(ax, y0, az), P(bx, y1, bz), P(bx, y0, bz), c, out); g.tri(P(ax, y0, az), P(ax, y1, az), P(bx, y1, bz), c, out);
    }
    g.flat(P(-r, y1, -r), P(r, y1, r), P(r, y1, -r), c); g.flat(P(-r, y1, -r), P(-r, y1, r), P(r, y1, r), c);
  };
  const white = [1, 1, 1], spots = [];
  cell.roads.forEach((rd, i) => {
    if (!rd.sideL && !rd.sideR) return;
    const pts = lines[i]; let next = 8 + (hash(String(i) + cell.roads.length) % 20), run = 0, side = hash(String(i)) % 2 ? 1 : -1;
    for (let k = 0; k < pts.length - 1; k++) {
      const a = pts[k], b = pts[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-3) continue;
      const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L;
      while (run + L >= next) {
        const f = (next - run) / L, s = (side > 0 ? rd.sideR : rd.sideL) ? side : -side, sw = s > 0 ? rd.sideR : rd.sideL;
        const d = rd.width / 2 + sw * 0.65, x = a[0] + (b[0] - a[0]) * f - tz * d * s, z = a[1] + (b[1] - a[1]) * f + tx * d * s;
        if (!inSquare(x, z)) spots.push([x, z, tx, tz]); next += 32; side = -side;
      }
      run += L;
    }
  });
  for (const [x, z, tx, tz] of spots) {
    const y = H(x, z);
    box(posts, x, z, y, y + 3.3, 0.06, white); box(posts, x, z, y + 3.3, y + 3.38, 0.2, white);
    box(lanterns, x, z, y + 3.38, y + 3.86, 0.15, white); box(posts, x, z, y + 3.86, y + 3.94, 0.21, white);
    hp.push(x, y + 3.62, z);
    lightPool(pools, x, z, 7, H, 0.45, [tx, tz]);         // stretched down the street; wet pavement reads as a soft lamp streak
  }
  if (!hp.length) return null;
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(hp, 3)); g.computeBoundingSphere();
  return g;
}

// Build all meshes for a cell. H(x, z) gives terrain height (m, NAVD88) anywhere loaded.
export function buildCell(cell, gx, gy, mats, boundary, H, opts = {}) {
  const stride = opts.stride || 1, sea = opts.sea ?? 0, seg = 2;
  const walls = new Geo(), bricks = new Geo(), roofs = new Geo(), ground = new Geo(), roadEdge = new Geo(), curb = new Geo(), sidewalk = new Geo();
  const group = new THREE.Group();
  group.name = "cell " + gx + "," + gy;
  const index = new RoadIndex(cell.roads);
  const terrainMeshes = buildTerrainMeshes(cell, mats, boundary, H, stride, sea, index);
  for (const m of terrainMeshes) group.add(m);
  if (!cell.terrain) addFlatGround(ground, gx, gy, boundary);
  const walk = rgb("#a7a399"), granite = rgb("#9a9890"), skirt = rgb("#7d7a72");
  const lines = cell.roads.map(rd => densify(rd.pts, seg));
  const roadPalette = (rd, i) => {
    const name = String(rd.name || "").toLowerCase(), id = String(rd.id || i);
    const recent = /washington|(?:ma|rt|route)\s*[- ]?114/.test(name), worn = /gedney|margin/.test(name);
    const seed = hash(`${id}:${name}`), variation = 0.97 + ((seed % 601) / 10000); // stable ±3%
    const base = recent ? "#5b5b5a" : worn ? "#6c6b68" : (seed & 1 ? "#5f5f5d" : "#656462");
    return rgb(base, variation);
  };
  const pointOnPolyline = (pts, distance) => {
    let run = 0;
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1], b = pts[k], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (run + length >= distance || k === pts.length - 1) {
        const f = Math.max(0, Math.min(1, (distance - run) / (length || 1)));
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      }
      run += length;
    }
    return pts[pts.length - 1];
  };
  cell.roads.forEach((rd, i) => {
    // Raised concrete sidewalks with a granite curb face, trimmed where they would cross another
    // street's carriageway so intersections stay open. Skirts close the gap down to the terrain.
    const w = rd.width / 2, lw = WALK_Y + (i % 3) * 0.004, asphalt = roadPalette(rd, i);
    const open = (x, z) => index.at(x, z, i, 0.2) !== 2;
    // GIS left/right sidewalks follow the digitised direction: right = positive offsets, left = negative.
    if (rd.sideR) { addRibbon(sidewalk, lines[i], [w + rd.sideR, w], lw, walk, 4, H, open); addCurb(curb, lines[i], w, ROAD_Y - 0.02, lw, granite, -1, H, open); addCurb(roadEdge, lines[i], w + rd.sideR, -0.15, lw, skirt, 1, H, open); }
    else addCurb(roadEdge, lines[i], w, -0.15, ROAD_Y, asphalt, 1, H, open);
    if (rd.sideL) { addRibbon(sidewalk, lines[i], [-w, -w - rd.sideL], lw, walk, 4, H, open); addCurb(curb, lines[i], -w, ROAD_Y - 0.02, lw, granite, 1, H, open); addCurb(roadEdge, lines[i], -w - rd.sideL, -0.15, lw, skirt, -1, H, open); }
    else addCurb(roadEdge, lines[i], -w, -0.15, ROAD_Y, asphalt, -1, H, open);
    addRibbon(ground, lines[i], [w, 0, -w], ROAD_Y, asphalt, 5, H);
    // A few hard-edged tar repairs break up the uniform roadway without another material or draw call.
    // The road id and cell seed keep their layout stable across streaming and reloads.
    const length = lines[i].reduce((sum, p, k) => k ? sum + Math.hypot(p[0] - lines[i][k - 1][0], p[1] - lines[i][k - 1][1]) : 0, 0);
    const patchRand = random(hash(`${rd.id}:${gx}:${gy}:asphalt-patches`));
    const patchCount = length > 100 ? 2 : length > 28 ? 1 : 0;
    for (let n = 0; n < patchCount; n++) {
      if (patchRand() < 0.3 || length < 18) continue;
      const center = 7 + patchRand() * Math.max(0, length - 14), halfLength = 0.9 + patchRand() * 1.5;
      const lateral = (patchRand() - 0.5) * Math.max(0, rd.width - 3.2);
      const a = pointOnPolyline(lines[i], Math.max(0, center - halfLength)), b = pointOnPolyline(lines[i], Math.min(length, center + halfLength));
      const delta = Math.hypot(b[0] - a[0], b[1] - a[1]); if (delta < 0.5) continue;
      const tx = (b[0] - a[0]) / delta, tz = (b[1] - a[1]) / delta, nx = -tz * lateral, nz = tx * lateral;
      addRibbon(ground, [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz]], [-0.58, 0.58], ROAD_Y + 0.004, rgb("#4a4946"), 5, H);
    }
  });
  // The Gedney / Margin square: hand-modelled civic buildings and streetscape (square.js).
  const sq = buildSquareStreets(cell, H, mats, lines);
  // Hand-built Salem frontages keyed by footprint source ID (frontages.js).
  const fr = beginFrontages(cell, H, mats);

  const colliders = [];
  for (const b of cell.buildings) {
    const custom = buildSquareBuilding(b, H, mats, sq, roofs) || (fr && fr.building(b, roofs));
    if (custom) { colliders.push(custom); continue; }
    const r = random(hash(b.id));
    const kitted = buildGenericBuilding(b, H, mats, { walls, bricks, roofs }, { rand: r, gx, gy, quality: opts.quality });
    if (kitted) { colliders.push(kitted); continue; }
    const pal = b.area > 650 ? WALLS_LARGE : WALLS_SMALL;
    const wallHex = pal[Math.floor(r() * pal.length)], wallC = rgb(wallHex), wg = BRICK.has(wallHex) ? bricks : walls;
    const roofC = rgb(ROOFS[Math.floor(r() * ROOFS.length)]);
    let gmin = Infinity, gmax = -Infinity, gsum = 0;
    for (const [x, z] of b.ring) { const h = H(x, z); gmin = Math.min(gmin, h); gmax = Math.max(gmax, h); gsum += h; }
    const gmean = gsum / b.ring.length, top = Math.max(gmean + b.h, gmax + 2.6), base = gmin - 0.6;
    addWalls(wg, b, wallC, base, top, H);
    let pitched = false;
    if (b.area < 520 && b.ring.length <= 12) {
      const box = orientedBox(b.ring);
      if (box && b.area / box.area > 0.8 && r() < 0.9) { addPitchedRoof(wg, roofs, b, box, wallC, roofC, r() < 0.35, top); pitched = true; }
    }
    if (!pitched) addFlatRoof(roofs, b, rgb(ROOFS[0], 0.9 + r() * 0.2), top);
    colliders.push({ ring: b.ring, box: b.box, top, base });
  }

  const posts = new Geo(), lanterns = new Geo(), pools = new Geo();
  const hp = sq ? sq.halos : [];
  const haloGeo = addLamps(cell, lines, H, posts, lanterns, pools, hp);
  if (sq) { colliders.push(...sq.colliders); sq.flushLights(posts, pools); }
  // cast: buildings, lamps, trees; receive: everything solid
  const surfaceMeshes = [];
  for (const [geo, mat, cast, profile] of [
    [ground, mats.ground, false, "asphalt"], [roadEdge, mats.roadEdge, false, "roadEdge"],
    [curb, mats.curb, false, "curb"], [sidewalk, mats.sidewalks, false, "sidewalk"],
    [walls, mats.walls, true], [bricks, mats.wallsBrick, true], [roofs, mats.roofs, true],
    [posts, mats.posts, true], [lanterns, mats.lanterns, false], [pools, mats.pools, false]
  ]) {
    if (!geo || geo.empty) continue;
    const m = new THREE.Mesh(geo.build(), mat); m.matrixAutoUpdate = false; m.castShadow = cast; m.receiveShadow = mat !== mats.pools;
    if (profile) {
      m.userData.salemSurfaceProfile = profile;
      m.userData.salemSurfaceId = `salem-cell:${gx}:${gy}/surface:${profile}`;
      surfaceMeshes.push(m);
    }
    group.add(m);
  }
  const cellSurfaceId = `salem-cell:${gx}:${gy}`;
  group.userData.salemSurfaceCellId = cellSurfaceId;
  group.userData.salemSurfaceIds = surfaceMeshes.map(m => m.userData.salemSurfaceId);
  const sky = mats.ground.userData?.salemSky;
  if (sky?.registerSurfaceCell) sky.registerSurfaceCell(cellSurfaceId, surfaceMeshes, group);
  else {
    const clearSurfaceIds = () => {
      for (const m of surfaceMeshes) delete m.userData.salemSurfaceId;
      group.userData.salemSurfaceIds.length = 0;
      group.removeEventListener("removed", clearSurfaceIds);
    };
    group.addEventListener("removed", clearSurfaceIds);
  }
  if (haloGeo) { const h = new THREE.Points(haloGeo, mats.halos); h.matrixAutoUpdate = false; h.renderOrder = 3; group.add(h); }
  if (fr) { colliders.push(...fr.colliders); for (const [geo, mat, cast] of fr.meshes()) { const m = new THREE.Mesh(geo.build(), mat); m.matrixAutoUpdate = false; m.castShadow = cast; m.receiveShadow = true; group.add(m); } }
  if (sq) for (const [geo, mat, cast] of sq.meshes()) {
    const m = new THREE.Mesh(geo.build(), mat); m.matrixAutoUpdate = false; m.castShadow = cast; m.receiveShadow = true; group.add(m);
  }
  // Drop trees whose trunk would stand in a carriageway (GIS tree points can sit on the road centreline).
  const allTrees = (sq ? cell.trees.concat(sq.trees) : cell.trees).filter(t => index.at(t.x, t.z, -1, 0.4) !== 2);
  if (allTrees.length && !buildTreeKit(group, allTrees, H, mats, opts)) {
    const inst = new THREE.InstancedMesh(getTreeGeometry(), mats.trees, allTrees.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
    allTrees.forEach((t, i) => {
      const r = random(hash(t.id)), k = (t.k ?? 1) * (0.75 + r() * 0.6);
      q.setFromEuler(e.set(0, r() * 6.28, 0)); s.set(k, k * (0.9 + r() * 0.3), k); p.set(t.x, H(t.x, t.z) - 0.1 + (t.y ?? 0), t.z);
      inst.setMatrixAt(i, m4.compose(p, q, s));
      inst.setColorAt(i, col.set(t.c || GREENS[Math.floor(r() * GREENS.length)]));
    });
    inst.computeBoundingSphere(); inst.castShadow = inst.receiveShadow = true;
    group.add(inst);
  }
  const propPosts = [];
  colliders.push(...(buildProps(group, cell, { H, mats, index, lines, gx, gy, quality: opts.quality, colliders, posts: propPosts }) || []));
  group.updateMatrixWorld(true);
  return { group, colliders, trees: allTrees.filter(t => (t.k ?? 1) > 0.6).map(t => [t.x, t.z]).concat(sq ? sq.poles : [], propPosts), roads: cell.roads, index, extraPaved: sq ? sq.paved : [], count: cell.buildings.length, terrainMeshes, stride, cell };
}

export function disposeGroup(group) {
  group.traverse(o => { if (o.geometry && o.geometry !== treeGeo) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); });
}
