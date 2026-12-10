// Salem Essex Street / service-edge frontage set.
// Footprints come from the city GIS snapshot. Street-view reference images are used only as
// visual leads; no source-image pixels are sampled or shipped. Hidden elevations and all
// building heights remain estimates. See dist/data/salem/frontages/evidence_index.json.
import * as THREE from "three";
import { Geo, canvasTex } from "./meshes.js";
import { kit } from "./square.js";
import { hash, random } from "./data.js";

// FRONTAGES[sourceId] = (b, H, M, bag, roofs) => collider | null.
// The main renderer calls this after square.js and merges the returned geometry per material.
export const FRONTAGES = {};
export const sourceId = b => Number(String(b.id).split("-").pop());

const rgb = kit.rgb;
const C = { roof: rgb("#4c5052") };

function noise(g, w, h, seed, count = 1600, alpha = 0.08) {
  const r = random(seed);
  for (let i = 0; i < count; i++) {
    const x = r() * w, y = r() * h, v = r() > 0.5 ? 255 : 18;
    g.fillStyle = `rgba(${v},${v},${v},${alpha * r()})`;
    g.fillRect(x, y, 1 + r() * 3, 1 + r() * 2);
  }
}

function brickField(g, w, h, seed, color = [145, 66, 53]) {
  const r = random(seed), course = 23, brickW = 56;
  g.fillStyle = "#c9b9aa"; g.fillRect(0, 0, w, h);
  for (let y = 0, row = 0; y < h; y += course, row++) {
    const shift = row % 2 ? -brickW / 2 : 0;
    for (let x = shift; x < w; x += brickW) {
      const k = 0.79 + r() * 0.38;
      const q = color.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
      g.fillStyle = `rgb(${q[0]},${q[1]},${q[2]})`;
      g.fillRect(x + 2, y + 2, brickW - 4, course - 4);
    }
  }
  noise(g, w, h, seed + 17, 900, 0.045);
}

function pane(g, x, y, w, h, opts = {}) {
  const { frame = "#e2ddd2", glass = "#33424b", muntin = true, arch = false, sill = true } = opts;
  const top = y, bottom = y + h, radius = w / 2;
  g.fillStyle = frame;
  if (arch) {
    g.beginPath(); g.arc(x + w / 2, top + radius, radius + 5, Math.PI, 0); g.lineTo(x + w + 5, bottom + 4); g.lineTo(x - 5, bottom + 4); g.closePath(); g.fill();
  } else g.fillRect(x - 5, y - 5, w + 10, h + 10);
  g.fillStyle = "rgba(20,25,29,.45)";
  if (arch) {
    g.beginPath(); g.arc(x + w / 2, top + radius, radius, Math.PI, 0); g.lineTo(x + w, bottom); g.lineTo(x, bottom); g.closePath(); g.fill();
  } else g.fillRect(x, y, w, h);
  const grad = g.createLinearGradient(x, y, x + w, bottom);
  grad.addColorStop(0, "#70808a"); grad.addColorStop(.48, glass); grad.addColorStop(1, "#1c262c");
  g.fillStyle = grad;
  if (arch) {
    g.beginPath(); g.arc(x + w / 2, top + radius, radius - 2, Math.PI, 0); g.lineTo(x + w - 2, bottom - 2); g.lineTo(x + 2, bottom - 2); g.closePath(); g.fill();
  } else g.fillRect(x + 2, y + 2, w - 4, h - 4);
  g.fillStyle = "rgba(238,240,232,.16)"; g.beginPath(); g.moveTo(x + 4, y + 5); g.lineTo(x + w * .42, y + 5); g.lineTo(x + 5, y + h * .48); g.fill();
  if (muntin) {
    g.fillStyle = frame; g.fillRect(x + w * .49 - 2, y, 4, h);
    g.fillRect(x, y + h * .52 - 2, w, 4);
    if (arch) { g.beginPath(); g.arc(x + w / 2, top + radius, radius * .70, Math.PI, 0); g.strokeStyle = frame; g.lineWidth = 3; g.stroke(); }
  }
  if (sill) { g.fillStyle = "#bfb9ad"; g.fillRect(x - 10, bottom + 3, w + 20, 8); }
}

