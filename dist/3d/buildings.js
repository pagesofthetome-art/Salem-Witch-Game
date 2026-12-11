// Generic Salem façade kit (AI3 / urban assets lane).
// The kit is deliberately batched into the renderer's existing wall, brick and roof Geo objects.
// Footprint geometry comes from city GIS. All building families, heights, floor counts, windows,
// colours and roofs in this generic path are procedural estimates unless an upstream record says
// otherwise. Address-specific observations belong in dist/data/salem/frontages/evidence_index.json.
// Street-level material/proportion references: Drive 1-1WFZugOXiet2M-HatwTH5oJGEWeqEKi (98 Front St)
// and 1S4stZs36HNXV_gWQPgXLWbiFFZOU3jpZ (144 Washington St); no source-image pixels are sampled.
import * as THREE from "three";
import { canvasTex } from "./meshes.js";
import { hash, random } from "./data.js";

const BAY = 3.2;
const STORY = 3.0;
const TILE_W = BAY * 4;       // four bays across a shared texture tile
const TILE_H = STORY * 2;     // storefront row + upper-floor row
const BRICK_MORTAR = "#b8b0a2";
const BRICK_BASE = [145, 87, 71];
const BRICK_PALETTE = ["#8a4f3f", "#925646", "#9b5e4a"];
const SIDING = ["#d8d1c3", "#aeb8b4", "#818f97", "#a5ad9f", "#b8aa96", "#757f78", "#c7c0b2"];
const ROOF = ["#43484a", "#514c48", "#595b58", "#474c50", "#60574e"];

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const color = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const BRICK_REFERENCE = color("#915747");
const BRICK_TINTS = BRICK_PALETTE.map(hex => color(hex).map((v, i) => v / BRICK_REFERENCE[i]));

function seededTexture(anisotropy, width, height, draw) {
  const t = canvasTex(width, height, draw);
  t.anisotropy = anisotropy;
  return t;
}

// Four-bay atlas. The x axis spans 12.8 m and y spans 6 m in world space. A standard
// brick unit is 0.20 m long; three courses including mortar occupy 0.20 m vertically.
function brickBackdrop(g, rowY, seed) {
  const r = random(seed), x0 = 0, y0 = rowY, w = 512, h = 256;
  g.fillStyle = BRICK_MORTAR; g.fillRect(x0, y0, w, h);
  const bw = 8, course = 6; // 8 px = 0.20 m; 6 px ~= 0.070 m/course at this atlas scale.
  for (let y = y0; y < y0 + h; y += course) {
    const offset = (Math.floor((y - y0) / course) & 1) ? -bw / 2 : 0;
    for (let x = x0 + offset; x < x0 + w; x += bw) {
      const k = 0.965 + r() * 0.07;
      const c = BRICK_BASE.map(v => clamp(Math.round(v * k), 0, 255));
      g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
      g.fillRect(x + 0.7, y + 0.7, bw - 1.2, course - 1.2);
    }
  }
}

function sidingBackdrop(g, rowY, seed) {
  g.fillStyle = "#fff"; g.fillRect(0, rowY, 512, 256);
  const r = random(seed);
  for (let y = rowY; y < rowY + 256; y += 9) {
    const shade = 0.94 + r() * 0.06;
    g.fillStyle = `rgba(0,0,0,${(1 - shade).toFixed(3)})`; g.fillRect(0, y, 512, 9);
    g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(0, y, 512, 1);
    g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(0, y + 2, 512, 2);
  }
}

