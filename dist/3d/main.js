// Salem 3D — scene, streaming, input, collision and HUD.
import * as THREE from "three";
import { SalemData, CELL_SIZE, cellIndex, cellKey, sampleTerrain } from "./data.js";
import { makeMaterials, buildCell, buildTerrainMeshes, disposeGroup } from "./meshes.js";
import { Sky } from "./sky.js";
import { assetURL } from "./assets.js";
import { createCharacterSystem } from "./characters.js";
import { createPost } from "./post.js";
import { loadPBR, createPBR } from "./pbr.js";
import { createGroundMaps } from "./ground.js";

const $ = id => document.getElementById(id);
const WALK = 1.35, JOG = 2.7, EYE = 1.62, RADIUS = 0.35;
const MOBILE = matchMedia("(pointer: coarse)").matches || /Android|iPhone|iPad/i.test(navigator.userAgent);
// Low is the floor: Direct3D 8.1-class look (vertex colour × texture, fog, no shadows).
// fine: cells within this ring use every 2 m terrain node; others use 4 m (-1 = never).
const QUALITY = {
  low: { label: "Low", radius: 1, fine: -1, fog: [55, 230], pr: 1, aniso: 1 },
  medium: { label: "Medium", radius: 2, fine: 1, fog: [90, 380], pr: 2, aniso: 8 },
  high: { label: "High", radius: 3, fine: 2, fog: [140, 620], pr: 2.5, aniso: 16 },
  // Ultra (S25-class phones, desktop): High's city plus 4x MSAA, GTAO, bloom, 4096 sun shadows (post.js).
  ultra: { label: "Ultra", radius: 3, fine: 3, fog: [170, 700], pr: 2.5, aniso: 16 },
  // Epic (desktop GPU, e.g. a cloud gaming PC): 11 x 11 cells (about 2.8 km across), 2 m terrain out to 4 rings,
  // 8x MSAA with finer AO, 8192 sun shadows over a wider area, more shadowed street lamps and more pedestrians.
  epic: { label: "Epic (PC)", radius: 5, fine: 4, fog: [260, 1350], pr: 2.5, aniso: 16, boot: 3, inflight: 6 }
};
const ORDER = ["low", "medium", "high", "ultra", "epic"];
const POST = q => q === "ultra" || q === "epic";                                   // tiers that use post.js
const buildQuality = () => POST(state.quality) ? "high" : state.quality;           // modules treat Ultra/Epic as High
const MAX_CLIMB = 1.0;          // rise/run: steeper than 45 degrees (ledges, retaining walls) cannot be walked up

function setStatus(msg, state) { $("statusText").textContent = msg; $("statusDot").className = "dot" + (state ? " " + state : ""); }

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: $("scene"), antialias: !MOBILE, powerPreference: "high-performance" });
} catch (e) {
  setStatus("WebGL is not available in this browser.", "error");
  $("loadMessage").textContent = "This renderer needs WebGL 2. Try a current Chrome, Edge, Firefox or Safari.";
  throw e;
}
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, 1, 0.25, 700);
camera.rotation.order = "YXZ";
const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
const sun = new THREE.DirectionalLight(0xffffff, 1);
sun.position.set(-0.45, 1, 0.3);
scene.add(hemi, sun, sun.target);
sun.shadow.camera.near = 1; sun.shadow.camera.far = 340; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
scene.fog = new THREE.Fog(0xb8c4c9, 90, 380);

// Sea plane at the lidar's hydro-flattened sea surface (moved under the player each frame).
// Where no terrain cell is loaded (open harbour, or far beyond the city) this plane is what you see.
const outside = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshLambertMaterial({ color: 0x45677f }));
outside.rotation.x = -Math.PI / 2; outside.position.y = -0.15;
scene.add(outside);

// Third-person figure: simple cloaked walker, built from primitives.
const avatar = new THREE.Group();
{
  const lam = c => new THREE.MeshLambertMaterial({ color: c, flatShading: true });
  const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.32, 7), lam(0x2b2433)); cloak.position.y = 0.66;
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 0), lam(0xd9b8a0)); head.position.y = 1.42;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 10), lam(0x16131a)); brim.position.y = 1.53;
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.5, 7), lam(0x16131a)); hat.position.set(0, 1.78, -0.04); hat.rotation.x = -0.18;
  avatar.add(cloak, head, brim, hat);
  for (const m of avatar.children) m.castShadow = true;
  avatar.visible = false;
  scene.add(avatar);
}