function drawBrickStory(g, w, h, seed, options = {}) {
  const base = options.base || [145, 66, 53], frame = options.frame || "#e0d8c9";
  brickField(g, w, h, seed, base);
  const xs = [w * .19, w * .60];
  for (const x of xs) pane(g, x, h * .18, w * .22, h * .57, { frame, arch: !!options.arch, glass: "#303941" });
  if (options.quoins) {
    g.fillStyle = frame;
    for (let y = 0; y < h; y += 13) {
      g.fillRect(6, y, 25, 7); g.fillRect(35, y + 7, 21, 6);
      g.fillRect(w - 31, y, 25, 7); g.fillRect(w - 56, y + 7, 21, 6);
    }
  }
  g.fillStyle = "rgba(45,38,33,.28)"; g.fillRect(0, h - 18, w, 5);
}

function drawStoreBase(g, w, h, seed, variant = 0) {
  const colors = ["#2d3c34", "#452c2d", "#45413a"];
  const band = colors[variant % colors.length];
  g.fillStyle = "#bdb6a9"; g.fillRect(0, 0, w, h);
  // Masonry piers and unlettered horizontal canopy/sign band.
  g.fillStyle = "#8f4639"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#ddd7cb"; g.fillRect(0, 0, w, 23); g.fillRect(0, h - 26, w, 26);
  g.fillStyle = band; g.fillRect(18, 27, w - 36, 70);
  const x = 24, y = 116, ww = w - 48, hh = h - 153;
  g.fillStyle = "#e2ded4"; g.fillRect(x - 7, y - 7, ww + 14, hh + 14);
  const grad = g.createLinearGradient(x, y, x + ww, y + hh);
  grad.addColorStop(0, "#68777d"); grad.addColorStop(.45, "#303a40"); grad.addColorStop(1, "#171e22");
  g.fillStyle = grad; g.fillRect(x, y, ww, hh);
  g.fillStyle = "rgba(255,255,255,.15)"; g.beginPath(); g.moveTo(x + 4, y + 4); g.lineTo(x + ww * .35, y + 4); g.lineTo(x + 5, y + hh * .46); g.fill();
  g.fillStyle = "#ddd7cb"; g.fillRect(x + ww * .49 - 3, y, 6, hh); g.fillRect(x, y + hh * .65, ww, 5);
  // Door leaf in one bay, kept neutral and text-free.
  g.fillStyle = "#343b3e"; g.fillRect(x + ww * .70, y + hh * .39, ww * .19, hh * .61);
  g.fillStyle = "#afb2ae"; g.fillRect(x + ww * .84, y + hh * .69, 4, 4);
  noise(g, w, h, seed, 380, 0.035);
}

