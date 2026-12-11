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

function drawService(g, w, h, seed) {
  g.fillStyle = "#a7a49c"; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 12) {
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
  const tex = {
    // Only the service elevation needs a private map. Windowed brick façades use the shared
    // wallsBrick atlas so the sky system controls their night glow without extra draw calls.
    service: canvasTex(512, 256, (g, w, h) => drawService(g, w, h, 251))
  };
  tex.service.anisotropy = anisotropy;
  const mat = map => new THREE.MeshLambertMaterial({ vertexColors: true, ...(map ? { map } : {}) });
  const materials = {
    tex,
    patches: [],
    brick: mat(), quoins: mat(), store: mat(),
    service: mat(tex.service),
    trim: mat()
  };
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

function addCornerQuoins(g, ring, H, y0, y1, color, seed = 1) {
  const blockH = .42, lift = .055;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    if (L < .8) continue;
    const tx = dx / L, tz = dz / L, nx = dz / L, nz = -dx / L;
    for (const end of [0, 1]) {
      for (let y = y0, level = 0; y < y1 - .1; y += blockH, level++) {
        const gap = .035, h0 = y + gap, h1 = Math.min(y + blockH - gap, y1);
        const length = .30 + ((level + seed + i + end) % 2) * .08;
        const t0 = end === 0 ? .03 : Math.max(.03, L - length);
        const t1 = end === 0 ? Math.min(L - .03, length) : L - .03;
        if (t1 <= t0) continue;
        const ax = a[0] + tx * t0 + nx * lift, az = a[1] + tz * t0 + nz * lift;
        const bx = a[0] + tx * t1 + nx * lift, bz = a[1] + tz * t1 + nz * lift;
        const bottomA = Math.max(h0, H(ax, az) + .12), bottomB = Math.max(h0, H(bx, bz) + .12);
        if (h1 <= Math.max(bottomA, bottomB) + .04) continue;
        const tint = color.map(v => v * (level % 2 ? .94 : 1.02));
        kit.quad(g, [ax,bottomA,az,0,0], [bx,bottomB,bz,1,0], [bx,h1,bz,1,1], [ax,h1,az,0,1], tint, [nx,0,nz]);
      }
    }
  }
}

const PROFILES = {
  // 244–256 Essex: GIS footprint is one attached, irregular block. Repeated bays imply individual
  // storefront modules; street-facing detail is supported by several photos, rear is an estimate.
  4779: { floors: 3, ground: ["store", "store", "store"], upper: "brick", side: "brick", trim: "pilaster", roof: "flat" },
  // 260/262 Essex: the 261 view gives the clearest two-storey brick and pale quoins reference.
  4576: { floors: 2, ground: ["store"], upper: "quoins", side: "brick", trim: "quoins", roof: "flat" },
  // 270 Essex panorama: red brick storefront next to the service gap.
  2189: { floors: 3, ground: ["store", "store"], upper: "brick", side: "brick", trim: "dark", roof: "flat" },
  // 6 High Street: documented as a service/parking elevation, not a main frontage survey.
  7641: { floors: 2, ground: ["service"], upper: "service", side: "service", trim: "service", roof: "flat" }
};

function buildFrontage(b, H, M, bag, roofs, profile) {
  const sharedGlow = !!M.sharedNightWindows;
  const wallBay = sharedGlow ? 3.2 : 4.2, wallTile = sharedGlow ? 12.8 : 8.4;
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
  const brickTint = rgb("#ffffff", 0.97 + random(hash(b.id))() * 0.06); // a few-percent procedural variation per footprint
  const gTrim = bag.geo(M.trim, true);
  const tintFor = kind => ["brick", "quoins", "store"].includes(kind) ? brickTint : undefined;
  const wall = (o, L) => {
    const south = o[2] > .42;
    const corner = Math.abs(o[0]) > .68;
    if (profile.id === 7641) return { g: bag.geo(M.service, true), bay: 8.4, tile: 8.4, th: 3.2 };
    if (south) {
      const ix = Math.abs(Math.floor((L + sourceId(b) * .173) / 4.2)) % groundMaterials.length;
      const material = profile.ground[ix];
      return { g: bag.geo(groundMaterials[ix], true), bay: wallBay, tile: wallTile, th: sharedGlow ? 6.7 : 3.35, c: tintFor(material) };
    }
    // Corner-store glazing wraps only where the panorama and block geometry suggest a public face.
    if (corner && sourceId(b) === 2189 && L > 5.8) {
      const material = profile.ground[0];
      return { g: bag.geo(groundMaterials[0], true), bay: wallBay, tile: wallTile, th: sharedGlow ? 6.7 : 3.35, c: tintFor(material) };
    }
    return { g: bag.geo(sideMat, true), bay: wallBay, tile: wallTile, th: sharedGlow ? 6.3 : 3.15, c: tintFor(profile.side) };
  };
  kit.facade(ring, true, base, groundTop, base, wall, H);
  // The shared atlas is vertically flipped by CanvasTexture: V=.5..1 selects its top row,
  // which contains upper-story windows. Map each 3.15 m frontage floor to that same upper row.
  for (let f = 1; f < visualFloors; f++) {
    const floorBase = groundTop + (f - 1) * floorH, floorTop = Math.min(floorBase + floorH, roofDeck);
    if (floorTop <= floorBase + .15) continue;
    const textureBase = sharedGlow ? floorBase - floorH : floorBase;
    kit.facade(ring, true, floorBase, floorTop, textureBase, (o) => ({
      g: bag.geo(o[2] > .42 ? upperMat : sideMat, true), bay: wallBay, tile: wallTile, th: sharedGlow ? floorH * 2 : floorH,
      c: tintFor(o[2] > .42 ? profile.upper : profile.side)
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
  if (profile.trim === "pilaster") {
    addFrontPilasters(gTrim, ring, H, groundTop, roofDeck, rgb("#ddd8cc"), 8.4, .20);
  } else if (profile.trim === "quoins") {
    addCornerQuoins(gTrim, ring, H, base, roofDeck, rgb("#e4ded2"), hash(b.id));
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
  // Reuse the city's sky-driven emissive wall materials for all windowed frontage surfaces.
  // Their atlas is original and shared with generic buildings; service walls keep their own blank texture.
  const frontageMaterials = {
    ...mats.fr,
    brick: mats.wallsBrick,
    quoins: mats.wallsBrick,
    store: mats.wallsBrick,
    sharedNightWindows: true
  };
  return {
    colliders,
    building(b, roofs) { const fn = FRONTAGES[sourceId(b)]; return fn ? fn(b, H, frontageMaterials, bag, roofs) : null; },
    meshes() { return [...geos.values()].filter(([g]) => !g.empty); }
  };
}