const state = {
  data: null, mats: null, quality: MOBILE ? "medium" : "ultra", third: false, camDist: 4.4,
  player: { x: 0, z: 0, yaw: 0, pitch: -0.08 }, keys: new Set(), stick: { x: 0, y: 0, id: null, ox: 0, oy: 0 },
  look: { id: null, x: 0, y: 0 }, cells: new Map(), terrain: new Map(), groundY: 0, pending: new Set(), buildQueue: [], ready: false,
  prScale: 1, fpsEma: 60, slowTime: 0, bob: 0, chars: null
};
window.salem3d = state; // debugging hook for collaborators
state.assetURL = assetURL;  // GLB/PNG/JPG under dist/3d/assets/, in both the web and single-file builds
state.renderer = renderer; state.scene = scene;
const post = createPost(renderer, scene, camera); state.post = post;
try { const q = localStorage.getItem("salem3d.quality"); if (QUALITY[q]) state.quality = q; } catch (e) { }

function applyQuality() {
  const q = QUALITY[state.quality];
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, q.pr) * state.prScale);
  if (state.sky) {
    state.sky.setQuality(state.quality);
    const sh = state.sky.shadow, on = !!sh;
    if (on !== renderer.shadowMap.enabled || (on && sun.shadow.mapSize.x !== sh[0])) {
      renderer.shadowMap.enabled = on; sun.castShadow = on;
      if (on) {
        sun.shadow.mapSize.set(sh[0], sh[0]); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
        Object.assign(sun.shadow.camera, { left: -sh[1], right: sh[1], top: sh[1], bottom: -sh[1] }); sun.shadow.camera.updateProjectionMatrix();
      }
      scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; });
    }
  }
  post.setEnabled(POST(state.quality), state.quality === "epic");
  state.pbr?.setEnabled(state.quality === "high" || POST(state.quality));   // photo PBR twins (pbr.js)
  if (state.pbr?.enabled && state.ground) for (const c of state.cells.values()) state.ground.bind(c.gx, c.gy);
  if (state.sky) post.setEnvironment(state.quality !== "low", state.sky.dome);
  camera.far = q.fog[1] + 30; camera.updateProjectionMatrix();
  if (state.mats) for (const t of Object.values(state.mats.tex)) { t.anisotropy = Math.min(q.aniso, renderer.capabilities.getMaxAnisotropy()); t.needsUpdate = true; }
  $("qualityBtn").textContent = "Quality: " + q.label;
  resize();
}
function updateSkyButtons() {
  $("weatherBtn").textContent = "Weather: " + state.sky.modeLabel();
}
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  post.resize();
}
addEventListener("resize", resize);

// ---------- terrain ----------
// Height (m, NAVD88) from whichever terrain cell covers (x, z); `fallback` terrain is clamped if none is loaded.
function heightAt(x, z, fallback) {
  const t = state.terrain.get(cellKey(cellIndex(x), cellIndex(z))) || fallback;
  return t ? sampleTerrain(t, x, z) : (state.data ? state.data.sea + 2 : 0);
}
function waterAt(x, z) {
  const t = state.terrain.get(cellKey(cellIndex(x), cellIndex(z)));
  if (!t) return false;
  const i = Math.round((x - t.x0) / t.step), j = Math.round((z - t.z0) / t.step);
  return i >= 0 && j >= 0 && i < t.n && j < t.n && t.w[j * t.n + i] === 1;
}