function drawUpperWindow(g, bay, rowY, seed) {
  const r = random(seed + bay * 101), { x, y, w, h } = upperWindowMetrics(bay, rowY);
  // Recess, pale wood/stone casing, dark glass and restrained six-over-six sash.
  g.fillStyle = "rgba(20,22,23,.34)"; g.fillRect(x - 7, y - 7, w + 14, h + 14);
  g.fillStyle = bay % 2 ? "#ddd7ca" : "#e8e0d2"; g.fillRect(x - 4, y - 4, w + 8, h + 8);
  const gr = g.createLinearGradient(x, y, x + w, y + h);
  gr.addColorStop(0, "#71818a"); gr.addColorStop(.45, "#34424a"); gr.addColorStop(1, "#1e292f");
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.fillStyle = "rgba(242,245,241,.17)"; g.beginPath(); g.moveTo(x + 2, y + 3); g.lineTo(x + w * .36, y + 3); g.lineTo(x + 2, y + h * .42); g.closePath(); g.fill();
  g.fillStyle = "#e2dbcf";
  g.fillRect(x + w * .48 - 1.3, y, 2.6, h);
  g.fillRect(x, y + h * .52 - 1.3, w, 2.6);
  if (bay === 1 || bay === 3) {
    g.fillRect(x + w / 3 - .8, y, 1.6, h); g.fillRect(x + 2 * w / 3 - .8, y, 1.6, h);
  }
  g.fillStyle = bay % 2 ? "#c9c1b3" : "#d5cdbf";
  g.fillRect(x - 8, y + h + 4, w + 16, 6);
  // A tiny amount of per-tile sash wear avoids a sterile repeated grid.
  if (r() < .4) { g.fillStyle = "rgba(75,68,57,.16)"; g.fillRect(x - 3, y + h + 10, w + 6, 2); }
  return { x, y, w, h };
}

function upperWindowMetrics(bay, rowY) {
  const x0 = bay * 128, w = [46, 52, 42, 58][bay], h = [132, 142, 124, 148][bay];
  return { x: x0 + (128 - w) / 2, y: rowY + (256 - h) / 2, w, h };
}

function drawStoreWindow(g, bay, seed, rowY = 0) {
  const r = random(seed + bay * 79), x0 = bay * 128, y0 = rowY;
  const fascia = ["#ddd6c9", "#c9c0b2", "#d4cbbd", "#c5bdae"][bay];
  g.fillStyle = "rgba(29,26,23,.18)"; g.fillRect(x0 + 7, y0 + 24, 114, 28);
  g.fillStyle = fascia; g.fillRect(x0 + 6, y0 + 22, 116, 27); // intentionally blank sign band
  g.fillStyle = "#796e5f"; g.fillRect(x0 + 6, y0 + 49, 116, 5);
  const wx = x0 + 13, wy = y0 + 65, ww = 75, wh = 158;
  g.fillStyle = "#e5dfd4"; g.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
  const gr = g.createLinearGradient(wx, wy, wx + ww, wy + wh);
  gr.addColorStop(0, "#77878b"); gr.addColorStop(.5, "#39464a"); gr.addColorStop(1, "#202a2d");
  g.fillStyle = gr; g.fillRect(wx, wy, ww, wh);
  g.fillStyle = "rgba(238,242,233,.14)"; g.beginPath(); g.moveTo(wx + 3, wy + 4); g.lineTo(wx + ww * .36, wy + 4); g.lineTo(wx + 4, wy + wh * .42); g.closePath(); g.fill();
  g.fillStyle = "#e2dbcf"; g.fillRect(wx + ww * .48 - 1.5, wy, 3, wh);
  // One narrow entry in the four-bay tile; no words, logos, or identifiable business marks.
  if (bay === 2) {
    const dx = x0 + 94, dw = 21;
    g.fillStyle = "#e5dfd4"; g.fillRect(dx - 3, wy - 4, dw + 6, wh + 8);
    g.fillStyle = r() < .5 ? "#303b3e" : "#3d4545"; g.fillRect(dx, wy, dw, wh);
    g.fillStyle = "rgba(228,231,221,.55)"; g.fillRect(dx + 2, wy + 5, 2, wh * .42);
    g.fillStyle = "#c7bdab"; g.fillRect(dx + dw - 5, wy + wh * .55, 2, 4);
  }
  return { x: wx, y: wy, w: ww, h: wh };
}

