// Salem 3D — the square bounded by Norman, Margin, Gedney and Holyoke Square, with Riley Plaza.
// Rebuilt by hand from the owner's aerial and street-level reference photos (reference only:
// no photo pixels are used). Building footprints and street centrelines are still the city GIS;
// heights, façades, roof forms, markings, lots, lamps and parked cars are estimates from the photos.
// Everything here is procedural: textures are drawn on canvases at load, geometry is merged per material.
import * as THREE from "three";
import { hash, random } from "./data.js";
import { Geo, RoadIndex, canvasTex, noiseFill, blotches, densify, addRibbon, addCurb, inRing, lightPool, ROAD_Y, WALK_Y } from "./meshes.js";

// Game coordinates: x = east, z = -north. Source and reference points below are written [east, north].
const G = ([e, n]) => [e, -n];
const _c = new THREE.Color();
function rgb(hex, k = 1) { _c.set(hex); return [_c.r * k, _c.g * k, _c.b * k]; }   // local: meshes.js imports this module
export const SQUARE = { x0: -140, x1: 135, z0: -65, z1: 105 };          // game-space box the module owns
export function inSquare(x, z) { return x > SQUARE.x0 && x < SQUARE.x1 && z > SQUARE.z0 && z < SQUARE.z1; }
const MARK_ROAD = "SAL-ROAD-CITY-565";                                   // Gedney St: present only in the square's cell

// ---------- textures (drawn in real colours; vertex colours only add shading) ----------
const PX = (g, m, sy, Hh) => Hh - m * sy;                                 // metres above tile bottom -> canvas y
function bricks(g, x0, y0, w, h, seed, base = [146, 64, 50], course = 5, len = 14, mortar = "#cbc3b6") {
  g.fillStyle = mortar; g.fillRect(x0, y0, w, h);
  const r = random(seed);
  for (let y = y0, row = 0; y < y0 + h; y += course, row++) {
    for (let x = x0 - (row % 2 ? len / 2 : 0); x < x0 + w; x += len) {
      const k = 0.82 + r() * 0.3, c = base.map(v => Math.min(255, Math.round(v * k)));
      g.fillStyle = "rgb(" + c + ")"; g.fillRect(Math.max(x0, x + 1), y + 1, Math.min(len - 1, x0 + w - x - 1), course - 1);
    }
  }
}
function glassFill(g, x, y, w, h, glow, lit, warm = true) {
  if (glow) {
    if (!lit) return;
    const gr = g.createRadialGradient(x + w / 2, y + h * 0.65, 2, x + w / 2, y + h * 0.65, Math.max(w, h) * 0.75);
    gr.addColorStop(0, warm ? "#fff0cc" : "#f4f7ff"); gr.addColorStop(1, warm ? "#d9923f" : "#9fb3c8");
    g.fillStyle = gr; g.fillRect(x, y, w, h); return;
  }
  const gr = g.createLinearGradient(x, y, x + w * 0.6, y + h);
  gr.addColorStop(0, "#5d6d7b"); gr.addColorStop(0.5, "#27323c"); gr.addColorStop(1, "#1b222a");
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.fillStyle = "rgba(255,255,255,.13)"; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w * 0.45, y); g.lineTo(x, y + h * 0.4); g.fill();
}
function muntins(g, x, y, w, h, cols, rows, color, t = 2) {
  g.fillStyle = color;
  for (let i = 1; i < cols; i++) g.fillRect(x + w * i / cols - t / 2, y, t, h);
  for (let j = 1; j < rows; j++) g.fillRect(x, y + h * j / rows - t / 2, w, t);
}

// Georgian Revival post office: granite base, arched ground-floor windows with keystones,
// stone string course, 12-over-12 upper sashes, dentilled white cornice. Tile: 2 bays × 11 m.
function drawPostOffice(g, W, Hh, glow) {
  const sx = W / 7.2, sy = Hh / 11, y = m => PX(g, m, sy, Hh), lit = [[1, 0], [0, 1]];
  g.fillStyle = "#000"; g.fillRect(0, 0, W, Hh);
  if (!glow) {
    bricks(g, 0, 0, W, Hh, 101, [150, 62, 47]);
    g.fillStyle = "#b8b4ab"; g.fillRect(0, y(1.0), W, y(0) - y(1.0));                       // granite base
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, y(0.5), W, 2); for (let x = 0; x < W; x += 64) g.fillRect(x, y(1.0), 2, y(0) - y(1.0));
    g.fillStyle = "#e9e5dc"; g.fillRect(0, y(5.65), W, y(5.3) - y(5.65));                    // string course
    g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(0, y(5.3), W, 3);
    g.fillStyle = "#ece8df"; g.fillRect(0, y(11), W, y(10.15) - y(11));                      // cornice
    g.fillStyle = "#cfcac0"; for (let x = 2; x < W; x += 11) g.fillRect(x, y(10.45), 6, y(10.2) - y(10.45));
    const gr = g.createLinearGradient(0, y(10.6), 0, y(10.15)); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.35)");
    g.fillStyle = gr; g.fillRect(0, y(10.6), W, y(10.15) - y(10.6));
  }
  for (let b = 0; b < 2; b++) {
    const cx = (b + 0.5) * 3.6 * sx;
    // ground floor: arched window, brick voussoirs and white keystone
    const ww = 1.5 * sx, x0 = cx - ww / 2, sill = y(1.45), spring = y(3.8), r = ww / 2;
    if (!glow) {
      g.fillStyle = "#b5604a"; g.beginPath(); g.arc(cx, spring, r + 0.28 * sx, Math.PI, 0); g.fill();
      g.fillStyle = "#f1eee6"; g.beginPath(); g.arc(cx, spring, r + 0.07 * sx, Math.PI, 0); g.fill(); g.fillRect(x0 - 0.07 * sx, spring, ww + 0.14 * sx, sill - spring);
      g.fillStyle = "#f1eee6"; g.fillRect(cx - 0.13 * sx, spring - r - 0.3 * sx, 0.26 * sx, 0.34 * sx);
      g.fillStyle = "#dedad0"; g.fillRect(x0 - 0.15 * sx, sill, ww + 0.3 * sx, 0.12 * sy);
    }
    g.save(); g.beginPath(); g.arc(cx, spring, r, Math.PI, 0); g.lineTo(x0 + ww, sill); g.lineTo(x0, sill); g.closePath(); g.clip();
    glassFill(g, x0, spring - r, ww, sill - spring + r, glow, lit[b][0]);
    if (!glow) {
      muntins(g, x0, spring, ww, sill - spring, 3, 4, "#f1eee6");
      g.strokeStyle = "#f1eee6"; g.lineWidth = 2;
      for (let k = 1; k < 4; k++) { const a = Math.PI + k * Math.PI / 4; g.beginPath(); g.moveTo(cx, spring); g.lineTo(cx + Math.cos(a) * r, spring + Math.sin(a) * r); g.stroke(); }
      g.fillStyle = "#f1eee6"; g.fillRect(x0, spring - 1, ww, 3);
    } else g.fillStyle = "#000", muntins(g, x0, spring, ww, sill - spring, 3, 4, "#000");
    g.restore();
    // upper floor: 12-over-12 sash with flat stone lintel
    const uw = 1.3 * sx, ux = cx - uw / 2, ut = y(8.85), ub = y(6.45);
    if (!glow) {
      g.fillStyle = "#f1eee6"; g.fillRect(ux - 0.08 * sx, ut - 0.08 * sy, uw + 0.16 * sx, ub - ut + 0.16 * sy);
      g.fillStyle = "#e6e2d8"; g.fillRect(ux - 0.25 * sx, y(9.2), uw + 0.5 * sx, y(8.9) - y(9.2)); g.fillRect(cx - 0.12 * sx, y(9.28), 0.24 * sx, y(8.9) - y(9.28));
      g.fillStyle = "#dedad0"; g.fillRect(ux - 0.15 * sx, ub + 0.06 * sy, uw + 0.3 * sx, 0.1 * sy);
    }
    glassFill(g, ux, ut, uw, ub - ut, glow, lit[b][1]);
    muntins(g, ux, ut, uw, ub - ut, 3, 8, glow ? "#000" : "#f1eee6"); g.fillStyle = glow ? "#000" : "#f1eee6"; g.fillRect(ux, (ut + ub) / 2 - 2, uw, 4);
  }
  if (!glow) noiseFill(g, W, Hh, 102, 228, 255, 1);
}

// The brick block west of the post office: tall poured-concrete plinth, big 9-light windows,
// soldier-course lintels, limestone coping. Tile: 2 bays × 10 m.
function drawCivicBlock(g, W, Hh, glow) {
  const sx = W / 8, sy = Hh / 10, y = m => PX(g, m, sy, Hh), lit = [[0, 1], [1, 0]];
  g.fillStyle = "#000"; g.fillRect(0, 0, W, Hh);
  if (!glow) {
    bricks(g, 0, 0, W, Hh, 111, [142, 70, 54]);
    g.fillStyle = "#aaa69d"; g.fillRect(0, y(1.8), W, y(0) - y(1.8));
    g.fillStyle = "rgba(0,0,0,.12)"; for (let m = 0.3; m < 1.8; m += 0.6) g.fillRect(0, y(m), W, 1);
    g.fillStyle = "#d8d2c4"; g.fillRect(0, y(10), W, y(9.45) - y(10)); g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(0, y(9.45), W, 3);
  }
  for (let b = 0; b < 2; b++) {
    const cx = (b + 0.5) * 4 * sx;
    if (!glow) { g.fillStyle = "#2b2e30"; g.fillRect(cx - 0.6 * sx, y(1.45), 1.2 * sx, 0.55 * sy); g.fillStyle = "#777"; for (let k = 1; k < 5; k++) g.fillRect(cx - 0.6 * sx + k * 0.24 * sx, y(1.45), 2, 0.55 * sy); }
    for (let f = 0; f < 2; f++) {
      const sill = 2.4 + f * 3.4, ww = 2.3 * sx, wh = 2.3 * sy, x0 = cx - ww / 2, top = y(sill + 2.3);
      if (!glow) {
        g.fillStyle = "#6e3529"; for (let x = x0 - 0.1 * sx; x < x0 + ww + 0.1 * sx; x += 6) g.fillRect(x, top - 0.28 * sy, 5, 0.26 * sy);
        g.fillStyle = "#f0ede6"; g.fillRect(x0 - 4, top - 4, ww + 8, wh + 8);
        g.fillStyle = "#d8d2c4"; g.fillRect(x0 - 0.12 * sx, y(sill), ww + 0.24 * sx, 0.12 * sy);
      }
      glassFill(g, x0, top, ww, wh, glow, lit[b][f]);
      muntins(g, x0, top, ww, wh, 3, 3, glow ? "#000" : "#f0ede6", 3);
    }
  }
  if (!glow) { blotches(g, W, Hh, 112, 24, 10, 40, 0.07); noiseFill(g, W, Hh, 113, 230, 255, 1); }
}

