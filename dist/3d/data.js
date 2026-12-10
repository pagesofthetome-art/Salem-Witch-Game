// Salem 3D — data layer.
// Loads the bundled GIS snapshot (manifest, boundary, 256 m cells) and converts it
// into renderer-neutral records in game coordinates: x = east, z = -north, 1 unit = 1 m.
// Nothing here touches three.js, so other renderers or tools can reuse it.

export const CELL_SIZE = 256;
const FT = 0.3048;

// Manifest grid_x = cellIndex(x), grid_y = cellIndex(z) in game coordinates (z = -north).
export function cellIndex(v) { return Math.floor((v + CELL_SIZE / 2) / CELL_SIZE); }
export function cellKey(gx, gy) { return gx + "," + gy; }

export function hash(v) {
  let n = 2166136261;
  for (const c of String(v)) { n ^= c.charCodeAt(0); n = Math.imul(n, 16777619); }
  return n >>> 0;
}
export function random(seed) {
  let n = seed || 1;
  return () => { n ^= n << 13; n ^= n >>> 17; n ^= n << 5; return (n >>> 0) / 4294967296; };
}

async function getJson(url, timeoutMs = 15000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) throw Error("HTTP " + r.status + " for " + url);
    return await r.json();
  } finally { clearTimeout(t); }
}

// Signed area in the x/z plane; positive means the outward normal of edge a->b is (dz, -dx).
export function signedArea(ring) {
  let s = 0;
  for (let i = 0, n = ring.length; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
}

function toRing(coords) {
  const ring = coords.map(([e, n]) => [e, -n]);
  const f = ring[0], l = ring[ring.length - 1];
  if (ring.length > 1 && f[0] === l[0] && f[1] === l[1]) ring.pop();
  return ring;
}

function bbox(ring, pad = 0) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of ring) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  return [x0 - pad, z0 - pad, x1 + pad, z1 + pad];
}

// Height estimate. Source footprints carry no height or story fields in this snapshot,
// so this is a procedural estimate (same rule as the Canvas 2D preview), not a survey.
function estimateHeight(f, area) {
  for (const [k, v] of Object.entries(f)) {
    const n = Number(v);
    if (!(n > 0)) continue;
    if (/height.*(ft|feet)/i.test(k)) return { h: Math.min(35, n * FT), floors: Math.max(1, Math.round(n * FT / 3)), measured: true };
    if (/height/i.test(k)) return { h: Math.min(35, n), floors: Math.max(1, Math.round(n / 3)), measured: true };
    if (/(stor(y|ies)|floors|levels)/i.test(k)) return { h: Math.min(35, n * 3.05 + 1), floors: Math.round(n), measured: true };
  }
  const r = random(hash(f.id));
  const floors = area > 1700 ? 3 + Math.floor(r() * 4) : area > 650 ? 2 + Math.floor(r() * 3) : 1 + Math.floor(r() * 3);
  return { h: Math.min(30, 2.8 * floors + 1.2), floors, measured: false };
}

function normalizeBuilding(f) {
  const ring = toRing(f.geometry.coordinates[0]);
  if (ring.length < 3) return null;
  let a = signedArea(ring);
  if (a < 0) { ring.reverse(); a = -a; }
  if (a < 4) return null;
  const est = estimateHeight(f, a);
  return { id: f.id, ring, area: a, h: est.h, floors: est.floors, measured: est.measured, box: bbox(ring) };
}

function normalizeRoad(f) {
  const g = f.geometry;
  const lines = g.type === "MultiLineString" ? g.coordinates : [g.coordinates];
  const w = Number(f.surface_width_source_value) || 0;
  const width = w > 6 ? w * FT : 7.3; // source width in feet when present; else a typical 24 ft street
  const sl = Number(f.left_sidewalk_source_value) || 0, sr = Number(f.right_sidewalk_source_value) || 0;
  const name = String(f.street_name || "").trim();
  return lines.filter(l => l.length > 1).map(l => ({
    id: f.id, name, width, measuredWidth: w > 6,
    sideL: sl > 0 ? Math.min(12, sl) * FT : 0, sideR: sr > 0 ? Math.min(12, sr) * FT : 0,
    pts: l.map(([e, n]) => [e, -n])
  }));
}

function normalizeTree(f) {
  const name = String(f.common_name || "");
  if (/stump|vacant|pit/i.test(name)) return null;
  const [e, n] = f.geometry.coordinates;
  return { id: f.id, x: e, z: -n, name };
}

function normalizePark(f) {
  const rings = f.geometry.coordinates.map(toRing).filter(r => r.length >= 3);
  if (!rings.length) return null;
  return { id: f.id, name: f.name || "Park", rings };
}

export function normalizeCell(raw) {
  const out = { buildings: [], roads: [], trees: [], parks: [] };
  for (const f of raw.features || []) {
    try {
      if (f.kind === "building" && f.geometry?.type === "Polygon") { const b = normalizeBuilding(f); if (b) out.buildings.push(b); }
      else if (f.kind === "road") out.roads.push(...normalizeRoad(f));
      else if (f.kind === "tree" && f.geometry?.type === "Point") { const t = normalizeTree(f); if (t) out.trees.push(t); }
      else if (f.kind === "park" && f.geometry?.type === "Polygon") { const p = normalizePark(f); if (p) out.parks.push(p); }
    } catch (e) { /* skip malformed feature */ }
  }
  return out;
}