// ---------- streaming ----------
function wantedCells() {
  const { x, z } = state.player, r = QUALITY[state.quality].radius;
  const gx = cellIndex(x), gy = cellIndex(z), list = [];
  for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (state.data.has(gx + i, gy + j)) list.push([gx + i, gy + j, i * i + j * j]);
  return list.sort((a, b) => a[2] - b[2]);
}
function updateStreaming() {
  const want = wantedCells(), keep = new Set(want.map(([a, b]) => cellKey(a, b)));
  const r = QUALITY[state.quality].radius + 1, gx = cellIndex(state.player.x), gy = cellIndex(state.player.z);
  for (const [k, c] of state.cells) {
    if (keep.has(k)) continue;
    if (Math.abs(c.gx - gx) > r || Math.abs(c.gy - gy) > r) { scene.remove(c.group); disposeGroup(c.group); state.cells.delete(k); state.terrain.delete(k); }
  }
  for (const [cx, cy] of want) {
    const k = cellKey(cx, cy);
    if (state.cells.has(k) || state.pending.has(k) || state.pending.size >= (QUALITY[state.quality].inflight || 3)) continue;
    state.pending.add(k);
    state.data.loadCell(cx, cy).then(cell => { if (cell) queueCell(k, cx, cy, cell); })
      .catch(err => { console.warn("cell", k, err); setStatus("A map cell failed to load (" + k + ").", "error"); })
      .finally(() => state.pending.delete(k));
  }
}
function queueCell(k, cx, cy, cell) {
  if (cell.terrain) state.terrain.set(k, cell.terrain);      // available to neighbours before meshing
  state.buildQueue.push({ k, cx, cy, cell });
}
function wantedStride(cx, cy) {
  const f = QUALITY[state.quality].fine, d = Math.max(Math.abs(cx - cellIndex(state.player.x)), Math.abs(cy - cellIndex(state.player.z)));
  return d <= f ? 1 : 2;
}
function relod() {                     // swap one cell's terrain mesh to the detail level its distance calls for
  for (const c of state.cells.values()) {
    if (!c.cell.terrain) continue;
    const want = wantedStride(c.gx, c.gy);
    if (want === c.stride) continue;
    for (const m of c.terrainMeshes) { c.group.remove(m); m.geometry.dispose(); }
    c.terrainMeshes = buildTerrainMeshes(c.cell, state.mats, state.data.boundary, (x, z) => heightAt(x, z, c.cell.terrain), want, state.data.sea);
    for (const m of c.terrainMeshes) c.group.add(m);
    c.stride = want;
    return;
  }
}
function buildOne() {
  const job = state.buildQueue.shift(); if (!job) return relod();
  if (state.cells.has(job.k)) return;
  const own = job.cell.terrain, H = (x, z) => heightAt(x, z, own);
  const built = buildCell(job.cell, job.cx, job.cy, state.mats, state.data.boundary, H, { stride: wantedStride(job.cx, job.cy), sea: state.data.sea, quality: buildQuality(), cell: job.cell });
  built.gx = job.cx; built.gy = job.cy;
  if (state.pbr?.enabled) state.ground?.bind(job.cx, job.cy);
  state.cells.set(job.k, built); scene.add(built.group);
}

// ---------- collision ----------
function nearbyCells(x, z) {
  const gx = cellIndex(x), gy = cellIndex(z), out = [];
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const c = state.cells.get(cellKey(gx + i, gy + j)); if (c) out.push(c); }
  return out;
}
function inRing(ring, x, z) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
// Paving height above the bare terrain: plazas and lots, raised sidewalks (curb step), carriageways.
function surfaceLift(x, z) {
  const c = state.cells.get(cellKey(cellIndex(x), cellIndex(z)));
  if (!c || !c.index) return 0;
  for (const p of c.extraPaved) {
    if (p.circle ? Math.hypot(x - p.circle[0], z - p.circle[1]) < p.circle[2] : inRing(p.ring, x, z)) return p.lift;
  }
  const k = c.index.at(x, z);
  return k === 2 ? 0.24 : k === 1 ? 0.38 : 0;
}
function pushOut(pos) {
  for (const c of nearbyCells(pos.x, pos.z)) {
    for (const b of c.colliders) {
      const bx = b.box;
      if (pos.x < bx[0] - RADIUS || pos.x > bx[2] + RADIUS || pos.z < bx[1] - RADIUS || pos.z > bx[3] + RADIUS) continue;
      let best = Infinity, px = 0, pz = 0;
      for (let i = 0, n = b.ring.length; i < n; i++) {
        const a = b.ring[i], e = b.ring[(i + 1) % n], dx = e[0] - a[0], dz = e[1] - a[1], L2 = dx * dx + dz * dz || 1;
        const t = Math.max(0, Math.min(1, ((pos.x - a[0]) * dx + (pos.z - a[1]) * dz) / L2));
        const qx = a[0] + dx * t, qz = a[1] + dz * t, d = (pos.x - qx) ** 2 + (pos.z - qz) ** 2;
        if (d < best) { best = d; px = qx; pz = qz; }
      }
      const inside = inRing(b.ring, pos.x, pos.z), d = Math.sqrt(best);
      if (inside || d < RADIUS) {
        let nx = pos.x - px, nz = pos.z - pz; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
        if (inside) { nx = -nx; nz = -nz; }
        pos.x = px + nx * RADIUS; pos.z = pz + nz * RADIUS;
      }
    }
    for (const [tx, tz] of c.trees) {
      const dx = pos.x - tx, dz = pos.z - tz, d = Math.hypot(dx, dz), m = RADIUS + 0.2;
      if (d < m && d > 1e-4) { pos.x = tx + dx / d * m; pos.z = tz + dz / d * m; }
    }
  }
}
function insideBuilding(x, z, y) {          // y is absolute height (m)
  for (const c of nearbyCells(x, z)) for (const b of c.colliders) {
    const bx = b.box; if (y > b.top + 2 || x < bx[0] || x > bx[2] || z < bx[1] || z > bx[3]) continue;
    if (inRing(b.ring, x, z)) return true;
  }
  return false;
}
function move(dx, dz) {
  const p = state.player, next = { x: p.x + dx, z: p.z + dz };
  pushOut(next); pushOut(next);
  const B = state.data.boundary, sea = state.data.sea;
  const h0 = heightAt(p.x, p.z);
  const ok = (x, z) => {                                                       // dry land, not a cliff face
    if (!B.contains(x, z) || waterAt(x, z)) return false;
    const h = heightAt(x, z), d = Math.hypot(x - p.x, z - p.z);
    return h > sea + 0.35 && (h - h0) <= MAX_CLIMB * Math.max(d, 0.02);
  };
  if (ok(next.x, next.z)) { p.x = next.x; p.z = next.z; return; }
  if (ok(next.x, p.z)) p.x = next.x; else if (ok(p.x, next.z)) p.z = next.z;
}
function findSpawn(x, z) {
  for (let r = 0; r < 120; r += 2) for (let a = 0; a < 16; a++) {
    const px = x + Math.cos(a / 16 * 6.283) * r, pz = z + Math.sin(a / 16 * 6.283) * r;
    if (state.data.boundary.contains(px, pz) && !waterAt(px, pz) && heightAt(px, pz) > state.data.sea + 0.5 && !insideBuilding(px, pz, heightAt(px, pz))) return { x: px, z: pz };
  }
  return { x, z };
}