function drawHouseGround(g, bay, seed, rowY) {
  const x0 = bay * 128, x = x0 + 13, y = rowY + 65, w = 75, h = 158;
  const frame = bay % 2 ? "#e2dbcf" : "#d8d1c4";
  g.fillStyle = "rgba(20,22,23,.34)"; g.fillRect(x - 7, y - 7, w + 14, h + 14);
  g.fillStyle = frame; g.fillRect(x - 4, y - 4, w + 8, h + 8);
  const gr = g.createLinearGradient(x, y, x + w, y + h);
  gr.addColorStop(0, "#71818a"); gr.addColorStop(.45, "#34424a"); gr.addColorStop(1, "#1e292f");
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.fillStyle = "rgba(242,245,241,.17)"; g.beginPath(); g.moveTo(x + 2, y + 3); g.lineTo(x + w * .36, y + 3); g.lineTo(x + 2, y + h * .42); g.closePath(); g.fill();
  g.fillStyle = "#e2dbcf";
  g.fillRect(x + w * .48 - 1.3, y, 2.6, h); g.fillRect(x, y + h * .52 - 1.3, w, 2.6);
  if (bay === 2) {
    const dx = x0 + 94, dw = 21;
    g.fillStyle = "#e5dfd4"; g.fillRect(dx - 3, y - 4, dw + 6, h + 8);
    g.fillStyle = seed % 2 ? "#4b463e" : "#5b5042"; g.fillRect(dx, y, dw, h);
    g.fillStyle = "#c7bdab"; g.fillRect(dx + dw - 5, y + h * .55, 2, 4);
  } else {
    g.fillStyle = frame; g.fillRect(x - 8, y + h + 4, w + 16, 6);
  }
}

function makeFacadeAtlas(anisotropy, mode) {
  const isBrick = mode === "brick";
  const atlas = seededTexture(anisotropy, 512, 512, (g) => {
    if (isBrick) { brickBackdrop(g, 0, 220); brickBackdrop(g, 256, 260); }
    else { sidingBackdrop(g, 0, 330); sidingBackdrop(g, 256, 370); }
    // CanvasTexture flips Y on upload: world V=0 samples the bottom canvas row. Put the
    // ground-floor atlas row at the bottom so the renderer's lowest wall segment gets glazing.
    for (let bay = 0; bay < 4; bay++) {
      if (isBrick) drawStoreWindow(g, bay, 410, 256);
      else drawHouseGround(g, bay, 430, 256);
      drawUpperWindow(g, bay, 0, 510);
    }
    // Repaint masonry over the lower-row storefront openings so brick piers remain visible.
    if (isBrick) {
      for (let bay = 0; bay < 4; bay++) {
        const x0 = bay * 128;
        g.fillStyle = BRICK_MORTAR;
        g.fillRect(x0, 256, 8, 256); g.fillRect(x0 + 120, 256, 8, 256);
        const r = random(610 + bay);
        for (let y = 256; y < 512; y += 6) {
          const yy = y - 256, xx = x0 + 2 + (Math.floor(yy / 6) % 2 ? 3 : 0);
          const c = BRICK_BASE.map(v => clamp(Math.round(v * (0.97 + r() * .06)), 0, 255));
          g.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
          g.fillRect(xx, y + .7, 4, 4.8); g.fillRect(x0 + 121 + (Math.floor(yy / 6) % 2 ? 1 : 0), y + .7, 5, 4.8);
        }
      }
    }
  });
  return atlas;
}

function makeGlowAtlas(anisotropy) {
  return seededTexture(anisotropy, 512, 512, (g) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
    const r = random(804);
    // Two of four atlas bays (50%) glow on each upper and ground row; bay phase varies by building.
    const chooseTwo = items => new Set(items.map(i => [i, r()]).sort((a, b) => a[1] - b[1]).slice(0, 2).map(x => x[0]));
    const upperLit = chooseTwo([0, 1, 2, 3]);
    const shopLit = chooseTwo([0, 1, 2, 3]);
    for (let bay = 0; bay < 4; bay++) {
      if (shopLit.has(bay)) {
        const wx = bay * 128 + 13, wy = 256 + 65, ww = 75, wh = 158;
        const gr = g.createRadialGradient(wx + ww * .45, wy + wh * .55, 2, wx + ww * .45, wy + wh * .55, wh * .72);
        gr.addColorStop(0, "#fff0bd"); gr.addColorStop(1, "#c1803c");
        g.fillStyle = gr; g.fillRect(wx, wy, ww, wh);
        g.fillStyle = "#171b1c"; g.fillRect(wx + ww * .48 - 1.5, wy, 3, wh); g.fillRect(wx, wy + wh * .52 - 1.5, ww, 3);
      }
      if (upperLit.has(bay)) {
        const win = upperWindowMetrics(bay, 0);
        const gr = g.createRadialGradient(win.x + win.w * .45, win.y + win.h * .55, 2, win.x + win.w * .45, win.y + win.h * .55, win.h * .75);
        gr.addColorStop(0, "#ffcf8a"); gr.addColorStop(1, "#ad7138");
        g.fillStyle = gr; g.fillRect(win.x, win.y, win.w, win.h);
        g.fillStyle = "#171b1c"; g.fillRect(win.x + win.w * .48 - 1.3, win.y, 2.6, win.h);
        g.fillRect(win.x, win.y + win.h * .52 - 1.3, win.w, 2.6);
      }
    }
  });
}

