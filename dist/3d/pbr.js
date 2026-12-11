// Photo PBR materials for High and Ultra (manager-owned).
// CC0 maps from ambientCG live in assets/tex/pbr/ (see the README there). On High/Ultra the city's
// Lambert materials are swapped, in place on every built mesh, for MeshStandardMaterial twins with
// colour, normal, roughness and ambient-occlusion maps; Low/Medium keep the cheaper Lambert set.
// Each twin keeps the vertex palette (per-street asphalt, per-building paint) and is brightness-
// matched to the canvas texture it replaces, so the tone signed off in round 2 carries over.
import * as THREE from "three";
import { makeFacadeAtlasPBR } from "./buildings.js";
import { groundShader } from "./ground.js";

const NAMES = ["asphalt", "concrete", "granite", "grass", "pavers", "slate", "brick", "siding"];

export async function loadPBR(assetURL, anisotropy = 4) {
  const man = await fetch(assetURL("tex/pbr/pbr.json")).then(r => { if (!r.ok) throw Error("pbr.json " + r.status); return r.json(); });
  const loader = new THREE.TextureLoader();
  const load = (file, srgb) => loader.loadAsync(assetURL("tex/pbr/" + file)).then(t => {
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = anisotropy;
    return t;
  });
  const sets = {};
  await Promise.all(NAMES.map(async n => {
    const [c, nm, r] = await Promise.all([load(n + "_c.webp", true), load(n + "_n.webp", false), load(n + "_r.webp", false)]);
    sets[n] = { c, n: nm, r, ...man.maps[n] };
  }));
  return sets;
}

// Linear-light mean colour of a canvas texture (optionally one band of rows), for brightness matching.
function canvasMean(tex, y0 = 0, y1 = 1) {
  const img = tex?.image;
  if (!img || !img.width || !img.getContext) return [0.8, 0.8, 0.8];
  const W = 64, H = 64, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, img.height * y0, img.width, img.height * (y1 - y0), 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data, s = [0, 0, 0];
  const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) s[k] += lin(d[i + k]);
  return s.map(v => v / (W * H));
}

const rep = (t, x, y = x) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };

function twin(lam, extra) {
  const m = new THREE.MeshStandardMaterial({
    vertexColors: lam.vertexColors, side: lam.side, flatShading: lam.flatShading,
    polygonOffset: lam.polygonOffset, polygonOffsetFactor: lam.polygonOffsetFactor, polygonOffsetUnits: lam.polygonOffsetUnits,
    emissive: lam.emissive, emissiveMap: lam.emissiveMap, emissiveIntensity: lam.emissiveIntensity,
    roughness: 1, metalness: 0   // sky-environment strength: scene.environmentIntensity (post.js)
  });
  Object.assign(m.userData, lam.userData);
  delete m.userData.salemSurfaceProfile;
  Object.assign(m, extra);
  m.name = (lam.name || "salem") + " (pbr)";
  return m;
}

// Ground-type surface: the photo set replaces the canvas map; `uvScale` is the metres-per-UV-unit
// the geometry already writes, so repeat = uvScale / real tile size.
function surface(lam, set, uvScale, normal = 1, aoK = 1) {
  const old = canvasMean(lam.map), k = old.map((v, i) => v / set.mean[i]);
  const rx = uvScale / set.tile[0], ry = uvScale / set.tile[1];
  return twin(lam, {
    color: new THREE.Color(k[0], k[1], k[2]),
    map: rep(set.c, rx, ry), normalMap: rep(set.n, rx, ry), normalScale: new THREE.Vector2(normal, normal),
    roughnessMap: rep(set.r, rx, ry), aoMap: set.ao ? rep(set.r, rx, ry) : null, aoMapIntensity: aoK
  });
}