// One-storey storefronts: piers, plate glass, transom, sign band, cornice and parapet. Tile: 2 bays × 6 m.
function drawShop(g, W, Hh, glow, stone) {
  const sx = W / 8.4, sy = Hh / 6, y = m => PX(g, m, sy, Hh);
  const pier = stone ? "#d9d3c5" : null, band = stone ? "#8f2a25" : "#26392f";
  g.fillStyle = "#000"; g.fillRect(0, 0, W, Hh);
  if (!glow) {
    if (stone) { g.fillStyle = "#d9d3c5"; g.fillRect(0, 0, W, Hh); g.fillStyle = "rgba(0,0,0,.08)"; for (let m = 0.5; m < 6; m += 0.5) g.fillRect(0, y(m), W, 1); }
    else bricks(g, 0, 0, W, Hh, 121, [139, 66, 52]);
    g.fillStyle = stone ? "#ece7dc" : "#d7d0c2"; g.fillRect(0, y(4.55), W, y(4.2) - y(4.55)); g.fillRect(0, y(6), W, y(5.65) - y(6));
    g.fillStyle = "rgba(0,0,0,.3)"; g.fillRect(0, y(4.2), W, 3); g.fillRect(0, y(5.65), W, 2);
  }
  for (let b = 0; b < 2; b++) {
    const x0 = b * 4.2 * sx + 0.35 * sx, x1 = (b + 1) * 4.2 * sx - 0.35 * sx, w = x1 - x0;
    if (!glow) {
      g.fillStyle = band; g.fillRect(x0, y(4.15), w, y(3.45) - y(4.15));
      if (stone) { g.fillStyle = "#f3efe6"; g.font = "bold " + Math.round(0.42 * sy) + "px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(b ? "WINE · BEER" : "LIQUORS", (x0 + x1) / 2, y(3.8)); }
      else { g.fillStyle = "rgba(240,232,210,.8)"; for (let k = 0; k < 6; k++) g.fillRect(x0 + w * 0.15 + k * w * 0.12, y(3.95), w * 0.08, 0.28 * sy); }
      g.fillStyle = "#3a3f44"; g.fillRect(x0, y(0.5), w, y(0) - y(0.5));                  // kick plate
      if (pier) { g.fillStyle = pier; g.fillRect(b * 4.2 * sx, 0, 0.35 * sx, y(0)); g.fillRect((b + 1) * 4.2 * sx - 0.35 * sx, 0, 0.35 * sx, y(0)); }
    }
    glassFill(g, x0, y(3.4), w, y(0.5) - y(3.4), glow, true, false);
    if (!glow) {
      // window displays: a few soft colour blocks behind the glass
      const r = random(130 + b + (stone ? 7 : 0));
      for (let k = 0; k < 7; k++) { g.fillStyle = "hsla(" + Math.round(r() * 360) + ",45%,55%,.35)"; g.fillRect(x0 + r() * w * 0.85, y(0.6 + r() * 1.6), 0.25 * sx + r() * 0.4 * sx, 0.3 * sy + r() * 0.5 * sy); }
      g.fillStyle = "#4a4e52"; g.fillRect(x0, y(3.05), w, 4); g.fillRect(x0 + w / 2 - 2, y(3.4), 4, y(0.5) - y(3.4));
      g.strokeStyle = "#4a4e52"; g.lineWidth = 4; g.strokeRect(x0, y(3.4), w, y(0.5) - y(3.4));
      if (b === 1) { g.fillStyle = "#2c3034"; g.fillRect(x0 + w * 0.62, y(2.4), w * 0.24, y(0) - y(2.4)); glassFill(g, x0 + w * 0.65, y(2.3), w * 0.18, 0.9 * sy, false, false); }
    }
  }
  if (!glow) noiseFill(g, W, Hh, stone ? 131 : 132, 232, 255, 1);
}

// Precast office (Holyoke Square): beige piers between full-height bronze glass strips. Tile: 2 bays × 2 floors (6 × 7.2 m).
function drawOffice(g, W, Hh, glow) {
  const sx = W / 6, sy = Hh / 7.2, lit = [1, 0, 0, 1];
  g.fillStyle = "#000"; g.fillRect(0, 0, W, Hh);
  if (!glow) { g.fillStyle = "#cdbf9f"; g.fillRect(0, 0, W, Hh); blotches(g, W, Hh, 141, 20, 8, 30, 0.06); }
  for (let f = 0; f < 2; f++) for (let b = 0; b < 2; b++) {
    const x0 = (b * 3 + 0.4) * sx, w = 2.2 * sx, top = Hh - (f + 1) * 3.6 * sy, h = 3.6 * sy;
    if (!glow) { g.fillStyle = "#3a3632"; g.fillRect(x0, top, w, h); }
    glassFill(g, x0 + 3, top + 0.1 * sy, w - 6, 2.7 * sy, glow, lit[f * 2 + b], false);
    if (!glow) {
      g.fillStyle = "rgba(120,90,50,.18)"; g.fillRect(x0, top, w, h);
      g.fillStyle = "#5b544b"; g.fillRect(x0 + w / 2 - 2, top, 4, h); g.fillRect(x0, top + 2.8 * sy, w, 0.8 * sy);
      g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x0 + w, top, 4, h);
    } else g.fillStyle = "#000", g.fillRect(x0 + w / 2 - 2, top, 4, h);
  }
  if (!glow) noiseFill(g, W, Hh, 142, 232, 255, 1);
}

function makeSquareTextures(aniso) {
  const pair = (w, h, draw, clampV) => {
    const day = canvasTex(w, h, (g) => draw(g, w, h, false)), glow = canvasTex(w, h, (g) => draw(g, w, h, true));
    for (const t of [day, glow]) { if (clampV) t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = aniso; }
    return [day, glow];
  };
  const [po, poG] = pair(512, 768, drawPostOffice, true);
  const [civic, civicG] = pair(512, 640, drawCivicBlock, true);
  const [shop, shopG] = pair(512, 384, (g, w, h, gl) => drawShop(g, w, h, gl, false), true);
  const [stone, stoneG] = pair(512, 384, (g, w, h, gl) => drawShop(g, w, h, gl, true), true);
  const [office, officeG] = pair(384, 460, drawOffice, false);
  const brickPlain = canvasTex(256, 256, (g) => { bricks(g, 0, 0, 256, 256, 151, [144, 66, 51], 4, 12); blotches(g, 256, 256, 152, 20, 10, 40, 0.07); noiseFill(g, 256, 256, 153, 230, 255, 1); });
  const dock = canvasTex(320, 384, (g) => {                               // brick wall with a white roll-up loading door
    const sx = 320 / 5, sy = 384 / 6, y = m => 384 - m * sy;
    bricks(g, 0, 0, 320, 384, 161, [144, 66, 51]);
    g.fillStyle = "#9d9a92"; g.fillRect(0, y(1.1), 320, y(0) - y(1.1));
    g.fillStyle = "#e8e6e0"; g.fillRect(0.9 * sx, y(4.4), 3.2 * sx, y(1.1) - y(4.4));
    g.fillStyle = "rgba(0,0,0,.14)"; for (let m = 1.25; m < 4.4; m += 0.22) g.fillRect(0.9 * sx, y(m), 3.2 * sx, 2);
    g.fillStyle = "#2a2a2a"; g.fillRect(0.75 * sx, y(4.55), 3.5 * sx, 0.15 * sy); g.fillRect(0.75 * sx, y(4.55), 0.15 * sx, y(1.1) - y(4.55)); g.fillRect(4.1 * sx, y(4.55), 0.15 * sx, y(1.1) - y(4.55));
    g.fillStyle = "#1d1d1d"; g.fillRect(1.1 * sx, y(1.1), 0.4 * sx, 0.5 * sy); g.fillRect(3.5 * sx, y(1.1), 0.4 * sx, 0.5 * sy);
    noiseFill(g, 320, 384, 162, 232, 255, 1);
  });
  dock.wrapT = THREE.ClampToEdgeWrapping;
  const pavers = canvasTex(256, 256, (g) => {                             // red clay pavers, running bond, 2 m tile
    g.fillStyle = "#b8ab96"; g.fillRect(0, 0, 256, 256);
    const r = random(171);
    for (let y = 0, row = 0; y < 256; y += 12.8, row++) for (let x = row % 2 ? -12.8 : 0; x < 256; x += 25.6) {
      const k = 0.78 + r() * 0.32; g.fillStyle = "rgb(" + [Math.round(168 * k), Math.round(76 * k), Math.round(58 * k)] + ")";
      g.fillRect(x + 1, y + 1, 23.6, 10.8);
    }
    blotches(g, 256, 256, 172, 16, 12, 40, 0.1); noiseFill(g, 256, 256, 173, 225, 255, 1);
  });
  const flag = canvasTex(130, 70, (g) => {                                 // US flag (stylised, 13 stripes)
    for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f4f2ee" : "#b8202f"; g.fillRect(0, i * 70 / 13, 130, 70 / 13 + 1); }
    g.fillStyle = "#24305e"; g.fillRect(0, 0, 52, 70 * 7 / 13);
    g.fillStyle = "#f4f2ee"; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) g.fillRect(4 + i * 8 + (j % 2) * 4, 3 + j * 7, 2, 2);
  }, false);
  for (const t of [brickPlain, dock, pavers]) t.anisotropy = aniso;
  return { po, poG, civic, civicG, shop, shopG, stone, stoneG, office, officeG, brickPlain, dock, pavers, flag };
}