// High/Ultra (pbr.js): the same window layout over a flat white wall, as an exact RGBA DataTexture
// whose alpha is 1 where bare wall shows. pbr.js multiplies photographed brick or clapboard
// detail (CC0, world-space scaled) into those wall pixels only; glass, casings and fascias keep
// this atlas. A DataTexture avoids the canvas's premultiplied alpha losing colour under a=0.
export function makeFacadeAtlasPBR(anisotropy, mode) {
  const isBrick = mode === "brick", S = 512;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const g = cv.getContext("2d", { willReadFrequently: true });
  for (let bay = 0; bay < 4; bay++) {
    if (isBrick) drawStoreWindow(g, bay, 410, 256); else drawHouseGround(g, bay, 430, 256);
    drawUpperWindow(g, bay, 0, 510);
  }
  if (isBrick) for (let bay = 0; bay < 4; bay++) { g.clearRect(bay * 128, 256, 8, 256); g.clearRect(bay * 128 + 120, 256, 8, 256); }
  const src = g.getImageData(0, 0, S, S).data, out = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) {
    const so = y * S * 4, d = (S - 1 - y) * S * 4;        // DataTexture row 0 is V=0 (canvas bottom)
    for (let x = 0; x < S * 4; x += 4) {
      const a = src[so + x + 3] / 255, w = 255 * (1 - a);
      out[d + x] = Math.round(src[so + x] * a + w); out[d + x + 1] = Math.round(src[so + x + 1] * a + w);
      out[d + x + 2] = Math.round(src[so + x + 2] * a + w); out[d + x + 3] = Math.round(w);
    }
  }
  const t = new THREE.DataTexture(out, S, S, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  t.anisotropy = anisotropy; t.needsUpdate = true;
  return t;
}

// Replaces the shared white façade/brick/glow maps with one compact, physically scaled set.
// It adds no per-building material, mesh, or draw call; both quality tiers share the same maps.
export function makeBuildingMaterials(anisotropy = 1) {
  return {
    tex: {
      facade: makeFacadeAtlas(anisotropy, "siding"),
      brick: makeFacadeAtlas(anisotropy, "brick"),
      glow: makeGlowAtlas(anisotropy)
    }
  };
}

function footprintMetrics(ring) {
  let best = null, area = 0, perim = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x, z] = ring[i], [nx, nz] = ring[(i + 1) % ring.length];
    area += x * nz - nx * z; perim += Math.hypot(nx - x, nz - z);
    const len = Math.hypot(nx - x, nz - z); if (len < .2) continue;
    const ax = (nx - x) / len, az = (nz - z) / len;
    let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity;
    for (const [px, pz] of ring) {
      const u = px * ax + pz * az, w = -px * az + pz * ax;
      u0 = Math.min(u0, u); u1 = Math.max(u1, u); w0 = Math.min(w0, w); w1 = Math.max(w1, w);
    }
    const boxArea = (u1 - u0) * (w1 - w0);
    if (!best || boxArea < best.area) best = { ax, az, u0, u1, w0, w1, area: boxArea };
  }
  const planArea = Math.abs(area) * .5;
  if (!best || !(best.area > 0)) return { area: planArea, perimeter: perim, aspect: 1, fill: 0, box: null };
  const du = best.u1 - best.u0, dw = best.w1 - best.w0;
  if (du < dw) {
    const old = best;
    best = { ax: -old.az, az: old.ax, u0: old.w0, u1: old.w1, w0: -old.u1, w1: -old.u0, area: old.area };
  }
  const L = best.u1 - best.u0, W = best.w1 - best.w0;
  return { area: planArea, perimeter: perim, aspect: L / Math.max(W, .01), fill: planArea / best.area, box: best };
}