function drawService(g, w, h, seed) {
  g.fillStyle = "#a7a49c"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 38) {
    g.fillStyle = "rgba(67,68,64,.16)"; g.fillRect(0, y, w, 2);
    g.fillStyle = "rgba(70,67,60,.12)"; g.fillRect((y / 38 % 2) * 36, y + 19, w, 2);
  }
  // A restrained ivy patch and irregular tendrils on the service wall; no photo-derived texture.
  const r = random(seed);
  for (let i = 0; i < 72; i++) {
    const x = 30 + r() * w * .55, y = h * .34 + r() * h * .62, rx = 7 + r() * 17, ry = 5 + r() * 12;
    g.fillStyle = ["#344638", "#465b43", "#596447"][Math.floor(r() * 3)];
    g.beginPath(); g.ellipse(x, y, rx, ry, r() * 2, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = "#344638"; g.lineWidth = 5; g.beginPath(); g.moveTo(100, h); g.bezierCurveTo(70, h * .72, 130, h * .58, 115, h * .35); g.stroke();
  g.fillStyle = "rgba(83,73,59,.17)"; g.fillRect(w * .72, h * .12, w * .27, h * .76);
  noise(g, w, h, seed + 1, 1300, 0.07);
}

function makeFrontageMaterials(anisotropy = 1) {
  const texture = (draw, seed = 1) => {
    const t = canvasTex(512, 512, (g, w, h) => draw(g, w, h, seed));
    t.anisotropy = anisotropy;
    return t;
  };
  const tex = {
    brickA: texture((g, w, h, s) => drawBrickStory(g, w, h, s, { base: [145,66,53] }), 101),
    brickB: texture((g, w, h, s) => drawBrickStory(g, w, h, s, { base: [126,59,49], frame: "#d0c6b7" }), 117),
    quoins: texture((g, w, h, s) => drawBrickStory(g, w, h, s, { base: [143,62,49], frame: "#e8e3d8", quoins: true }), 131),
    storeA: texture((g, w, h, s) => drawStoreBase(g, w, h, s, 0), 181),
    storeB: texture((g, w, h, s) => drawStoreBase(g, w, h, s, 1), 197),
    storeC: texture((g, w, h, s) => drawStoreBase(g, w, h, s, 2), 211),
    service: texture(drawService, 251)
  };
  const mat = map => new THREE.MeshLambertMaterial({ vertexColors: true, map });
  const materials = {
    tex,
    patches: [],
    brickA: mat(tex.brickA), brickB: mat(tex.brickB), quoins: mat(tex.quoins),
    storeA: mat(tex.storeA), storeB: mat(tex.storeB), storeC: mat(tex.storeC),
    service: mat(tex.service),
    trim: new THREE.MeshLambertMaterial({ vertexColors: true })
  };
  // All frontage surfaces are static wall materials; the city weather pass needs no snow or wet response.
  materials.patches = Object.values(materials).filter(v => v && v.isMaterial).map(m => [m, 0, 0]);
  return materials;
}

export { makeFrontageMaterials };

function addBand(g, ring, y, height, color, lift = 0.035) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1;
    const nx = dz / L, nz = -dx / L;
    const A = [a[0] + nx * lift, y, a[1] + nz * lift], B = [b[0] + nx * lift, y, b[1] + nz * lift];
    const C0 = [b[0] + nx * lift, y + height, b[1] + nz * lift], D = [a[0] + nx * lift, y + height, a[1] + nz * lift];
    kit.quad(g, [A[0],A[1],A[2],0,0], [B[0],B[1],B[2],L,0], [C0[0],C0[1],C0[2],L,height], [D[0],D[1],D[2],0,height], color, [nx,0,nz]);
  }
}

function addFrontPilasters(g, ring, H, y0, y1, color, gap = 8.4, width = .18) {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < 5) continue;
    const out = [dz / L, -dx / L];
    if (out[1] < .45) continue; // Essex-facing southern elevation only.
    const n = Math.max(1, Math.floor(L / gap));
    for (let k = 0; k <= n; k++) {
      const t = (k + .5) / (n + 1), cx = a[0] + dx * t + out[0] * .06, cz = a[1] + dz * t + out[1] * .06;
      const ux = dx / L * width / 2, uz = dz / L * width / 2;
      const p = [[cx - ux, cz - uz], [cx + ux, cz + uz]];
      for (let j = 0; j < 2; j++) {
        const aa = p[j], bb = p[1 - j];
        const topA = Math.max(y0, H(aa[0], aa[1]) + .2), topB = Math.max(y0, H(bb[0], bb[1]) + .2);
        kit.quad(g, [aa[0],topA,aa[1],0,0], [bb[0],topB,bb[1],1,0], [bb[0],y1,bb[1],1,1], [aa[0],y1,aa[1],0,1], color, [out[0],0,out[1]]);
      }
    }
  }
}

const PROFILES = {
  // 244–256 Essex: GIS footprint is one attached, irregular block. Repeated bays imply individual
  // storefront modules; street-facing detail is supported by several photos, rear is an estimate.
  4779: { floors: 3, ground: ["storeA", "storeB", "storeC"], upper: "brickA", side: "brickB", trim: "pilaster", roof: "flat" },
  // 260/262 Essex: the 261 view gives the clearest two-storey brick and pale quoins reference.
  4576: { floors: 2, ground: ["storeB", "storeA"], upper: "quoins", side: "brickB", trim: "quoins", roof: "flat" },
  // 270 Essex panorama: red brick storefront next to the service gap.
  2189: { floors: 3, ground: ["storeC", "storeB"], upper: "brickA", side: "brickB", trim: "dark", roof: "flat" },
  // 6 High Street: documented as a service/parking elevation, not a main frontage survey.
  7641: { floors: 2, ground: ["service"], upper: "service", side: "service", trim: "service", roof: "flat" }
};