export function makeSquareMaterials(aniso) {
  const t = makeSquareTextures(aniso);
  const lit = (map, glow) => new THREE.MeshLambertMaterial({ vertexColors: true, map, emissive: 0xffffff, emissiveMap: glow, emissiveIntensity: 0 });
  const m = {
    po: lit(t.po, t.poG), civic: lit(t.civic, t.civicG), shop: lit(t.shop, t.shopG), stone: lit(t.stone, t.stoneG), office: lit(t.office, t.officeG),
    brick: new THREE.MeshLambertMaterial({ vertexColors: true, map: t.brickPlain }),
    dock: new THREE.MeshLambertMaterial({ vertexColors: true, map: t.dock }),
    trim: new THREE.MeshLambertMaterial({ vertexColors: true }),
    pavers: new THREE.MeshLambertMaterial({ vertexColors: true, map: t.pavers, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }),
    paint: new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }),
    cars: new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 60, specular: 0x555555, flatShading: true }),
    globes: new THREE.MeshLambertMaterial({ color: 0xf1ede4, emissive: 0xfff0d0, emissiveIntensity: 0 }),
    flag: new THREE.MeshLambertMaterial({ map: t.flag, side: THREE.DoubleSide })
  };
  // How the sky patches them: [material, snow, wet]. Fog-only materials use 0, 0.
  m.patches = [[m.po, 0, 0], [m.civic, 0, 0], [m.shop, 0, 0], [m.stone, 0, 0], [m.office, 0, 0], [m.brick, 0, 0], [m.dock, 0, 0], [m.trim, 0, 0],
    [m.pavers, 0.75, 0.3], [m.paint, 0.6, 0.35], [m.cars, 0.5, 0.25], [m.globes, 0, 0], [m.flag, 0, 0]];
  m.windows = [m.po, m.civic, m.shop, m.stone, m.office];
  m.tex = t;
  return m;
}

// ---------- geometry helpers ----------
const WHITE = [1, 1, 1];
const shade = (k) => [k, k, k];
function ccw(ring) { let s = 0; for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; s += a[0] * b[1] - b[0] * a[1]; } return s > 0 ? ring : ring.slice().reverse(); }
function quad(g, a, b, c, d, color, hint) { g.tri(a, b, c, color, hint); g.tri(a, c, d, color, hint); }

// Oriented frame: local (u, w) -> world (x, z). `a` is the local u axis, `b` the w axis (both unit, game space).
function frame(o, a) { return { o, a, b: [-a[1], a[0]] }; }
function fp(fr, u, w) { return [fr.o[0] + fr.a[0] * u + fr.b[0] * w, fr.o[1] + fr.a[1] * u + fr.b[1] * w]; }
const AXIS = frame([0, 0], [1, 0]);

// Box in a frame from (u0,w0) to (u1,w1), y0..y1. UVs in metres × s.
function obox(g, fr, u0, u1, w0, w1, y0, y1, color, s = 0.5, top = true) {
  const c = [[u0, w0], [u1, w0], [u1, w1], [u0, w1]].map(([u, w]) => fp(fr, u, w));
  for (let k = 0; k < 4; k++) {
    const p = c[k], q = c[(k + 1) % 4], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const out = [(p[0] + q[0]) / 2 - (c[0][0] + c[2][0]) / 2, 0, (p[1] + q[1]) / 2 - (c[0][1] + c[2][1]) / 2];
    quad(g, [p[0], y0, p[1], 0, y0 * s], [q[0], y0, q[1], L * s, y0 * s], [q[0], y1, q[1], L * s, y1 * s], [p[0], y1, p[1], 0, y1 * s], color, out);
  }
  if (top) { const T = c.map(p => [p[0], y1, p[1], p[0] * s, p[1] * s]); g.flat(T[0], T[1], T[2], color); g.flat(T[0], T[2], T[3], color); }
}
function ybox(g, x, z, r, y0, y1, color, top = true) { obox(g, frame([x, z], [1, 0]), -r, r, -r, r, y0, y1, color, 0.5, top); }
// n-sided tapered tube (posts, poles). Optional top cap.
function tube(g, x, z, y0, y1, r0, r1, color, n = 6, cap = true) {
  for (let k = 0; k < n; k++) {
    const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2, out = [Math.cos((a0 + a1) / 2), 0, Math.sin((a0 + a1) / 2)];
    quad(g, [x + Math.cos(a0) * r0, y0, z + Math.sin(a0) * r0, 0, 0], [x + Math.cos(a1) * r0, y0, z + Math.sin(a1) * r0, 0, 0],
      [x + Math.cos(a1) * r1, y1, z + Math.sin(a1) * r1, 0, 0], [x + Math.cos(a0) * r1, y1, z + Math.sin(a0) * r1, 0, 0], color, out);
    if (cap) g.flat([x, y1, z, 0, 0], [x + Math.cos(a0) * r1, y1, z + Math.sin(a0) * r1, 0, 0], [x + Math.cos(a1) * r1, y1, z + Math.sin(a1) * r1, 0, 0], color);
  }
}
function globe(g, x, y, z, r, color) {                                   // octahedral frosted globe
  const top = [x, y + r * 1.25, z, 0, 0], bot = [x, y - r * 0.9, z, 0, 0];
  for (let k = 0; k < 6; k++) {
    const a0 = k / 6 * Math.PI * 2, a1 = (k + 1) / 6 * Math.PI * 2;
    const p = [x + Math.cos(a0) * r, y, z + Math.sin(a0) * r, 0, 0], q = [x + Math.cos(a1) * r, y, z + Math.sin(a1) * r, 0, 0], out = [Math.cos((a0 + a1) / 2), 0.4, Math.sin((a0 + a1) / 2)];
    g.tri(p, q, top, color, out); g.tri(p, bot, q, color, [out[0], -0.4, out[2]]);
  }
}
// Box between two 3D points with a square-ish cross-section (raking cornices).
function beam(g, p0, p1, wv, wh, color) {
  const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], L = Math.hypot(...d), t = d.map(v => v / L);
  let side = [-t[2], 0, t[0]]; const sl = Math.hypot(...side) || 1; side = side.map(v => v / sl);
  const up = [t[1] * side[2] - t[2] * side[1], t[2] * side[0] - t[0] * side[2], t[0] * side[1] - t[1] * side[0]].map(v => -v);
  const C = (p, a, b) => [p[0] + side[0] * a + up[0] * b, p[1] + side[1] * a + up[1] * b, p[2] + side[2] * a + up[2] * b, 0, 0];
  const r = [[-wh, -wv], [wh, -wv], [wh, wv], [-wh, wv]];
  for (let k = 0; k < 4; k++) {
    const [a0, b0] = r[k], [a1, b1] = r[(k + 1) % 4], out = [side[0] * (a0 + a1) + up[0] * (b0 + b1), side[1] * (a0 + a1) + up[1] * (b0 + b1), side[2] * (a0 + a1) + up[2] * (b0 + b1)];
    quad(g, C(p0, a0, b0), C(p1, a0, b0), C(p1, a1, b1), C(p0, a1, b1), color, out);
  }
}
// Flat polygon at height y (triangulated), facing up or down.
function cap(g, ring, y, color, s = 1 / 6, down = false) {
  let tris; try { tris = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), []); } catch (e) { return; }
  for (const [i, j, k] of tris) { const p = [ring[i], ring[j], ring[k]].map(([x, z]) => [x, y, z, x * s, z * s]); g.tri(p[0], p[1], p[2], color, [0, down ? -1 : 1, 0]); }
}
// Inset a simple ring by d metres (miter joins, clamped) — parapet inner faces.
function inset(ring, d) {
  const n = ring.length, out = [];
  for (let i = 0; i < n; i++) {
    const p = ring[(i + n - 1) % n], c = ring[i], q = ring[(i + 1) % n];
    const e1 = norm2([c[0] - p[0], c[1] - p[1]]), e2 = norm2([q[0] - c[0], q[1] - c[1]]);
    const n1 = [e1[1], -e1[0]], n2 = [e2[1], -e2[0]];                       // outward for a positive-area ring is (dz, -dx)
    let m = [n1[0] + n2[0], n1[1] + n2[1]]; const ml = Math.hypot(...m) || 1; m = [m[0] / ml, m[1] / ml];
    const k = Math.min(3, 1 / Math.max(0.35, m[0] * n1[0] + m[1] * n1[1]));
    out.push([c[0] - m[0] * d * k, c[1] - m[1] * d * k]);
  }
  return out;
}
function norm2(v) { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; }