// ---------- input ----------
// Touch layout (landscape): left half = 8-way stick where the thumb lands, right half = drag to orbit the camera,
// round Sprint button bottom-left. Bluetooth gamepads use the same scheme (standard mapping).
if (MOBILE) document.body.classList.add("touch");
const STEP = Math.PI / 4;
function eightWay(x, y, dead = 0.3) {                 // digital 8-way: snap to the nearest of 8 directions, full speed
  if (Math.hypot(x, y) < dead) return [0, 0];
  const a = Math.round(Math.atan2(y, x) / STEP) * STEP;
  return [Math.round(Math.cos(a) * 1e6) / 1e6, Math.round(Math.sin(a) * 1e6) / 1e6];
}
let wantLandscape = MOBILE;
async function goLandscape() {                         // needs a user gesture; fullscreen first, then lock (Android Chrome)
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    if (screen.orientation?.lock) await screen.orientation.lock("landscape");
  } catch (e) { /* embedded or unsupported: the rotate screen still asks */ }
  updateRotate();
}
const portrait = matchMedia("(orientation: portrait)");
function updateRotate() { $("rotate").classList.toggle("open", MOBILE && wantLandscape && portrait.matches); }
portrait.addEventListener?.("change", updateRotate); updateRotate();
$("landscapeBtn").onclick = () => goLandscape();
$("portraitBtn").onclick = () => { wantLandscape = false; updateRotate(); };
function setSprint(on) { state.sprint = on; state.sprintMoved = false; $("sprintBtn").classList.toggle("on", on); $("sprintBtn").setAttribute("aria-pressed", on); }
let sprintDown = 0, sprintWasOn = false;
$("sprintBtn").addEventListener("pointerdown", e => { e.preventDefault(); $("sprintBtn").setPointerCapture(e.pointerId); sprintWasOn = state.sprint; sprintDown = performance.now(); setSprint(true); });
$("sprintBtn").addEventListener("pointerup", () => { const held = performance.now() - sprintDown; if (held > 350 || sprintWasOn) setSprint(false); });
$("sprintBtn").addEventListener("pointercancel", () => setSprint(false));
$("sprintBtn").addEventListener("contextmenu", e => e.preventDefault());
let firstTouch = true;
function placeRestStick() { if (MOBILE && state.stick.id === null) { const s = $("stick"); s.style.left = Math.max(150, innerWidth * 0.2) + "px"; s.style.top = (innerHeight - 110) + "px"; s.classList.add("rest"); } }
placeRestStick(); addEventListener("resize", placeRestStick);
// Desktop: one-key shortcuts for every HUD button (V view, T +2 h, G weather, P quality, Home downtown, H/F1 help,
// F fullscreen). Movement keys are polled in frame(); toggles fire once per press.
const HOTKEYS = { KeyV: "viewBtn", KeyT: "timeBtn", KeyG: "weatherBtn", KeyP: "qualityBtn", Home: "homeBtn", KeyH: "helpBtn", F1: "helpBtn" };
function toggleHelp(open = !$("help").classList.contains("open")) {
  $("help").classList.toggle("open", open);
  if (open && document.pointerLockElement) document.exitPointerLock();
}
function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).catch(() => { });
}
addEventListener("keydown", e => {
  if (e.target.closest?.("button, input")) return;
  if (e.ctrlKey || e.altKey || e.metaKey) return;                           // leave browser shortcuts alone
  if (!e.repeat) {
    if (e.code === "Escape" && $("help").classList.contains("open")) { toggleHelp(false); return; }
    if (e.code === "KeyH" || e.code === "F1") { e.preventDefault(); toggleHelp(); return; }
    if (e.code === "KeyF") { toggleFullscreen(); return; }
    if (HOTKEYS[e.code] && state.ready) { $(HOTKEYS[e.code]).click(); return; }
  }
  state.keys.add(e.code); if (e.code.startsWith("Arrow") || e.code === "Space") e.preventDefault();
});
addEventListener("keyup", e => state.keys.delete(e.code));
addEventListener("blur", () => state.keys.clear());
const view = $("scene");
// Mouse look. Desktop: click the view to capture the mouse (pointer lock: move to look, no button held), Esc releases.
// If the browser refuses the lock (some embeds), click-and-drag still looks around.
const MOUSE_SENS = 0.0022;                                                  // radians per mouse count while captured
let mouseLocked = false;
async function lockMouse() {
  if (MOBILE || mouseLocked || !view.requestPointerLock) return;
  try { await view.requestPointerLock({ unadjustedMovement: true }); }       // raw mouse counts where supported
  catch (e) { try { await view.requestPointerLock(); } catch (e2) { /* drag-to-look remains */ } }
}
document.addEventListener("pointerlockchange", () => {
  mouseLocked = document.pointerLockElement === view;
  document.body.classList.toggle("locked", mouseLocked);
  if (mouseLocked) state.look.id = null;
});
document.addEventListener("mousemove", e => {
  if (!mouseLocked) return;
  const p = state.player;
  p.yaw -= e.movementX * MOUSE_SENS;
  p.pitch = Math.max(-1.25, Math.min(0.9, p.pitch - e.movementY * MOUSE_SENS));
});
view.addEventListener("wheel", e => {                                        // third person: wheel zooms the camera
  e.preventDefault();
  state.camDist = Math.max(1.8, Math.min(14, state.camDist * Math.exp(e.deltaY * 0.0012)));
}, { passive: false });
view.addEventListener("contextmenu", e => e.preventDefault());
view.addEventListener("pointerdown", e => {
  if (e.pointerType === "mouse" && e.button === 0 && state.ready && !mouseLocked) lockMouse();
  if (mouseLocked) return;
  try { view.setPointerCapture(e.pointerId); } catch (err) { /* a pending pointer-lock request can refuse capture */ }
  if (e.pointerType === "touch" && firstTouch) { firstTouch = false; if (wantLandscape) goLandscape(); }
  if (e.pointerType === "touch" && e.clientX < innerWidth * 0.5 && state.stick.id === null) {
    Object.assign(state.stick, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 });
    const s = $("stick"); s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px"; s.classList.remove("rest"); s.classList.add("on");
  } else if (state.look.id === null) Object.assign(state.look, { id: e.pointerId, x: e.clientX, y: e.clientY });
});
view.addEventListener("pointermove", e => {
  if (e.pointerId === state.stick.id) {
    let dx = (e.clientX - state.stick.ox) / 55, dy = (e.clientY - state.stick.oy) / 55; const l = Math.hypot(dx, dy);
    if (l > 1) { dx /= l; dy /= l; }
    state.stick.x = dx; state.stick.y = dy;
    const [sx, sy] = eightWay(dx, dy);                 // the knob clicks into the 8 directions the player walks
    $("knob").style.transform = sx || sy ? `translate(${sx * 38}px,${sy * 38}px)` : `translate(${dx * 38}px,${dy * 38}px)`;
  } else if (e.pointerId === state.look.id) {
    const k = e.pointerType === "touch" ? 0.0075 : 0.005;
    state.player.yaw -= (e.clientX - state.look.x) * k;
    state.player.pitch = Math.max(-1.25, Math.min(0.9, state.player.pitch - (e.clientY - state.look.y) * k));
    state.look.x = e.clientX; state.look.y = e.clientY;
  }
});
function endPointer(e) {
  if (e.pointerId === state.stick.id) { state.stick.id = null; state.stick.x = state.stick.y = 0; $("stick").classList.remove("on"); $("knob").style.transform = ""; placeRestStick(); }
  if (e.pointerId === state.look.id) state.look.id = null;
}
view.addEventListener("pointerup", endPointer); view.addEventListener("pointercancel", endPointer);