// This selector is intentionally explainable: footprint shape and estimated floor count set the
// archetype. It does not claim to identify a parcel's real use or façade without a cited observation.
function selectFamily(b, m, seed) {
  const floors = clamp(Math.round(b.floors || 2), 1, 6);
  const r = random(seed + 37);
  if (m.area >= 900 || floors >= 5) return { id: "civic-masonry", floors, material: "brick", ground: "brick", roof: "flat", variant: 3, inferred: true };
  if ((m.area >= 160 && m.aspect >= 1.75) || (m.area >= 420 && floors >= 2)) return { id: "commercial-row", floors, material: "brick", ground: "brick", roof: "flat", variant: 3, inferred: true };
  if (floors >= 3 && m.area <= 460) return { id: "triple-decker", floors, material: "siding", ground: "siding", roof: "flat", variant: 1, inferred: true };
  if (floors <= 2 && m.area <= 250 && m.fill >= .68) {
    const style = r();
    if (style < .22) return { id: "first-period-or-workers-vernacular", floors, material: "siding", ground: "siding", roof: "gable-if-rectangular", variant: 0, inferred: true };
    if (style < .52) { const material = r() < .48 ? "brick" : "siding"; return { id: "federal", floors, material, ground: material, roof: "hip-if-rectangular", variant: 2, inferred: true }; }
    if (style < .79) { const material = r() < .35 ? "brick" : "siding"; return { id: "colonial-georgian", floors, material, ground: material, roof: "gable-if-rectangular", variant: 0, inferred: true }; }
    return { id: "colonial-revival", floors, material: "siding", ground: "siding", roof: "gable-if-rectangular", variant: 0, inferred: true };
  }
  if (m.area > 360) return { id: "civic-masonry", floors, material: "brick", ground: "brick", roof: "flat", variant: 3, inferred: true };
  return { id: "clapboard-house", floors, material: "siding", ground: "siding", roof: floors > 2 ? "flat" : "pitched-if-rectangular", variant: 0, inferred: true };
}

function wallFace(g, a, b, topA, topB, bottomA, bottomB, color0, u0, u1, v0, v1, nx, nz) {
  const p0 = [a[0], bottomA, a[1], u0, v0], p1 = [b[0], bottomB, b[1], u1, v0];
  const p2 = [b[0], topB, b[1], u1, v1], p3 = [a[0], topA, a[1], u0, v1];
  const hint = [nx, 0, nz];
  g.tri(p0, p1, p2, color0, hint); g.tri(p0, p2, p3, color0, hint);
}

function addFlatRoof(g, ring, y, c) {
  const contour = ring.map(([x, z]) => new THREE.Vector2(x, z));
  let tris;
  try { tris = THREE.ShapeUtils.triangulateShape(contour, []); } catch (_) { return; }
  for (const [i, j, k] of tris) {
    const pt = n => [ring[n][0], y, ring[n][1], ring[n][0] / 6, ring[n][1] / 6];
    g.flat(pt(i), pt(j), pt(k), c);
  }
}