// Walls along a ring (or open polyline), each edge textured by `pick(out, L)` -> { g, bay, tile, th, snap }.
// Snapped edges hold a whole number of bays so windows never get cut at corners.
function facade(pts, closed, y0, y1, vBase, pick, H) {
  const n = pts.length, edges = closed ? n : n - 1;
  let run = 0;
  for (let i = 0; i < edges; i++) {
    const a = pts[i], c = pts[(i + 1) % n], dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 0.05) continue;
    const out = [dz / L, 0, -dx / L], st = pick(out, L, i);
    let u0, u1;
    // u runs right-to-left along a counter-clockwise ring, so it is negated to read correctly from outside
    if (st.snap === false) { u0 = -run / st.tile; u1 = -(run + L) / st.tile; run += L; }
    else { const nb = Math.max(1, Math.round(L / st.bay)); u0 = nb * st.bay / st.tile; u1 = 0; run = 0; }
    const k = 0.86 + 0.14 * Math.abs(out[0]), cc = st.c ? st.c.map(v => v * k) : shade(k), dark = cc.map(v => v * 0.62);
    const V = (p, y, u) => [p[0], y, p[1], u, (y - vBase) / st.th];
    const ya = Math.max(y0, Math.min(y1 - 0.1, H(a[0], a[1]) + 1.4)), yc = Math.max(y0, Math.min(y1 - 0.1, H(c[0], c[1]) + 1.4));
    st.g.tri(V(a, y0, u0), V(c, yc, u1), V(c, y0, u1), [dark, cc, dark], out); st.g.tri(V(a, y0, u0), V(a, ya, u0), V(c, yc, u1), [dark, cc, cc], out);
    st.g.tri(V(a, ya, u0), V(c, y1, u1), V(c, yc, u1), cc, out); st.g.tri(V(a, ya, u0), V(a, y1, u0), V(c, y1, u1), cc, out);
  }
}
// Flat roof with a parapet: roof deck, inner parapet faces, coping cap.
function parapetRoof(roofG, trimG, ring, deck, top, roofC, copeC, inner = 0.3) {
  const inn = inset(ring, inner);
  cap(roofG, inn, deck, roofC);
  for (let i = 0; i < inn.length; i++) {
    const a = inn[i], b = inn[(i + 1) % inn.length], o = ring[i], q = ring[(i + 1) % ring.length];
    const into = [-(b[1] - a[1]), 0, b[0] - a[0]];                          // faces the roof deck
    quad(trimG, [a[0], deck, a[1], 0, 0], [b[0], deck, b[1], 0, 0], [b[0], top, b[1], 0, 0], [a[0], top, a[1], 0, 0], roofC.map(v => v * 1.15), into);
    quad(trimG, [o[0], top, o[1], 0, 0], [q[0], top, q[1], 0, 0], [b[0], top, b[1], 0, 0], [a[0], top, a[1], 0, 0], copeC, [0, 1, 0]);
  }
}
function groundStats(ring, H) {
  let gmin = Infinity, gmax = -Infinity, s = 0;
  for (const [x, z] of ring) { const h = H(x, z); gmin = Math.min(gmin, h); gmax = Math.max(gmax, h); s += h; }
  return { gmin, gmax, gmean: s / ring.length };
}

// ---------- per-building builders (keyed by city footprint source id) ----------
const ROOF_SLATE = rgb("#62666c"), ROOF_TAR = rgb("#4b4d50"), ROOF_WHITE = rgb("#d9d9d4"), COPE = rgb("#d6d0c3"), TRIM = rgb("#efebe2");

function postOffice(b, H, M, bag, roofs) {
  // Source footprint 5939: a hip-roofed two-storey block on the east, a flat one-storey mail annex on the west.
  const ring = b.ring, P = M.sq;
  const A = norm2([10.9 - 8.9, -(34.7 + 9.1)]), fr = frame(G([8.9, -9.1]), A);     // u: north along the west wall, w: east
  const Lu = 43.85, Lw = 17.35;
  const ent = fp(fr, 22.2, 19.5), f0 = H(ent[0], ent[1]) + 0.45, st = groundStats(ring, H), base = st.gmin - 0.6;
  const vBase = f0 - 0.9, top = vBase + 11;
  const po = { g: bag(P.po), bay: 3.6, tile: 7.2, th: 11 }, plain = { g: bag(P.brick), bay: 4, tile: 4, th: 4, snap: false };
  const body = [[0, 0], [Lu, 0], [Lu, Lw], [0, Lw]].map(([u, w]) => fp(fr, u, w));
  facade(ccw(body), true, base, top, vBase, (o, L) => L > 3 ? po : plain, H);
  const pav = [[30.6, Lw - 0.2], [30.6, 18.7], [13.8, 18.7], [13.8, Lw - 0.2]].map(([u, w]) => fp(fr, u, w));   // east entrance pavilion
  facade(pav, false, base, top, vBase, (o, L) => L > 3 ? { ...po, bay: 3.36 } : plain, H);
  const trim = bag(P.trim);
  obox(trim, fr, -0.25, Lu + 0.25, -0.25, Lw + 0.25, top - 0.4, top, TRIM);                // eave cornice
  obox(trim, fr, 13.55, 30.85, Lw, 18.95, top - 0.4, top, TRIM);
  // Main roof: hip at the north end, pedimented gable on Gedney Street (south).
  const o = 0.45, k = 0.58, ye = top, wm = Lw / 2, yr = ye + (wm + o) * k, uh = Lu - wm;
  const R = (u, w, y) => { const p = fp(fr, u, w); return [p[0], y, p[1], u / 2, Math.abs(w - wm) / 1.2]; };
  const eW0 = R(-o, -o, ye), eW1 = R(Lu + o, -o, ye), eE0 = R(-o, Lw + o, ye), eE1 = R(Lu + o, Lw + o, ye), r0 = R(-o, wm, yr), r1 = R(uh, wm, yr);
  const away = (w) => { const p = fp(fr, 0, w), q = fp(fr, 0, wm); return [p[0] - q[0], 0.7, p[1] - q[1]]; };
  quad(roofs, eW0, eW1, r1, r0, ROOF_SLATE, away(-1)); quad(roofs, eE0, eE1, r1, r0, ROOF_SLATE, away(Lw + 1));
  roofs.tri(eW1, eE1, r1, ROOF_SLATE, [fr.a[0], 0.7, fr.a[1]]);
  gable(bag, P, fr, 0, 0, Lw, ye, k, -1, true);
  // Pavilion cross-gable facing Margin Street, ridge running east-west.
  const k2 = 0.47, uc = 22.2, hw = 8.4, yr2 = ye + (hw + o) * k2;
  const C = (u, w, y) => { const p = fp(fr, u, w); return [p[0], y, p[1], w / 2, Math.abs(u - uc) / 1.2]; };
  quad(roofs, C(uc - hw - o, 9, ye), C(uc - hw - o, 18.7 + o, ye), C(uc, 18.7 + o, yr2), C(uc, 9, yr2), ROOF_SLATE, [-fr.a[0], 0.7, -fr.a[1]]);
  quad(roofs, C(uc + hw + o, 9, ye), C(uc + hw + o, 18.7 + o, ye), C(uc, 18.7 + o, yr2), C(uc, 9, yr2), ROOF_SLATE, [fr.a[0], 0.7, fr.a[1]]);
  gableW(bag, P, fr, 18.7, uc - hw, uc + hw, ye, k2);
  // Brick chimney stack above the Gedney pediment.
  const brick = bag(P.brick);
  obox(brick, fr, 0.7, 2.7, wm - 1, wm + 1, ye + 2, yr + 2.4, WHITE, 0.25);
  obox(trim, fr, 0.55, 2.85, wm - 1.15, wm + 1.15, yr + 2.4, yr + 2.7, TRIM);
  // Entrance: panelled door with a white surround, granite steps down to the terrace.
  const door = fp(fr, uc, 18.72);
  obox(trim, fr, uc - 1.35, uc + 1.35, 18.7, 18.85, f0, f0 + 3.6, TRIM);
  obox(bag(P.cars), fr, uc - 1, uc + 1, 18.84, 18.9, f0, f0 + 3.2, rgb("#3b2a20"));
  const stone = bag(M.sidewalks), steps = Math.max(1, Math.ceil((f0 - H(door[0], door[1]) - WALK_Y) / 0.17));
  for (let s = 0; s < steps; s++) obox(stone, fr, uc - 2.6, uc + 2.6, 18.7, 18.7 + 0.35 * (steps - s) + 0.2, base, f0 - s * 0.17, shade(0.9), 0.25);
  // Mail annex: one storey, loading doors toward the truck yard, white membrane roof with parapet.
  const annex = ccw([[-3.0, 34.5], [10.9, 33.8], [8.9, -9.1], [8.9, -7.6], [-5.0, -6.9], [-4.5, 2.2], [-11.1, 2.5], [-10.0, 24.7], [-3.4, 24.4]].map(G));
  const aTop = st.gmean + 5.8, dock = { g: bag(P.dock), bay: 5, tile: 5, th: 6 };
  facade(annex, true, base, aTop, st.gmean, (o, L) => (o[0] < -0.8 && L > 4.5) ? dock : plain, H);
  parapetRoof(roofs, trim, annex, aTop - 0.6, aTop, ROOF_WHITE, COPE);
  return top;
}
// Pedimented gable end at u = u0 (facing -u when dir = -1): brick tympanum, white raking cornices, oculus.
function gable(bag, P, fr, u0, w0, w1, ye, k, dir, oculus) {
  const wm = (w0 + w1) / 2, yr = ye + (wm - w0) * k, brick = bag(P.brick), trim = bag(P.trim);
  const p0 = fp(fr, u0, w0), p1 = fp(fr, u0, w1), pt = fp(fr, u0, wm), out = [fr.a[0] * dir, 0, fr.a[1] * dir];
  brick.tri([p0[0], ye, p0[1], 0, 0], [p1[0], ye, p1[1], (w1 - w0) / 4, 0], [pt[0], yr, pt[1], (w1 - w0) / 8, (yr - ye) / 4], WHITE, out);
  const uo = u0 + dir * 0.25, q0 = fp(fr, uo, w0 - 0.45), q1 = fp(fr, uo, w1 + 0.45), qt = fp(fr, uo, wm);
  beam(trim, [q0[0], ye - 0.05, q0[1]], [qt[0], yr + 0.25, qt[1]], 0.22, 0.32, TRIM);
  beam(trim, [q1[0], ye - 0.05, q1[1]], [qt[0], yr + 0.25, qt[1]], 0.22, 0.32, TRIM);
  if (oculus) {
    const c = fp(fr, u0 + dir * 0.06, wm), cy = ye + (yr - ye) * 0.42, r = Math.min(0.8, (yr - ye) * 0.22);
    for (let s = 0; s < 12; s++) {
      const a0 = s / 12 * Math.PI * 2, a1 = (s + 1) / 12 * Math.PI * 2, W = (a, rr) => { const p = fp(fr, u0 + dir * 0.06, wm + Math.cos(a) * rr); return [p[0], cy + Math.sin(a) * rr, p[1], 0, 0]; };
      quad(trim, W(a0, r), W(a1, r), W(a1, r * 0.7), W(a0, r * 0.7), TRIM, out);
      trim.tri([c[0], cy, c[1], 0, 0], W(a1, r * 0.7), W(a0, r * 0.7), rgb("#28323b"), out);
    }
  }
}
// Pediment on a wall facing +w at w = w0, spanning u0..u1.
function gableW(bag, P, fr, w0, u0, u1, ye, k) {
  const fr2 = { o: fp(fr, 0, w0), a: fr.b, b: [-fr.a[0], -fr.a[1]] };      // rotate: new u = old w, new w = -old u
  gable(bag, P, fr2, 0, -u1, -u0, ye, k, 1, true);
}