$("viewBtn").onclick = () => { state.third = !state.third; $("viewBtn").textContent = state.third ? "First person" : "Third person"; };
$("timeBtn").onclick = () => { state.sky.skip(2); };
$("weatherBtn").onclick = () => { state.sky.cycleMode(); updateSkyButtons(); };
$("qualityBtn").onclick = () => {
  state.quality = ORDER[(ORDER.indexOf(state.quality) + 1) % ORDER.length]; state.prScale = 1;
  try { localStorage.setItem("salem3d.quality", state.quality); } catch (e) { }
  applyQuality(); state.chars?.setQuality(); updateStreaming();
};
$("homeBtn").onclick = () => { const s = findSpawn(state.data.spawn.x, state.data.spawn.z); state.player.x = s.x; state.player.z = s.z; };
$("helpBtn").onclick = () => toggleHelp(true);
$("closeHelp").onclick = () => toggleHelp(false);

// Standard-mapping gamepad: left stick 8-way walk, right stick camera, LB/LT hold or L3 click to sprint, Y view.
const padPrev = [];
function pollGamepad(dt) {
  const out = { x: 0, y: 0, sprint: false };
  const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(g => g && g.connected) : null;
  if (!gp) return out;
  const ax = i => gp.axes[i] || 0, btn = i => !!gp.buttons[i]?.pressed, edge = i => { const p = btn(i), was = padPrev[i]; padPrev[i] = p; return p && !was; };
  [out.x, out.y] = eightWay(ax(0), ax(1), 0.35);
  const rx = Math.abs(ax(2)) > 0.15 ? ax(2) : 0, ry = Math.abs(ax(3)) > 0.15 ? ax(3) : 0;
  state.player.yaw -= rx * Math.abs(rx) * 2.8 * dt;
  state.player.pitch = Math.max(-1.25, Math.min(0.9, state.player.pitch - ry * Math.abs(ry) * 1.9 * dt));
  if (edge(10)) setSprint(!state.sprint);
  if (edge(3)) $("viewBtn").click();                    // Y: first/third person
  if (edge(2)) $("timeBtn").click();                    // X: +2 h
  if (edge(5)) $("weatherBtn").click();                 // RB: weather
  if (edge(8)) $("qualityBtn").click();                 // Back/View: quality
  if (edge(9)) toggleHelp();                            // Start/Menu: help
  if (edge(12)) state.camDist = Math.max(1.8, state.camDist / 1.25);   // d-pad up/down: third-person zoom
  if (edge(13)) state.camDist = Math.min(14, state.camDist * 1.25);
  out.sprint = btn(4) || btn(6);
  return out;
}