function addPitchedRoof(walls, roofs, ring, box, y, wallC, roofC, seed, hip = false) {
  const { ax, az, u0, u1, w0, w1 } = box, span = w1 - w0;
  if (span < 2 || u1 - u0 < 3) return false;
  const rise = clamp(span * .39, 1.25, 3.2), wm = (w0 + w1) * .5, overhang = .18;
  const P = (u, w, h, tu, tv) => [u * ax - w * az, h, u * az + w * ax, tu, tv];
  // Metric roof UVs (6 m per unit, like flat roofs): u runs along the ridge, v up the slope from
  // the eave, so shingle/slate courses keep their real size on every roof instead of stretching.
  const half = span * .5 + overhang, sl = Math.hypot(half, rise) / half;
  const S = (u, w, h) => P(u, w, h, u / 6, (half - Math.abs(w - wm)) * sl / 6);
  const e00 = S(u0 - overhang, w0 - overhang, y), e10 = S(u1 + overhang, w0 - overhang, y);
  const e01 = S(u0 - overhang, w1 + overhang, y), e11 = S(u1 + overhang, w1 + overhang, y);
  const inset = hip ? Math.min(span * .5, (u1 - u0) * .22) : 0;
  const ridgeA = S(u0 + inset, wm, y + rise), ridgeB = S(u1 - inset, wm, y + rise);
  const run = inset + overhang, hs = Math.hypot(run, rise) / Math.max(run, .01);
  const E = (u, w, h, ue) => P(u, w, h, w / 6, Math.max(0, run - Math.abs(u - ue)) * hs / 6);
  const center = P((u0 + u1) * .5, wm, y, 0, 0);
  const away = (...pts) => { let x = 0, z = 0; for (const p of pts) { x += p[0]; z += p[2]; } return [x / pts.length - center[0], .25, z / pts.length - center[2]]; };
  roofs.tri(e00, e10, ridgeB, roofC, away(e00, e10)); roofs.tri(e00, ridgeB, ridgeA, roofC, away(e00, e10));
  roofs.tri(e01, e11, ridgeB, roofC, away(e01, e11)); roofs.tri(e01, ridgeB, ridgeA, roofC, away(e01, e11));
  if (hip) {
    const ua = u0 + inset, ub = u1 - inset;
    roofs.tri(E(u0 - overhang, w0 - overhang, y, ua), E(u0 - overhang, w1 + overhang, y, ua), E(ua, wm, y + rise, ua), roofC, away(e00, e01));
    roofs.tri(E(u1 + overhang, w0 - overhang, y, ub), E(ub, wm, y + rise, ub), E(u1 + overhang, w1 + overhang, y, ub), roofC, away(e10, e11));
  } else {
    // Fill gable ends in the same wall batch. This is a shape estimate over the GIS roofprint.
    walls.tri(P(u0, w0, y, 0, .5), P(u0, w1, y, 0, .5), P(u0 + inset, wm, y + rise, 0, 1), wallC, away(e00, e01));
    walls.tri(P(u1, w0, y, 0, .5), P(u1 - inset, wm, y + rise, 0, 1), P(u1, w1, y, 0, .5), wallC, away(e10, e11));
  }
  return { rise, hip };
}

function addRoofBox(g, cx, cz, y, sx, sz, h, c) {
  const x0 = cx - sx / 2, x1 = cx + sx / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
  const p = (x, yy, z) => [x, yy, z, x / 6, z / 6];
  const a = p(x0, y, z0), b = p(x1, y, z0), d = p(x0, y, z1), e = p(x1, y, z1);
  const A = p(x0, y + h, z0), B = p(x1, y + h, z0), D = p(x0, y + h, z1), E = p(x1, y + h, z1);
  g.tri(a, b, B, c, [0, 0, -1]); g.tri(a, B, A, c, [0, 0, -1]);
  g.tri(b, e, E, c, [1, 0, 0]); g.tri(b, E, B, c, [1, 0, 0]);
  g.tri(e, d, D, c, [0, 0, 1]); g.tri(e, D, E, c, [0, 0, 1]);
  g.tri(d, a, A, c, [-1, 0, 0]); g.tri(d, A, D, c, [-1, 0, 0]);
  g.flat(A, B, E, c); g.flat(A, E, D, c);
}

function addParapet(g, ring, y, height, tint, phase = 0) {
  let run = phase;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < .15) continue;
    const nx = dz / L, nz = -dx / L;
    wallFace(g, [a[0] + nx * .06, a[1] + nz * .06], [b[0] + nx * .06, b[1] + nz * .06], y + height, y + height, y, y,
      tint, run / TILE_W, (run + L) / TILE_W, .5, .5 + height / STORY * .5, nx, nz);
    run += L;
  }
}