function flatBlock(b, H, M, bag, roofs, opt) {
  const P = M.sq, st = groundStats(b.ring, H), base = st.gmin - 0.6, vBase = opt.vBase(st), top = vBase + opt.h;
  facade(b.ring, true, base, top, vBase, opt.pick, H);
  parapetRoof(roofs, bag(P.trim), b.ring, top - (opt.parapet ?? 0.6), top + 0.08, opt.roof || ROOF_TAR, COPE);
  return { top, st };
}

function civicBlock(b, H, M, bag, roofs) {                                  // footprint 4947
  const P = M.sq, civ = { g: bag(P.civic), bay: 4, tile: 8, th: 10 }, plain = { g: bag(P.brick), bay: 4, tile: 4, th: 4, snap: false };
  const { top, st } = flatBlock(b, H, M, bag, roofs, { vBase: s => s.gmean - 0.3, h: 9.9, pick: (o, L) => L > 3.5 ? civ : plain });
  const t = bag(P.trim), c = b.ring.reduce((a, p) => [a[0] + p[0] / b.ring.length, a[1] + p[1] / b.ring.length], [0, 0]);
  obox(t, AXIS, c[0] - 4, c[0] + 1, c[1] - 3, c[1] + 2, top - 0.6, top + 1.2, rgb("#a9aca9"));    // rooftop plant
  obox(t, AXIS, c[0] + 3, c[0] + 5, c[1] + 8, c[1] + 10, top - 0.6, top + 0.9, rgb("#9fa3a2"));
  return top;
}
function shopBlock(b, H, M, bag, roofs, isFront, stone, h, curved) {
  const P = M.sq, front = { g: bag(stone ? P.stone : P.shop), bay: 4.2, tile: 8.4, th: 6 };
  const plain = { g: bag(P.brick), bay: 4, tile: 4, th: 4, snap: false }, curve = { ...front, snap: false };
  const { top, st } = flatBlock(b, H, M, bag, roofs, {
    vBase: s => s.gmax - 0.1, h, parapet: 0.9,
    pick: (o, L) => (curved && L < 1.2 && o[0] < 0 && o[2] < 0) ? curve : isFront(o) && L > 2.5 ? front : plain
  });
  return top;
}
// Classical pediment over a parapet: triangular prism centred on the front edge.
function pediment(trimG, a, c, top, wid, hgt, color) {
  const dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz), t = [dx / L, dz / L], out = [dz / L, -dx / L];
  const m = [(a[0] + c[0]) / 2 + out[0] * 0.12, (a[1] + c[1]) / 2 + out[1] * 0.12], back = [-out[0] * 0.5, -out[1] * 0.5];
  const P = (s, y, d = [0, 0]) => [m[0] + t[0] * s + d[0], y, m[1] + t[1] * s + d[1], 0, 0];
  const l = P(-wid / 2, top), r = P(wid / 2, top), ap = P(0, top + hgt), lb = P(-wid / 2, top, back), rb = P(wid / 2, top, back), apb = P(0, top + hgt, back);
  trimG.tri(l, r, ap, color, [out[0], 0, out[1]]); trimG.tri(lb, rb, apb, color, [-out[0], 0, -out[1]]);
  quad(trimG, l, ap, apb, lb, color.map(v => v * 0.95), [-t[0], 1, -t[1]]); quad(trimG, r, ap, apb, rb, color.map(v => v * 0.95), [t[0], 1, t[1]]);
  beam(trimG, [l[0], top + 0.05, l[2]], [r[0], top + 0.05, r[2]], 0.12, 0.18, color);
}

function office(b, H, M, bag, roofs) {                                      // footprint 6296 (Holyoke Square)
  const P = M.sq, off = { g: bag(P.office), bay: 3, tile: 6, th: 7.2 }, band = { g: bag(P.trim), bay: 3, tile: 3, th: 3, snap: false, c: rgb("#cdbf9f") };
  const st = groundStats(b.ring, H), base = st.gmin - 0.6, vBase = st.gmean - 0.2, wallTop = vBase + 10.8, top = wallTop + 1.1;
  facade(b.ring, true, base, wallTop, vBase, (o, L) => L > 2.6 ? off : band, H);
  facade(b.ring, true, wallTop, top, wallTop, () => band, H);
  parapetRoof(roofs, bag(P.trim), b.ring, top - 0.8, top + 0.06, rgb("#8d8c87"), rgb("#d8ccb0"));
  obox(bag(P.trim), AXIS, -112, -100, -36, -26, top - 0.8, top + 2.4, rgb("#c8bb9c"));      // mechanical penthouse
  return top;
}

const BUILDERS = {
  5939: postOffice,
  4947: civicBlock,
  6296: office,
  780: (b, H, M, bag, roofs) => {                                           // stone-fronted liquor store, pediment parapet
    const top = shopBlock(b, H, M, bag, roofs, o => o[2] < -0.7, true, 5.6, false);
    pediment(bag(M.sq.trim), G([-25.1, -35.1]), G([-4.2, -35.6]), top, 7, 1.5, rgb("#e2dccf"));
    return top + 1.5;
  },
  4701: (b, H, M, bag, roofs) => shopBlock(b, H, M, bag, roofs, o => o[2] < -0.7 || o[0] < -0.7, false, 4.8, true),    // curved-corner salon
  1202: (b, H, M, bag, roofs) => shopBlock(b, H, M, bag, roofs, o => o[0] > 0.7 || o[2] < -0.7, false, 5.4, false)      // corner market
};

// Called for every building in every cell; returns a collider when this module owns the footprint.
export function buildSquareBuilding(b, H, M, sq, roofs) {
  if (!sq) return null;
  const id = Number(String(b.id).split("-").pop()), fn = BUILDERS[id];
  if (!fn) return null;
  const top = fn(b, H, M, sq.bag, roofs);
  const st = groundStats(b.ring, H);
  return { ring: b.ring, box: b.box, top, base: st.gmin - 0.6 };
}