// Municipal boundary with z-banded edges for fast point-in-polygon tests.
export class Boundary {
  constructor(ring) {
    this.ring = ring;
    this.band = 64;
    this.bands = new Map();
    for (let i = 0, n = ring.length; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n];
      const z0 = Math.min(a[1], b[1]), z1 = Math.max(a[1], b[1]);
      for (let k = Math.floor(z0 / this.band); k <= Math.floor(z1 / this.band); k++) {
        if (!this.bands.has(k)) this.bands.set(k, []);
        this.bands.get(k).push(a[0], a[1], b[0], b[1]);
      }
    }
  }
  contains(x, z) {
    const e = this.bands.get(Math.floor(z / this.band));
    if (!e) return false;
    let inside = false;
    for (let i = 0; i < e.length; i += 4) {
      const ax = e[i], az = e[i + 1], bx = e[i + 2], bz = e[i + 3];
      if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inside = !inside;
    }
    return inside;
  }
}

// Bare-earth terrain for one 256 m cell: n x n node heights (metres, NAVD88) at `step` spacing,
// row j at z = z0 + j*step, column i at x = x0 + i*step; `w` marks hydro-flattened water nodes.
export function decodeTerrain(raw) {
  const n = raw.nodes, delta = !!raw.height_cm_delta_int16_le_b64;
  const bin = atob(delta ? raw.height_cm_delta_int16_le_b64 : raw.height_cm_int16_le_b64), h = new Float32Array(n * n);
  const cm = new Int32Array(n * n);
  for (let k = 0; k < n * n; k++) { let v = bin.charCodeAt(2 * k) | (bin.charCodeAt(2 * k + 1) << 8); if (v > 32767) v -= 65536; cm[k] = v; }
  if (delta) {                 // v[0,0] absolute; column 0 deltas go down, others go along the row
    for (let j = 0; j < n; j++) {
      if (j > 0) cm[j * n] += cm[(j - 1) * n];
      for (let i = 1; i < n; i++) cm[j * n + i] += cm[j * n + i - 1];
    }
  }
  for (let k = 0; k < n * n; k++) h[k] = cm[k] / 100;
  const wb = atob(raw.water_bits_le_b64), w = new Uint8Array(n * n);
  for (let k = 0; k < n * n; k++) w[k] = (wb.charCodeAt(k >> 3) >> (k & 7)) & 1;
  return { x0: raw.origin_xz_m[0], z0: raw.origin_xz_m[1], step: raw.step_m, n, h, w, min: raw.min_m, max: raw.max_m };
}
// Bilinear height inside one terrain cell, clamped to its edges.
export function sampleTerrain(t, x, z) {
  const n = t.n, fx = Math.max(0, Math.min(n - 1.0001, (x - t.x0) / t.step)), fz = Math.max(0, Math.min(n - 1.0001, (z - t.z0) / t.step));
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * n + i, h = t.h;
  return (h[k] * (1 - u) + h[k + 1] * u) * (1 - v) + (h[k + n] * (1 - u) + h[k + n + 1] * u) * v;
}

export class SalemData {
  constructor(base) { this.base = base.endsWith("/") ? base : base + "/"; this.cells = new Map(); this.terrainCells = new Map(); this.sea = 0; }
  async init() {
    const [manifest, boundary, terrain] = await Promise.all([
      getJson(this.base + "manifest.json"), getJson(this.base + "boundary.json"),
      getJson(this.base + "terrain/index.json").catch(() => null)
    ]);
    if (!Array.isArray(manifest.cells) || !boundary.geometry?.coordinates) throw Error("Bundled Salem map index is incomplete.");
    this.manifest = manifest;
    for (const c of manifest.cells) this.cells.set(cellKey(c.grid_x, c.grid_y), c);
    if (terrain?.cells) {
      this.terrainIndex = terrain; this.sea = terrain.sea_surface_m ?? 0;
      for (const c of terrain.cells) this.terrainCells.set(cellKey(c.grid_x, c.grid_y), c);
    }
    const g = boundary.geometry;
    const outer = g.type === "MultiPolygon" ? g.coordinates[0][0] : g.coordinates[0];
    this.boundary = new Boundary(toRing(outer));
    const s = manifest.recommended_spawn_xz_m || [0, 0];
    this.spawn = { x: s[0], z: s[1] };
    return this;
  }
  has(gx, gy) { const k = cellKey(gx, gy); return this.cells.has(k) || this.terrainCells.has(k); }
  // Returns { buildings, roads, trees, parks, terrain } (terrain may be null; features may be empty).
  async loadCell(gx, gy) {
    const k = cellKey(gx, gy), c = this.cells.get(k), t = this.terrainCells.get(k);
    if (!c && !t) return null;
    const [raw, traw] = await Promise.all([
      c ? getJson(this.base + c.path) : Promise.resolve({ features: [] }),
      t ? getJson(this.base + t.path).catch(() => null) : Promise.resolve(null)
    ]);
    const cell = normalizeCell(raw);
    cell.terrain = traw ? decodeTerrain(traw) : null;
    return cell;
  }
}