// ---------- HUD helpers ----------
const DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
function heading() { let d = (-state.player.yaw * 180 / Math.PI) % 360; if (d < 0) d += 360; return DIRS[Math.round(d / 45) % 8]; }
function nearestStreet() {
  const { x, z } = state.player; let best = 30, name = "";
  for (const c of nearbyCells(x, z)) for (const rd of c.roads) {
    if (!rd.name) continue;
    for (let i = 0; i < rd.pts.length - 1; i++) {
      const a = rd.pts[i], b = rd.pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L2));
      const d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
      if (d < best) { best = d; name = rd.name; }
    }
  }
  return name ? name.toLowerCase().replace(/\b\w/g, m => m.toUpperCase()) : "Off-street";
}

// ---------- main loop ----------
const clock = new THREE.Clock();
let hudTimer = 0, streamTimer = 0, frames = 0, fpsShown = 0, fpsTimer = 0;
const focus = new THREE.Vector3();
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, clock.getDelta());
  if (!state.ready) return;
  const p = state.player, k = state.keys;
  let fx = 0, fz = 0;
  if (k.has("KeyW") || k.has("ArrowUp")) fz += 1;
  if (k.has("KeyS") || k.has("ArrowDown")) fz -= 1;
  if (k.has("KeyD")) fx += 1;
  if (k.has("KeyA")) fx -= 1;
  if (k.has("ArrowLeft") || k.has("KeyQ")) p.yaw += 1.8 * dt;
  if (k.has("ArrowRight") || k.has("KeyE")) p.yaw -= 1.8 * dt;
  const [sx, sy] = eightWay(state.stick.x, state.stick.y); fx += sx; fz -= sy;
  const pad = pollGamepad(dt); fx += pad.x; fz -= pad.y;
  let mag = Math.hypot(fx, fz);
  if (mag > 0.05) { state.idle = 0; if (state.sprint) state.sprintMoved = true; }
  else if ((state.idle = (state.idle || 0) + dt) > 1.2 && state.sprint && state.sprintMoved) setSprint(false);   // sprint ends once you stop walking
  const jog = k.has("ShiftLeft") || k.has("ShiftRight") || state.sprint || pad.sprint;
  let actualSpeed = 0, movementYaw = p.yaw;
  if (mag > 0.05) {
    if (mag > 1) { fx /= mag; fz /= mag; mag = 1; }
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw), dx = fx * c - fz * s, dz = -fx * s - fz * c, dl = Math.hypot(dx, dz) || 1;
    // Tobler's hiking function, normalised to 1 on the flat: ~0.6x at a 10% climb, ~1.1x on a gentle descent
    const grade = (heightAt(p.x + dx / dl, p.z + dz / dl) - heightAt(p.x, p.z));
    const tobler = Math.min(1.15, Math.max(0.3, Math.exp(-3.5 * Math.abs(grade + 0.05)) / Math.exp(-3.5 * 0.05)));
    const sp = (jog ? JOG : WALK) * tobler * dt, oldX = p.x, oldZ = p.z;
    move(dx * sp, dz * sp);
    const movedX = p.x - oldX, movedZ = p.z - oldZ;
    actualSpeed = Math.hypot(movedX, movedZ) / Math.max(dt, 0.001);
    if (actualSpeed > 0.06) movementYaw = Math.atan2(-movedX, -movedZ);
    state.bob += dt * (jog ? 11 : 7.5) * mag;
  }
  const bobY = Math.sin(state.bob) * (jog ? 0.045 : 0.025);
  const gTarget = heightAt(p.x, p.z) + surfaceLift(p.x, p.z);
  state.groundY += (gTarget - state.groundY) * Math.min(1, dt * 12);
  if (Math.abs(gTarget - state.groundY) > 3) state.groundY = gTarget;            // teleports
  const gy = state.groundY;
  state.chars?.updatePlayer(dt, actualSpeed, movementYaw);
  state.chars?.updateNpcs(dt);

  const fwdX = -Math.sin(p.yaw), fwdZ = -Math.cos(p.yaw);
  if (state.third) {
    avatar.visible = true; avatar.position.set(p.x, gy + Math.abs(bobY), p.z); avatar.rotation.y = p.yaw;
    const pitch = Math.max(-1.3, Math.min(0.75, p.pitch - 0.25));          // third person: orbit from near-overhead to low
    let dist = state.camDist;
    for (let t = 0.35; t <= 1.0001; t += 0.1625) {
      const cx = p.x - fwdX * dist * t * Math.cos(pitch), cz = p.z - fwdZ * dist * t * Math.cos(pitch);
      const cy = gy + 1.7 - Math.sin(pitch) * dist * t;
      if (insideBuilding(cx, cz, cy) || heightAt(cx, cz) > cy - 0.3) { dist *= Math.max(0.2, t - 0.15); break; }
    }
    const camX = p.x - fwdX * dist * Math.cos(pitch), camZ = p.z - fwdZ * dist * Math.cos(pitch);
    camera.position.set(camX, Math.max(heightAt(camX, camZ) + 0.5, gy + 1.75 - Math.sin(pitch) * dist), camZ);
    camera.lookAt(p.x, gy + 1.45, p.z);
  } else {
    avatar.visible = false;
    camera.position.set(p.x, gy + EYE + bobY, p.z);
    camera.rotation.set(p.pitch, p.yaw, 0);
  }
  if (state.debugCam) { const d = state.debugCam; camera.position.set(d[0], d[1], d[2]); camera.lookAt(d[3], d[4], d[5]); }
  outside.position.set(p.x, state.data.sea + 0.25, p.z);
  focus.set(p.x, gy, p.z);
  state.sky.update(dt, { camera, sun, hemi, renderer, focus, ground: gy, sea: state.data.sea, fog: scene.fog, outside, baseFog: QUALITY[state.quality].fog, viewHeight: renderer.domElement.height });

  streamTimer -= dt; if (streamTimer <= 0) { streamTimer = 0.4; updateStreaming(); }
  buildOne();
  post.render(dt, 1 - (state.sky.dayK ?? 1));

  // adaptive resolution: drop render scale if the phone can't hold ~30 fps
  frames++; fpsTimer += dt;
  state.fpsEma += ((1 / Math.max(dt, 1e-3)) - state.fpsEma) * 0.05;
  // (No automatic resolution drop: quality first. Pick a lower preset if a device struggles.)
  if (fpsTimer >= 1) { fpsShown = Math.round(frames / fpsTimer); frames = 0; fpsTimer = 0; }
  hudTimer -= dt;
  if (hudTimer <= 0) {
    hudTimer = 0.4;
    $("place").textContent = nearestStreet();
    const ahead = heightAt(p.x + fwdX * 2, p.z + fwdZ * 2) - heightAt(p.x - fwdX * 2, p.z - fwdZ * 2);
    $("coords").textContent = heading() + " · elev " + gy.toFixed(1) + " m · grade " + Math.round(ahead / 4 * 100) + "% · " + Math.round(p.x) + " E, " + Math.round(-p.z) + " N";
    let n = 0; for (const c of state.cells.values()) n += c.count;
    const pedestrians = state.chars?.getNpcCount() || 0;
    $("sky").textContent = state.sky.label();
    $("statusText").textContent = n.toLocaleString() + " buildings · " + pedestrians + " pedestrians · " + state.cells.size + " cells · " + fpsShown + " fps" + (state.prScale < 1 ? " · res " + Math.round(state.prScale * 100) + "%" : "");
  }
}