// ---------- streetscape ----------
function pointAt(pts, d) {
  let run = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (run + L >= d || i === pts.length - 2) { const f = Math.max(0, Math.min(1, (d - run) / (L || 1))); return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, tx: (b[0] - a[0]) / (L || 1), tz: (b[1] - a[1]) / (L || 1) }; }
    run += L;
  }
}
function lineLength(pts) { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; }
function trim(pts, d0, d1) {                                              // cut d0 m off the start and d1 m off the end
  const L = lineLength(pts); if (L - d0 - d1 < 2) return null;
  const out = []; const a = pointAt(pts, d0); out.push([a.x, a.z]);
  let run = 0;
  for (let i = 1; i < pts.length; i++) { run += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (run > d0 && run < L - d1) out.push(pts[i]); }
  const b = pointAt(pts, L - d1); out.push([b.x, b.z]);
  return densify(out, 2);
}
// Quad patch draped over the terrain (subdivided to ~2 m) at a lift above ground.
function patch(g, c, lift, color, s, H) {
  const nu = Math.max(1, Math.ceil(Math.max(Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]), Math.hypot(c[2][0] - c[3][0], c[2][1] - c[3][1])) / 2));
  const nv = Math.max(1, Math.ceil(Math.max(Math.hypot(c[3][0] - c[0][0], c[3][1] - c[0][1]), Math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1])) / 2));
  const P = (i, j) => {
    const u = i / nu, v = j / nv;
    const x = (c[0][0] * (1 - u) + c[1][0] * u) * (1 - v) + (c[3][0] * (1 - u) + c[2][0] * u) * v;
    const z = (c[0][1] * (1 - u) + c[1][1] * u) * (1 - v) + (c[3][1] * (1 - u) + c[2][1] * u) * v;
    return [x, H(x, z) + lift, z, x * s, z * s];
  };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { g.flat(P(i, j), P(i + 1, j), P(i + 1, j + 1), color); g.flat(P(i, j), P(i + 1, j + 1), P(i, j + 1), color); }
}
function annulus(g, cx, cz, r0, r1, lift, color, s, H, seg = 40) {
  const rings = Math.max(1, Math.ceil((r1 - r0) / 2));
  for (let k = 0; k < seg; k++) for (let j = 0; j < rings; j++) {
    const a0 = k / seg * Math.PI * 2, a1 = (k + 1) / seg * Math.PI * 2, ra = r0 + (r1 - r0) * j / rings, rb = r0 + (r1 - r0) * (j + 1) / rings;
    const V = (a, r) => { const x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; return [x, H(x, z) + lift, z, x * s, z * s]; };
    if (ra < 0.01) g.flat(V(0, 0), V(a1, rb), V(a0, rb), color);
    else { g.flat(V(a0, ra), V(a1, rb), V(a0, rb), color); g.flat(V(a0, ra), V(a1, ra), V(a1, rb), color); }
  }
}
function ringSkirt(g, cx, cz, r, lift, color, H, seg = 40) {
  const pts = []; for (let k = 0; k <= seg; k++) { const a = -k / seg * Math.PI * 2; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
  addCurb(g, pts, 0, -0.15, lift, color, 1, H);                        // clockwise ring: left is outward
}
function skirtRing(g, ring, lift, color, H) { const r = ccw(ring); addCurb(g, r.concat([r[0]]), 0, -0.15, lift, color, -1, H); }
// Straight segment as a draped strip of width w (paint lines, paths).
function strip(g, a, b, w, lift, color, s, H) {
  const d = norm2([b[0] - a[0], b[1] - a[1]]), n = [-d[1] * w / 2, d[0] * w / 2];
  patch(g, [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], lift, color, s, H);
}

// Simple low-poly parked vehicles. kind: car | suv | van (white mail truck).
const CAR_COLS = ["#20242a", "#e9e9ea", "#9ea3a8", "#5d6268", "#7a1f22", "#1f3b63", "#2e4d3b", "#b9b2a5", "#c9c9c9", "#3c3f44"];
function vehicle(g, x, z, heading, y, kind, color) {
  const fr = frame([x, z], [Math.cos(heading), Math.sin(heading)]), body = rgb(color), glass = rgb("#1b232b"), tyre = rgb("#151515");
  const L = kind === "van" ? 2.4 : kind === "suv" ? 2.4 : 2.3, W = kind === "van" ? 1.0 : 0.92;
  for (const [u, w] of [[-L + 0.7, -W], [L - 0.75, -W], [-L + 0.7, W - 0.22], [L - 0.75, W - 0.22]]) obox(g, fr, u - 0.36, u + 0.36, w, w + 0.22, y, y + 0.68, tyre);
  if (kind === "van") {
    obox(g, fr, -L, L - 1.0, -W, W, y + 0.35, y + 2.3, body);                 // box body
    obox(g, fr, L - 1.0, L, -W, W, y + 0.35, y + 1.25, body);                  // nose
    obox(g, fr, L - 1.0, L - 0.35, -W + 0.06, W - 0.06, y + 1.25, y + 2.05, glass);
    obox(g, fr, -L - 0.01, L - 0.99, -W - 0.01, W + 0.01, y + 1.05, y + 1.2, rgb("#2d4f8f"), 0.5, false);
    return;
  }
  const hb = kind === "suv" ? 1.05 : 0.9, hr = kind === "suv" ? 1.75 : 1.45;
  obox(g, fr, -L, L, -W, W, y + 0.3, y + hb, body);
  const cu0 = kind === "suv" ? -L + 0.25 : -L + 0.85, cu1 = kind === "suv" ? L - 1.1 : L - 1.45;
  obox(g, fr, cu0, cu1, -W + 0.08, W - 0.08, y + hb, y + hr - 0.08, glass);
  obox(g, fr, cu0 + 0.1, cu1 - 0.1, -W + 0.14, W - 0.14, y + hr - 0.1, y + hr, body);
}

const ACORN_POST = rgb("#1e2125");
export function buildSquareStreets(cell, H, M, lines) {
  if (!cell.roads.some(r => r.id === MARK_ROAD)) return null;
  const P = M.sq, geos = new Map();
  const bag = (mat) => { if (!geos.has(mat)) geos.set(mat, new Geo()); return geos.get(mat); };
  const out = { bag, colliders: [], trees: [], poles: [], halos: [], paved: [], pools: [] };
  const paint = bag(P.paint), pav = bag(P.pavers), cars = bag(P.cars), posts = bag(M.posts), globes = bag(P.globes), lots = bag(M.ground), walk = bag(M.sidewalks);
  const white = rgb("#e9e7e1"), yellow = rgb("#d9a521"), asphalt = rgb("#585a5f"), concrete = rgb("#b1ada3"), paverC = WHITE;
  const rd = (id) => cell.roads.map((r, i) => [r, lines[i]]).filter(([r]) => r.id === "SAL-ROAD-CITY-" + id);
  const PAINT_Y = ROAD_Y + 0.012, LOT_Y = 0.2, PAVE_Y = WALK_Y + 0.015;
  const rnd = random(4242);
  const nearTree = (g) => cell.trees.some(t => Math.hypot(t.x - g[0], t.z - g[1]) < 2.4);

  // Double-yellow centre lines on the collector streets, stopping short of each junction.
  for (const id of [565, 1115, 1298, 1511, 181, 1423, 509, 1523]) for (const [r, pts] of rd(id)) {
    const t = trim(pts, 9, 9); if (!t) continue;
    addRibbon(paint, t, [0.22, 0.11], PAINT_Y, yellow, 4, H); addRibbon(paint, t, [-0.11, -0.22], PAINT_Y, yellow, 4, H);
  }
  // Captures: Gedney/Margin and Holyoke Square street views plus Holyoke Square and
  // Norman/Margin aerials. Drive IDs are in the AI1 round-2 hand-back.
  const roadIndex = new RoadIndex(cell.roads), acceptedCrossings = [];
  const intersectionsFor = (roadIndex0) => {
    const road = cell.roads[roadIndex0], pts = lines[roadIndex0], hits = [];
    let along = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
      for (let j = 0; j < cell.roads.length; j++) {
        const other = cell.roads[j]; if (j === roadIndex0 || other.id === road.id) continue;
        for (let k = 1; k < other.pts.length; k++) {
          const c = other.pts[k - 1], e = other.pts[k], sx = e[0] - c[0], sz = e[1] - c[1];
          const den = dx * sz - dz * sx; if (Math.abs(den) < 1e-8) continue;
          const qx = c[0] - a[0], qz = c[1] - a[1], t = (qx * sz - qz * sx) / den, u = (qx * dz - qz * dx) / den;
          if (t < -1e-4 || t > 1.0001 || u < -1e-4 || u > 1.0001) continue;
          const station = along + Math.max(0, Math.min(1, t)) * len;
          const clearance = other.width / 2 + 1.6 + 1.35 + 0.225 + 0.15;
          if (!hits.some(h => Math.abs(h.station - station) < 0.4)) hits.push({ station, clearance });
        }
      }
      along += len;
    }
    return hits;
  };
  const hitCache = new Map();
  const drawAcrossRoad = (p, n, halfWidth, markWidth, color) => {
    // Sample and bisect the carriageway boundary; do not paint over the curb, sidewalk or an apron.
    const step = 0.12, lo = -halfWidth, hi = halfWidth, inside = o => roadIndex.at(p.x + n[0] * o, p.z + n[1] * o) === 2;
    let run = null, prev = lo, prevInside = inside(lo);
    if (prevInside) run = lo;
    for (let o = lo + step; o <= hi + step * 0.5; o += step) {
      const at = Math.min(hi, o), now = inside(at);
      if (now !== prevInside) {
        let a = prev, b = at;
        for (let k = 0; k < 8; k++) { const m = (a + b) / 2; if (inside(m) === prevInside) a = m; else b = m; }
        const edge = (a + b) / 2;
        if (prevInside && run != null) {
          const q0 = [p.x + n[0] * run, p.z + n[1] * run], q1 = [p.x + n[0] * edge, p.z + n[1] * edge];
          if (Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) > 0.25) strip(paint, q0, q1, markWidth, PAINT_Y, color, 1, H);
          run = null;
        } else if (now) run = edge;
        prevInside = now;
      }
      prev = at; if (at >= hi) break;
    }
    if (prevInside && run != null) {
      const q0 = [p.x + n[0] * run, p.z + n[1] * run], q1 = [p.x + n[0] * hi, p.z + n[1] * hi];
      if (Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) > 0.25) strip(paint, q0, q1, markWidth, PAINT_Y, color, 1, H);
    }
  };
  const drawStripe = (center, tangent, length, width, color) => {
    const step = 0.12, half = length / 2, tx = tangent[0], tz = tangent[1];
    const inside = s => roadIndex.at(center.x + tx * s, center.z + tz * s) === 2;
    let run = null, prev = -half, prevInside = inside(-half);
    if (prevInside) run = -half;
    for (let s = -half + step; s <= half + step * 0.5; s += step) {
      const at = Math.min(half, s), now = inside(at);
      if (now !== prevInside) {
        let a = prev, b = at;
        for (let k = 0; k < 8; k++) { const m = (a + b) / 2; if (inside(m) === prevInside) a = m; else b = m; }
        const edge = (a + b) / 2;
        if (prevInside && run != null) {
          const q0 = [center.x + tx * run, center.z + tz * run], q1 = [center.x + tx * edge, center.z + tz * edge];
          if (edge - run > 0.25) strip(paint, q0, q1, width, PAINT_Y, color, 1, H);
          run = null;
        } else if (now) run = edge;
        prevInside = now;
      }
      prev = at; if (at >= half) break;
    }
    if (prevInside && run != null) {
      const q0 = [center.x + tx * run, center.z + tz * run], q1 = [center.x + tx * half, center.z + tz * half];
      if (half - run > 0.25) strip(paint, q0, q1, width, PAINT_Y, color, 1, H);
    }
  };
  const addCurbRamp = (r, p, n) => {
    const depth = 1.65, half = 0.65, padDepth = 0.55, padWidth = 1.1, tactile = rgb("#7e7b73");
    for (const side of [-1, 1]) {
      const sidewalkWidth = side > 0 ? r.sideR : r.sideL; if (sidewalkWidth < 1.35) continue;
      const d0 = side * (r.width / 2 - 0.02), d1 = side * (r.width / 2 + Math.min(depth, sidewalkWidth - 0.1));
      const P = (along, across, y) => {
        const x = p.x + p.tx * along + n[0] * across, z = p.z + p.tz * along + n[1] * across;
        return [x, H(x, z) + y, z, x / 4, z / 4];
      };
      const a = P(-half, d0, ROAD_Y + 0.014), b = P(half, d0, ROAD_Y + 0.014), c = P(half, d1, WALK_Y + 0.008), d = P(-half, d1, WALK_Y + 0.008);
      walk.flat(a, b, c, concrete); walk.flat(a, c, d, concrete);
      const pad0 = side * (Math.abs(d1) - padDepth - 0.12), pad1 = side * (Math.abs(d1) - 0.12);
      const corners = [P(-padWidth / 2, pad0, WALK_Y + 0.012), P(padWidth / 2, pad0, WALK_Y + 0.012), P(padWidth / 2, pad1, WALK_Y + 0.012), P(-padWidth / 2, pad1, WALK_Y + 0.012)];
      walk.flat(corners[0], corners[1], corners[2], tactile); walk.flat(corners[0], corners[2], corners[3], tactile);
    }
  };
  const drawZebraAt = (r, pts, station, roadIndex0, addRamps = true) => {
    const L = lineLength(pts); if (L < 8) return;
    let target = Math.max(0, Math.min(L, station));
    if (!hitCache.has(roadIndex0)) hitCache.set(roadIndex0, intersectionsFor(roadIndex0));
    const hits = hitCache.get(roadIndex0);
    let nearest = null, distance = Infinity;
    for (const h of hits) if (Math.abs(h.station - target) < distance) { nearest = h; distance = Math.abs(h.station - target); }
    if (nearest && distance < nearest.clearance) {
      const sign = target < nearest.station ? -1 : 1;
      let moved = nearest.station + sign * nearest.clearance;
      if (moved < 0 || moved > L) moved = nearest.station - sign * nearest.clearance;
      if (moved >= 0 && moved <= L) target = moved;
    }
    const p = pointAt(pts, target), n = [-p.tz, p.tx], hw = r.width / 2 - 0.3;
    if (roadIndex.at(p.x, p.z) !== 2) return;
    // Collapse duplicate/overlapping definitions after the junction-safe station adjustment.
    if (acceptedCrossings.some(c => Math.hypot(c.x - p.x, c.z - p.z) < 4.2 && Math.abs(c.tx * p.tx + c.tz * p.tz) > 0.82)) return;
    acceptedCrossings.push({ x: p.x, z: p.z, tx: p.tx, tz: p.tz });
    for (let o = -hw; o <= hw; o += 1.2) {
      const c = { x: p.x + n[0] * o, z: p.z + n[1] * o };
      drawStripe(c, [p.tx, p.tz], 3.2, 0.6, white); // 0.6 m stripe + 0.6 m clear gap across the carriageway
    }
    // Stop bar sits 1.35 m before the stripe edge on the side away from the junction, across the
    // approach lane only (traffic keeps right; +n is the right of travel along +tangent).
    const junctionAhead = nearest ? nearest.station > target : target > L / 2, side = junctionAhead ? -1 : 1, q = -side;
    const stopOffset = 1.6 + 1.35 + 0.225, sb = { x: p.x + side * p.tx * stopOffset + n[0] * q * hw / 2, z: p.z + side * p.tz * stopOffset + n[1] * q * hw / 2 };
    drawAcrossRoad(sb, n, hw / 2, 0.45, white);
    if (addRamps) addCurbRamp(r, p, n);
  };
  const zebra = (id, d) => {
    for (const [r, pts] of rd(id)) {
      const roadIndex0 = cell.roads.indexOf(r), L = lineLength(pts), station = d < 0 ? L + d : d;
      drawZebraAt(r, pts, station, roadIndex0);
    }
  };
  zebra(565, -6.5); zebra(565, 7.5); zebra(1511, 7); zebra(1423, 9); zebra(1298, 8); zebra(1115, -9);
  // Documented in the source module's 26 Margin St and aerial reference pair; same clip/ramp path.
  for (const [r, pts] of rd(1298)) {
    const L = lineLength(pts); let best = 0, bd = 1e9;
    for (let d = 0; d <= L; d += 0.5) { const p = pointAt(pts, d); if (Math.abs(-p.z - 13) < bd) { bd = Math.abs(-p.z - 13); best = d; } }
    drawZebraAt(r, pts, best, cell.roads.indexOf(r), false);
  }

  // Paved lots: post office forecourt and truck yard, the Margin Street lot south of the plaza, the lot behind Gedney.
  const lot = (corners) => { const c = corners.map(G); patch(lots, c, LOT_Y, asphalt, 1 / 5, H); out.paved.push({ ring: c, lift: LOT_Y }); return c; };
  lot([[-11, -9.6], [27.5, -10.4], [27.6, -15.2], [-11, -15]]);
  lot([[-25.4, -11.2], [-11.3, -10.2], [-10.1, 36], [-22.4, 36.8]]);
  const big = lot([[52.6, -17.6], [84.6, -17.6], [91, -74], [44, -74]]);
  lot([[-3.6, -38.8], [13.2, -38.8], [15.6, -68], [-3.6, -68]]);
  // Stall lines and parked cars. Rows run east-west; each stall is 2.7 m wide.
  const stalls = (n0, depth, xl, xr, facing, fill) => {
    for (let x = xl; x <= xr + 0.01; x += 2.7) {
      const a = G([x, n0]), b = G([x, n0 + depth * facing]);
      strip(paint, a, b, 0.12, LOT_Y + 0.012, white, 1, H);
      const cx = x + 1.35, cn = n0 + depth * facing * 0.52, g = G([cx, cn]);
      if (x + 2.7 <= xr + 0.01 && rnd() < fill && !nearTree(g)) {
        const kind = rnd() < 0.3 ? "suv" : "car", hd = facing > 0 ? -Math.PI / 2 : Math.PI / 2;
        const y = H(g[0], g[1]) + LOT_Y; vehicle(cars, g[0], g[1], hd + (rnd() - 0.5) * 0.06, y, kind, CAR_COLS[Math.floor(rnd() * CAR_COLS.length)]);
        out.colliders.push(rectCollider(g[0], g[1], hd, 2.35, 0.95, y, y + 1.6));
      }
    }
  };
  const xAt = (n, left) => { const t = (n + 17.6) / (-74 + 17.6); return left ? 52.6 + (44 - 52.6) * t + 0.6 : 84.6 + (91 - 84.6) * t - 0.6; };
  for (const n0 of [-18.2, -30.2, -35.6, -47.6, -53, -65]) stalls(n0, 5.4, Math.ceil(Math.max(xAt(n0, true), xAt(n0 - 5.4, true))), Math.floor(Math.min(xAt(n0, false), xAt(n0 - 5.4, false))), -1, 0.72);
  for (let x = -10; x < 26; x += 2.7) strip(paint, G([x, -10.2]), G([x, -14.6]), 0.12, LOT_Y + 0.012, white, 1, H);
  for (let x = -9.6; x < 25; x += 2.7) if (rnd() < 0.55) { const g = G([x + 1.35, -12.4]), y = H(g[0], g[1]) + LOT_Y; vehicle(cars, g[0], g[1], Math.PI / 2, y, "car", CAR_COLS[Math.floor(rnd() * CAR_COLS.length)]); out.colliders.push(rectCollider(g[0], g[1], Math.PI / 2, 2.35, 0.95, y, y + 1.6)); }
  // Postal trucks lined up in the yard west of the annex.
  for (let n = -6; n < 33; n += 3.1) {
    if (rnd() < 0.2) continue;
    const g = G([-19.6 + n * 0.07, n]), y = H(g[0], g[1]) + LOT_Y;
    vehicle(cars, g[0], g[1], 0.03, y, "van", "#f2f2ef"); out.colliders.push(rectCollider(g[0], g[1], 0.03, 2.45, 1.05, y, y + 2.3));
  }
  // Kerbside parking along Gedney and the west side of Margin.
  const kerb = (id, side, from, to, gap) => {
    for (const [r, pts] of rd(id)) {
      const L = lineLength(pts), off = (r.width / 2 - 1.25) * side;
      for (let d = from; d < L - to; d += 6.6) {
        if (rnd() < gap) continue;
        const p = pointAt(pts, d), x = p.x - p.tz * off, z = p.z + p.tx * off, y = H(x, z) + ROAD_Y, hd = Math.atan2(p.tz, p.tx) + (side > 0 ? 0 : Math.PI);   // right-hand kerb faces the digitised direction
        vehicle(cars, x, z, hd, y, rnd() < 0.3 ? "suv" : "car", CAR_COLS[Math.floor(rnd() * CAR_COLS.length)]);
        out.colliders.push(rectCollider(x, z, hd, 2.35, 0.95, y, y + 1.6));
      }
    }
  };
  kerb(565, 1, 14, 16, 0.35); kerb(565, -1, 14, 16, 0.35); kerb(1115, 1, 6, 12, 0.4); kerb(1298, 1, 12, 14, 0.4); kerb(1511, 1, 12, 10, 0.4);

  // Post office terrace (brick, east of the entrance) and Riley Memorial Plaza.
  const terrace = [[29.2, 3.6], [40.4, 3.6], [41.2, 20.8], [29.6, 20.8]].map(G);
  patch(pav, terrace, PAVE_Y, paverC, 1 / 2, H); out.paved.push({ ring: terrace, lift: PAVE_Y });
  skirtRing(walk, terrace, PAVE_Y, concrete, H);
  const C = G([70, 3.5]);                                                    // plaza centre (from the GIS ring of plaza trees)
  annulus(walk, C[0], C[1], 0, 5.6, PAVE_Y + 0.01, rgb("#c9c5bb"), 1 / 4, H);
  annulus(pav, C[0], C[1], 5.6, 12.2, PAVE_Y, paverC, 1 / 2, H);
  ringSkirt(walk, C[0], C[1], 12.2, PAVE_Y, concrete, H);
  out.paved.push({ circle: [C[0], C[1], 12.2], lift: PAVE_Y });
  const path = (from, to, w) => {
    const a = G(from), b = G(to); strip(pav, a, b, w, PAVE_Y, paverC, 1 / 2, H);
    const d = norm2([b[0] - a[0], b[1] - a[1]]), n = [-d[1] * w / 2, d[0] * w / 2];
    out.paved.push({ ring: [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], lift: PAVE_Y });
    addCurb(walk, [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]]], 0, -0.15, PAVE_Y, concrete, 1, H);
    addCurb(walk, [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]]], 0, -0.15, PAVE_Y, concrete, -1, H);
  };
  path([60, 7], [57.4, 13], 4.5); path([61.5, -4.5], [52.4, -17.4], 3.2); path([78.5, -4.5], [85, -17.4], 3.2);
  path([78.5, 11.5], [87.6, 27.5], 3.2); path([72, 15.5], [73.5, 38], 3.2); path([66.5, -8.2], [73.5, -12], 4);
  strip(pav, G([85.2, 26]), G([84.2, -17.4]), 2.4, PAVE_Y, paverC, 1 / 2, H);                       // brick walk along Washington
  for (const [r, pts] of rd(1298)) {                                                                // brick band on Margin's plaza side
    const band = pts.filter(p => -p[1] > -17.5 && -p[1] < 37); if (band.length < 2) continue;
    addRibbon(pav, band, [-r.width / 2, -r.width / 2 - 2.6], PAVE_Y + 0.004, paverC, 2, H);           // east = driver's left going south
    addCurb(walk, band, -r.width / 2, ROAD_Y - 0.02, PAVE_Y, rgb("#8f8e88"), 1, H); addCurb(walk, band, -r.width / 2 - 2.6, -0.15, PAVE_Y, concrete, -1, H);
  }
  // Memorial: a cluster of slender white poles on a granite drum at the centre, three flagpoles to the north.
  const cy = H(C[0], C[1]) + PAVE_Y, trim3 = bag(P.trim);
  tube(trim3, C[0], C[1], cy - 0.2, cy + 0.55, 2.0, 2.0, rgb("#a8a59e"), 16);
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, x = C[0] + Math.cos(a) * 1.2, z = C[1] + Math.sin(a) * 1.2; tube(trim3, x, z, cy + 0.5, cy + 5.2 + (k % 3) * 0.9, 0.09, 0.06, TRIM, 6); }
  out.poles.push([C[0], C[1]]);
  const flagG = bag(P.flag);
  for (const deg of [65, 90, 115]) {
    const a = deg * Math.PI / 180, x = C[0] + Math.cos(a) * 8.6, z = C[1] - Math.sin(a) * 8.6, y = H(x, z) + PAVE_Y, h = deg === 90 ? 12.5 : 11;
    tube(trim3, x, z, y - 0.2, y + h, 0.11, 0.06, TRIM, 8); globe(trim3, x, y + h + 0.08, z, 0.12, rgb("#c9a640"));
    flag(flagG, x, y + h - 0.35, z, 2.2, 1.2, 0.6);
    out.poles.push([x, z]);
  }
  {
    const x = G([37.5, -4])[0], z = G([37.5, -4])[1], y = H(x, z);       // post office lawn
    tube(trim3, x, z, y - 0.2, y + 10.5, 0.1, 0.055, TRIM, 8); globe(trim3, x, y + 10.58, z, 0.11, rgb("#c9a640")); flag(flagG, x, y + 10.15, z, 2, 1.1, -0.4); out.poles.push([x, z]);
  }
  // Benches around the plaza ring.
  for (let k = 0; k < 8; k++) {
    if (k === 1 || k === 5) continue;
    const a = (k + 0.5) / 8 * Math.PI * 2, x = C[0] + Math.cos(a) * 10.9, z = C[1] + Math.sin(a) * 10.9, y = H(x, z) + PAVE_Y, fr = frame([x, z], [-Math.sin(a), Math.cos(a)]);
    obox(cars, fr, -0.9, 0.9, -0.22, 0.22, y + 0.42, y + 0.48, rgb("#6b4a2e")); obox(cars, fr, -0.9, 0.9, 0.2, 0.26, y + 0.5, y + 0.95, rgb("#6b4a2e"));
    for (const u of [-0.75, 0.75]) obox(cars, fr, u - 0.04, u + 0.04, -0.2, 0.24, y, y + 0.44, ACORN_POST);
    out.colliders.push(rectCollider(x, z, Math.atan2(Math.cos(a), -Math.sin(a)), 0.95, 0.3, y, y + 1));
  }
  // Shrub beds around the ring and along the post office front (planted, scaled-down tree crowns).
  for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2 + 0.1; if (Math.abs(Math.sin(a * 2)) > 0.92) continue; out.trees.push({ id: "shrub" + k, x: C[0] + Math.cos(a) * 13.4, z: C[1] + Math.sin(a) * 13.4, k: 0.32, y: -0.8, c: "#4e6b37" }); }
  for (let n = -6; n < 33; n += 2.6) if (n < 2.8 || n > 21.5) out.trees.push({ id: "hedge" + n, x: G([29.6, n])[0] + 0.6, z: -n, k: 0.28, y: -0.75, c: "#47633a" });
  // Large trees seen in the aerial that the city street-tree layer does not list (estimated positions).
  for (const [e, n] of [[-20, -16.5], [-6, -16.8], [36, 28], [-60.5, 50]]) { const g = G([e, n]); out.trees.push({ id: "sqtree" + e + n, x: g[0], z: g[1], k: 1.45 }); }

  // Street lighting: double-acorn posts around the plaza and the post office, cobra heads on the streets.
  const acorn = (e, n) => {
    const [x, z] = G([e, n]), y = H(x, z) + PAVE_Y - 0.02;
    tube(posts, x, z, y - 0.3, y + 0.5, 0.2, 0.14, ACORN_POST, 8); tube(posts, x, z, y + 0.5, y + 3.7, 0.08, 0.06, ACORN_POST, 8, false);
    obox(posts, frame([x, z], [1, 0]), -0.62, 0.62, -0.04, 0.04, y + 3.7, y + 3.8, ACORN_POST);
    for (const s of [-0.58, 0.58]) { tube(posts, x + s, z, y + 3.8, y + 3.95, 0.06, 0.1, ACORN_POST, 6); globe(globes, x + s, y + 4.2, z, 0.2, WHITE); out.halos.push(x + s, y + 4.2, z); }
    out.pools.push([x, z, 6.5]); out.poles.push([x, z]);
  };
  for (let k = 0; k < 6; k++) { const a = (k / 6 + 1 / 12) * Math.PI * 2; acorn(70 + Math.cos(a) * 12.9, 3.5 + Math.sin(a) * 12.9); }
  for (const [e, n] of [[61.2, 33], [59.5, 21], [57.2, 7], [53.9, -9], [84.5, 18], [84.2, -10], [41, 22.5], [41, 2.5], [39.8, -16.6]]) acorn(e, n);
  const cobra = (id, side, from, every) => {
    for (const [r, pts] of rd(id)) {
      const L = lineLength(pts), sw = side > 0 ? r.sideR : r.sideL, off = (r.width / 2 + Math.max(0.6, sw * 0.35)) * side;
      for (let d = from; d < L - 4; d += every) {
        const p = pointAt(pts, d), x = p.x - p.tz * off, z = p.z + p.tx * off, y = H(x, z) + WALK_Y - 0.02;
        if (inRing2(out.paved, x, z)) continue;
        tube(posts, x, z, y - 0.3, y + 8.4, 0.13, 0.08, rgb("#5f6266"), 8);
        const ax = -p.tz * -side, az = p.tx * -side, hx = x + ax * 2.3, hz = z + az * 2.3;
        beam(posts, [x, y + 8.2, z], [hx, y + 8.45, hz], 0.05, 0.05, rgb("#5f6266"));
        obox(posts, frame([hx, hz], [ax, az]), -0.15, 0.6, -0.22, 0.22, y + 8.25, y + 8.5, rgb("#6c6f73"));
        obox(globes, frame([hx, hz], [ax, az]), 0, 0.5, -0.17, 0.17, y + 8.2, y + 8.25, WHITE, 0.5, false);
        out.halos.push(hx + ax * 0.25, y + 8.15, hz + az * 0.25); out.pools.push([hx, hz, 10]); out.poles.push([x, z]);
      }
    }
  };
  cobra(565, 1, 18, 34); cobra(565, -1, 34, 34); cobra(1115, -1, 10, 34); cobra(1511, 1, 8, 30); cobra(1298, 1, 26, 30); cobra(1423, 1, 14, 30); cobra(1371, -1, 12, 30); cobra(509, -1, 16, 34);

  out.flushLights = (postsG, pools) => { for (const [x, z, R] of out.pools) lightPool(pools, x, z, R, H, PAVE_Y + 0.06); };
  out.meshes = () => {
    const castFor = new Set([P.po, P.civic, P.shop, P.stone, P.office, P.brick, P.dock, P.trim, P.cars, M.posts, P.flag]);
    return [...geos].filter(([, g]) => !g.empty).map(([mat, g]) => [g, mat, castFor.has(mat)]);
  };
  return out;
}