// Façade: the window atlas stays (now with a wall mask in alpha) and photographed brick or
// clapboard is applied in world space (along the wall, by height), so courses run level across
// floors, gables and parapets with no seams from the atlas's per-storey UVs.
function facade(lam, set, oldAtlas, mode, anisotropy) {
  const atlas = makeFacadeAtlasPBR(anisotropy, mode);
  const old = canvasMean(oldAtlas, 0, 0.07);              // the window-free band at the top of the upper row
  const lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  // Brick keeps its photographed red/buff hue at the old brightness; clapboard is neutral and
  // takes the paint colour from the vertex palette.
  // Brick: halfway between a brightness-only match (photo hue, buff headers and grey mortar) and a
  // full per-channel match (the round-2 brick red), so walls stay recognisably Salem red brick.
  const per = old.map((v, i) => v / set.mean[i]), L = lum(old) / lum(set.mean);
  const gain = mode === "brick" ? new THREE.Vector3(...per.map(v => L + (v - L) * 0.6))
    : new THREE.Vector3(...per);
  const m = twin(lam, {
    map: atlas, normalMap: set.n, roughnessMap: set.r, aoMap: set.ao ? set.r : null, aoMapIntensity: 1,
    normalScale: new THREE.Vector2(1.1, 1.1)
  });
  const uni = { detailMap: { value: set.c }, detailGain: { value: gain }, detailTile: { value: new THREE.Vector2(1 / set.tile[0], 1 / set.tile[1]) } };
  const swapUv = src => src.replace(/vNormalMapUv|vRoughnessMapUv|vAoMapUv/g, "sDUv");
  m.userData.salemPreKey = "facade:" + mode + ":";
  m.userData.salemPreCompile = sh => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = "varying vec3 vDW, vDN;\n" + sh.vertexShader.replace("#include <worldpos_vertex>", `#include <worldpos_vertex>
  { vec4 dw = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    dw = instanceMatrix * dw;
  #endif
    vDW = (modelMatrix * dw).xyz; vDN = normalize(mat3(modelMatrix) * objectNormal); }`);
    const C = THREE.ShaderChunk;
    let fs = sh.fragmentShader
      .replace("#include <uv_pars_fragment>", swapUv(C.uv_pars_fragment).replace(/varying vec2 sDUv;/g, "") +
        "\nuniform sampler2D detailMap; uniform vec3 detailGain; uniform vec2 detailTile;\nvarying vec3 vDW, vDN;\nvec2 sDUv; float sMask = 1.0;\n")
      .replace("#include <map_fragment>", C.map_fragment + `
#ifdef USE_MAP
  sMask = sampledDiffuseColor.a; diffuseColor.a = opacity;
#endif
  diffuseColor.rgb *= mix(vec3(1.0), texture2D(detailMap, sDUv).rgb * detailGain, sMask);`)
      .replace("#include <normal_fragment_begin>", swapUv(C.normal_fragment_begin))
      .replace("#include <normal_fragment_maps>", swapUv(C.normal_fragment_maps).replace("mapN.xy *= normalScale;", "mapN.xy *= normalScale * sMask;"))
      .replace("#include <roughnessmap_fragment>", swapUv(C.roughnessmap_fragment).replace("roughnessFactor *= texelRoughness.g;", "roughnessFactor *= mix(0.2, texelRoughness.g, sMask);"))
      .replace("#include <aomap_fragment>", swapUv(C.aomap_fragment).replace("* aoMapIntensity + 1.0", "* aoMapIntensity * sMask + 1.0"));
    fs = fs.replace(/void\s+main\s*\(\s*\)\s*\{/, `void main() {
  { vec3 sN = normalize(vDN); vec2 sH = vec2(-sN.z, sN.x); float l = length(sH);
    sDUv = (l < 0.3 ? vDW.xz : vec2(dot(vDW.xz, sH / l), vDW.y)) * detailTile; }`);
    sh.fragmentShader = fs;
  };
  return m;
}

// Build the twins, register them with the sky exactly like their Lambert originals, and return a
// switch that swaps every built mesh (and the shared `mats` slots used by future cells).
export function createPBR({ mats, sky, scene, sets, anisotropy = 4, ground = null }) {
  const pairs = [];
  const add = (holder, key, std) => { if (holder?.[key] && std) pairs.push({ holder, key, lam: holder[key], std }); };
  const S = sets;
  // Aerial ground maps (ground.js): staged before sky registration so the sky's weather edits chain on.
  const aerial = (m, kind) => {
    if (!ground) return m;
    const g = groundShader(kind, { pc: S.concrete.c, pn: S.concrete.n, bc: S.pavers.c, bn: S.pavers.n, pt: S.concrete.tile[0], bt: S.pavers.tile[0] }, ground.uniforms);
    m.userData.salemPreCompile = g.pre; m.userData.salemPreKey = g.key;
    return m;
  };
  add(mats, "ground", aerial(surface(mats.ground, S.asphalt, 5, 0.8), "road"));
  add(mats, "roadEdge", aerial(surface(mats.roadEdge, S.asphalt, 5, 0.8), "road"));
  add(mats, "sidewalks", aerial(surface(mats.sidewalks, S.concrete, 4, 1), "sidewalk"));
  add(mats, "curb", surface(mats.curb, S.granite, 4, 1));
  add(mats, "terrain", aerial(surface(mats.terrain, { ...S.grass, tile: [2.2, 2.2] }, 8, 1), "terrain"));
  add(mats, "roofs", surface(mats.roofs, S.slate, 6, 1));
  add(mats, "walls", facade(mats.walls, S.siding, mats.tex.facade, "siding", anisotropy));
  add(mats, "wallsBrick", facade(mats.wallsBrick, S.brick, mats.tex.brick, "brick", anisotropy));
  if (mats.sq?.pavers) add(mats.sq, "pavers", surface(mats.sq.pavers, S.pavers, 2, 1));
  for (const p of pairs) {
    const s = sky.surfaces.find(e => e.mat === p.lam);
    if (s) sky.register(p.std, s.snowK, s.wetK, s.profile);
    else if (sky.patched.includes(p.lam)) sky.register(p.std);
  }
  for (const [n, set] of Object.entries(sets)) for (const k of ["c", "n", "r"]) mats.tex["pbr_" + n + "_" + k] = set[k];
  let on = false;
  return {
    get enabled() { return on; },
    setEnabled(next) {
      next = !!next; if (next === on) return; on = next;
      const swap = new Map();
      for (const p of pairs) { const from = on ? p.lam : p.std, to = on ? p.std : p.lam; p.holder[p.key] = to; swap.set(from, to); }
      scene.traverse(o => { if (o.material && swap.has(o.material)) o.material = swap.get(o.material); });
    },
    info() { return { enabled: on, materials: pairs.map(p => p.key) }; }
  };
}