function addStackedBay(g, ring, baseY, storeyTop, floors, tint, phase) {
  let edge = null;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!edge || L > edge.length) edge = { a, b, length: L };
  }
  if (!edge || edge.length < 5.5) return;
  const { a, b, length: L } = edge, tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L;
  const nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L;
  const centerX = (a[0] + b[0]) * .5, centerZ = (a[1] + b[1]) * .5, half = Math.min(0.9, L * .12), depth = .34;
  const backL = [centerX - tx * half, centerZ - tz * half], backR = [centerX + tx * half, centerZ + tz * half];
  const frontL = [backL[0] + nx * depth, backL[1] + nz * depth], frontR = [backR[0] + nx * depth, backR[1] + nz * depth];
  const uv0 = phase / TILE_W, uW = (half * 2) / TILE_W;
  for (let floor = 1; floor < floors; floor++) {
    const bottom = storeyTop + (floor - 1) * STORY + .72, top = Math.min(bottom + 1.6, storeyTop + floor * STORY - .24);
    if (top <= bottom + .2) continue;
    wallFace(g, frontL, frontR, top, top, bottom, bottom, tint, uv0, uv0 + uW, .5, 1, nx, nz);
    wallFace(g, backL, frontL, top, top, bottom, bottom, mul(tint, .92), uv0, uv0 + depth / TILE_W, .5, 1, -tx, -tz);
    wallFace(g, frontR, backR, top, top, bottom, bottom, mul(tint, .92), uv0, uv0 + depth / TILE_W, .5, 1, tx, tz);
    const p0 = [backL[0], top, backL[1], 0, 0], p1 = [backR[0], top, backR[1], 1, 0];
    const p2 = [frontR[0], top, frontR[1], 1, 1], p3 = [frontL[0], top, frontL[1], 0, 1];
    g.flat(p0, p1, p2, tint); g.flat(p0, p2, p3, tint);
  }
}

function centroid(ring) {
  let x = 0, z = 0;
  for (const p of ring) { x += p[0]; z += p[1]; }
  return [x / ring.length, z / ring.length];
}