function buildFrontage(b, H, M, bag, roofs, profile) {
  const ring = kit.ccw(b.ring), st = kit.groundStats(ring, H);
  const visualFloors = profile.floors || b.floors || 2;
  const floorH = profile.floorH || 3.15;
  const base = st.gmin - .35;
  const vBase = st.gmean;
  const groundTop = vBase + 3.35;
  const roofDeck = vBase + visualFloors * floorH + .20;
  const parapetTop = roofDeck + .72;
  const groundMaterials = profile.ground.map(k => M[k]);
  const upperMat = M[profile.upper], sideMat = M[profile.side] || upperMat;
  const gTrim = bag.geo(M.trim, true);
  const wall = (o, L) => {
    const south = o[2] > .42;
    const corner = Math.abs(o[0]) > .68;
    if (profile.id === 7641) return { g: bag.geo(M.service, true), bay: 8.4, tile: 8.4, th: 3.2 };
    if (south) {
      const ix = Math.abs(Math.floor((L + sourceId(b) * .173) / 4.2)) % groundMaterials.length;
      return { g: bag.geo(groundMaterials[ix], true), bay: 4.2, tile: 8.4, th: 3.35 };
    }
    // Corner-store glazing wraps only where the panorama and block geometry suggest a public face.
    if (corner && sourceId(b) === 2189 && L > 5.8)
      return { g: bag.geo(groundMaterials[0], true), bay: 4.2, tile: 8.4, th: 3.35 };
    return { g: bag.geo(sideMat, true), bay: 4.2, tile: 8.4, th: 3.15 };
  };
  kit.facade(ring, true, base, groundTop, base, wall, H);
  if (roofDeck > groundTop + .15) {
    kit.facade(ring, true, groundTop, roofDeck, groundTop, (o) => ({
      g: bag.geo(o[2] > .42 ? upperMat : sideMat, true), bay: 4.2, tile: 8.4, th: floorH
    }), H);
  }
  addBand(gTrim, ring, groundTop - .08, .16, profile.trim === "dark" ? rgb("#444440") : rgb("#c9c2b3"), .06);
  for (let f = 1; f < visualFloors; f++) {
    const y = vBase + f * floorH;
    if (y < groundTop + .3 || y > roofDeck - .4) continue;
    const color = profile.trim === "green" ? rgb("#38473b") : profile.trim === "dark" ? rgb("#444440") : rgb("#bcb6a9");
    addBand(gTrim, ring, y, .07, color, .035);
  }
  const cornice = profile.trim === "green" ? rgb("#38473b") : rgb("#ded8ca");
  addBand(gTrim, ring, roofDeck - .05, .20, cornice, .08);
  addBand(gTrim, ring, parapetTop - .14, .14, cornice, .06);
  if (profile.trim === "pilaster" || profile.trim === "quoins") {
    addFrontPilasters(gTrim, ring, H, groundTop, roofDeck, profile.trim === "pilaster" ? rgb("#ddd8cc") : rgb("#e4ded2"), profile.trim === "pilaster" ? 8.4 : 14.5, profile.trim === "pilaster" ? .20 : .24);
  }
  const roofColor = profile.id === 7641 ? rgb("#5a5c59") : C.roof;
  kit.parapetRoof(roofs, gTrim, ring, roofDeck, parapetTop, roofColor, profile.trim === "green" ? rgb("#727369") : rgb("#b7b1a4"), .42);
  return { ring, box: b.box, top: parapetTop, base };
}

for (const [id, profile] of Object.entries(PROFILES)) {
  profile.id = Number(id);
  FRONTAGES[id] = (b, H, M, bag, roofs) => buildFrontage(b, H, M, bag, roofs, profile);
}

// Per cell, null is the common no-special-frontage path. Each material is merged once per cell.
export function beginFrontages(cell, H, mats) {
  if (!cell.buildings.some(b => FRONTAGES[sourceId(b)])) return null;
  const geos = new Map(), colliders = [];
  const bag = {
    colliders,
    geo(mat, cast = true) {
      const key = mat.uuid + (cast ? "c" : "");
      if (!geos.has(key)) geos.set(key, [new Geo(), mat, cast]);
      return geos.get(key)[0];
    }
  };
  return {
    colliders,
    building(b, roofs) { const fn = FRONTAGES[sourceId(b)]; return fn ? fn(b, H, mats.fr, bag, roofs) : null; },
    meshes() { return [...geos.values()].filter(([g]) => !g.empty); }
  };
}