// ---------- boot ----------
async function boot() {
  const base = document.querySelector('meta[name="salem-data"]')?.content || "../data/salem/";
  try {
    setStatus("Loading Salem map index…");
    const pbrMaps = loadPBR(assetURL, Math.min(8, renderer.capabilities.getMaxAnisotropy())).catch(e => { console.warn("Photo PBR maps unavailable; High uses canvas textures.", e); return null; });
    state.data = await new SalemData(base).init();
    state.mats = makeMaterials(1);
    state.sky = new Sky(scene, state.quality); state.sky.attach(state.mats, [outside.material, ...avatar.children.map(m => m.material)]);
    const sets = await pbrMaps;
    // Aerial ground maps (MassGIS 2025) for High/Ultra paving: brick sidewalks, paved frontage, road wear.
    state.ground = createGroundMaps(renderer, assetURL);
    const groundIndex = await state.ground.ready;
    if (sets) state.pbr = createPBR({ mats: state.mats, sky: state.sky, scene, sets, anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()), ground: groundIndex ? state.ground : null });
    state.chars = createCharacterSystem({
      scene, camera, avatar, state, $, setStatus, WALK, JOG, EYE, heightAt, surfaceLift,
      waterAt, insideBuilding, pushOut, move, assetURL, mobile: MOBILE, cellIndex, cellKey
    });
    await state.chars.init();
    applyQuality(); updateSkyButtons();
    Object.assign(state.player, state.data.spawn);
    const bootR = QUALITY[state.quality].boot ?? QUALITY[state.quality].radius;     // Epic: play after 7 x 7, stream the rest
    const pgx = cellIndex(state.player.x), pgy = cellIndex(state.player.z);
    const want = wantedCells().filter(([cx, cy]) => Math.max(Math.abs(cx - pgx), Math.abs(cy - pgy)) <= bootR);
    let done = 0;
    $("loadMessage").textContent = "Loading " + want.length + " nearby map cells…";
    await Promise.all(want.map(async ([cx, cy]) => {
      const cell = await state.data.loadCell(cx, cy).catch(() => null);
      if (cell) queueCell(cellKey(cx, cy), cx, cy, cell);
      done++; $("bar").style.width = Math.round(done / want.length * 100) + "%";
    }));
    while (state.buildQueue.length) buildOne();
    if (!state.cells.size) throw Error("No map cells loaded near downtown.");
    const s = findSpawn(state.player.x, state.player.z); state.player.x = s.x; state.player.z = s.z;
    state.groundY = heightAt(s.x, s.z);
    state.ready = true;
    setStatus("Ready", "ready");
    $("loading").classList.add("done");
  } catch (err) {
    console.error(err);
    setStatus("Salem map data could not be loaded.", "error");
    $("loadMessage").textContent = "The bundled GIS cells did not load: " + err.message;
  }
}
resize();
requestAnimationFrame(frame);
boot();