export function buildGenericBuilding(b, H, mats, geo, ctx = {}) {
  // Low tier retains the original fast shared-shell path and its zero extra per-building cost.
  if (ctx.quality === "low" || !b?.ring || b.ring.length < 3 || !geo?.walls || !geo?.bricks || !geo?.roofs) return null;
  const seed = hash(b.id), r = typeof ctx.rand === "function" ? ctx.rand : random(seed), m = footprintMetrics(b.ring), profile = selectFamily(b, m, seed);
  const floors = profile.floors, baseMeasured = Number.isFinite(b.h) && b.h > 0 && b.measured;
  const floorH = baseMeasured ? clamp(b.h / floors, 2.55, 4.2) : STORY;
  const groundH = profile.id === "commercial-row" ? 3.6 : floorH;
  const upperH = baseMeasured ? floorH : STORY;
  const [cx, cz] = centroid(b.ring);
  let gmin = Infinity, gmean = 0;
  for (const [x, z] of b.ring) { const h = H(x, z); gmin = Math.min(gmin, h); gmean += h; }
  gmean /= b.ring.length;
  const base = gmin - .18;
  const groundTop = gmean + groundH;
  const wallTop = groundTop + Math.max(0, floors - 1) * upperH;
  const isPitched = /^(?:gable|hip)-if-rectangular$/.test(profile.roof) && floors <= 2 && m.fill >= .78 && m.aspect >= 1.2 && m.area <= 260;
  const hipRoof = isPitched && profile.roof === "hip-if-rectangular";
  const roofStyle = isPitched ? (hipRoof ? "hip-estimate" : "gable-estimate") : profile.roof;
  const parapetH = profile.roof === "flat" && (profile.id === "commercial-row" || profile.id === "civic-masonry") ? .54 : 0;
  const pitchRise = isPitched && m.box ? clamp((m.box.w1 - m.box.w0) * .39, 1.25, 3.2) : 0;
  const roofDeck = wallTop + parapetH;
  const familyTint = profile.material === "brick"
    ? mul(BRICK_TINTS[Math.floor(r() * BRICK_TINTS.length)], .98 + r() * .04)
    : color(SIDING[Math.floor(r() * SIDING.length)]);
  const sideShade = 0.92 + r() * .12;
  const roofTint = color(ROOF[Math.floor(r() * ROOF.length)]);
  const wallGeo = profile.material === "brick" ? geo.bricks : geo.walls;
  // Start on a whole 3.2 m bay so the shared atlas never cuts a window through a wall edge.
  const phase = Math.floor(r() * 4) * BAY;
  let run = phase;

  for (let i = 0; i < b.ring.length; i++) {
    const a = b.ring[i], c = b.ring[(i + 1) % b.ring.length], dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz);
    if (L < .08) continue;
    const nx = dz / L, nz = -dx / L, shade = sideShade * (0.92 + 0.08 * Math.abs(dx / L));
    const wallC = mul(familyTint, shade), u0 = run / TILE_W, u1 = (run + L) / TILE_W;
    const ya = H(a[0], a[1]), yc = H(c[0], c[1]);
    const footA = Math.min(base, ya - .12), footC = Math.min(base, yc - .12);
    // Ground gets its row; each upper storey repeats V=.5..1 so storefront panes never wrap
    // back into upper elevations. All floors remain in the same shared wall batch.
    wallFace(wallGeo, a, c, groundTop, groundTop, footA, footC, wallC, u0, u1, 0, .5, nx, nz);
    for (let floor = 1; floor < floors; floor++) {
      const y0 = groundTop + (floor - 1) * upperH, y1 = y0 + upperH;
      wallFace(wallGeo, a, c, y1, y1, y0, y0, wallC, u0, u1, .5, 1, nx, nz);
    }
    run += L;
  }

  if (isPitched) {
    addPitchedRoof(wallGeo, geo.roofs, b.ring, m.box, wallTop, familyTint, roofTint, seed, hipRoof);
  } else {
    if (parapetH > 0) addParapet(wallGeo, b.ring, wallTop, parapetH, familyTint, phase);
    addFlatRoof(geo.roofs, b.ring, roofDeck, roofTint);
  }

  // Some small residential footprints receive a shallow, vertically stacked projecting bay.
  // The exact façade and porch layout is procedural; this is an archetype variation, not a survey.
  if (profile.id === "triple-decker" && floors > 1 && r() < .42) {
    addStackedBay(wallGeo, b.ring, base, groundTop, floors, familyTint, phase);
  }

  // Roof clutter is deliberately sparse and batched into the shared roof Geo. High only.
  if (ctx.quality === "high") {
    if (profile.id === "commercial-row" || profile.id === "civic-masonry") {
      if (m.area > 420 && r() < .68) {
        const count = m.area > 1000 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const ox = (r() - .5) * Math.min(8, m.aspect * 2), oz = (r() - .5) * Math.min(5, m.area / 180);
          addRoofBox(geo.roofs, cx + ox, cz + oz, roofDeck + .04, 1.2 + r() * .5, .8 + r() * .35, .48 + r() * .24, color(r() < .5 ? "#777873" : "#8a8982"));
        }
      }
      if (r() < .35) addRoofBox(geo.roofs, cx - .8, cz + .65, roofDeck + .04, .28, .28, .9 + r() * .35, color("#5e5e59"));
    } else if (roofStyle === "gable-estimate") {
      const x = cx + (r() - .5) * .65, z = cz + (r() - .5) * .65;
      addRoofBox(geo.roofs, x, z, wallTop + .55, .38, .42, .82 + r() * .28, color("#675f55"));
    } else if (profile.id === "triple-decker" && r() < .32) {
      addRoofBox(geo.roofs, cx + (r() - .5), cz + (r() - .5), wallTop + .04, .34, .34, .68, color("#68645c"));
    }
  }

  return { ring: b.ring, box: b.box, top: Math.max(roofDeck + pitchRise + .15, wallTop + .15), base,
    userData: { salemBuildingFamily: profile.id, familyConfidence: "inferred from footprint and estimated floors", roofStatus: isPitched ? "estimated" : profile.roof, heightStatus: baseMeasured ? "measured input" : "estimated" } };
}