function inRing2(paved, x, z) { for (const p of paved) if (p.ring && inRing(p.ring, x, z)) return true; return false; }
function rectCollider(x, z, hd, hl, hw, base, top) {
  const c = Math.cos(hd), s = Math.sin(hd), pts = [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]].map(([u, w]) => [x + c * u - s * w, z + s * u + c * w]);
  const ring = ccw(pts), xs = ring.map(p => p[0]), zs = ring.map(p => p[1]);
  return { ring, box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], top, base };
}
// A flag hanging from a pole, with a baked ripple. `dir` swings it east (+) or west (-).
function flag(g, x, y, z, w, h, dir) {
  const n = 8, a = dir >= 0 ? 0.35 : Math.PI + 0.35;
  for (let i = 0; i < n; i++) {
    const P = (k, v) => { const d = k / n * w, rip = Math.sin(k / n * 5.5) * 0.12 * (k / n); return [x + Math.cos(a) * d - Math.sin(a) * rip, y - v * h - (k / n) * 0.12, z + Math.sin(a) * d + Math.cos(a) * rip, k / n, 1 - v]; };
    g.tri(P(i, 0), P(i + 1, 0), P(i + 1, 1), WHITE, [-Math.sin(a), 0, Math.cos(a)]); g.tri(P(i, 0), P(i + 1, 1), P(i, 1), WHITE, [-Math.sin(a), 0, Math.cos(a)]);
  }
}

// Shared building kit for other modules (frontages.js and later work). Read the functions above for
// argument meanings; they are used unchanged by the square's own builders, so treat them as stable.
export const kit = { rgb, shade, PX, bricks, glassFill, muntins, ccw, quad, frame, fp, obox, ybox, tube, globe, beam, cap, inset, norm2, facade, parapetRoof, groundStats, pediment, patch, strip, rectCollider };
