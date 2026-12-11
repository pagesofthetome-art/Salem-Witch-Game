// Aerial ground maps for High and Ultra (manager-owned).
// assets/ground/<cx>_<cy>.webp holds, per 256 m cell, the MassGIS 2025 aerial colour of the paving
// (parked cars, paint, people and cast shadows removed) and, in alpha, the paved share from the
// infrared vegetation index. pbr.js twins sample it in world space:
//   terrain   - paved ground (plazas, frontage, lots, driveways) shows paving in its aerial colour,
//               with brick or concrete detail picked by its hue, instead of lawn;
//   sidewalks - red-brick sidewalks become brick where the aerial says brick; concrete stays concrete;
//   roads     - asphalt takes the aerial's patching and wear as a gentle brightness variation.
// Cells outside the coverage, and Low/Medium, render exactly as before.
import * as THREE from "three";

const CELL = 256, SIDE = 7, SLOTS = SIDE * SIDE, PX = 512;

// The maps stream into one 7 x 7 texture array: cell (cx, cy) always lives in layer
// mod(cx, 7) + 7 * mod(cy, 7), which the shader recomputes from world position, so High's 7 x 7
// window of cells never collides and no per-mesh uniforms are needed. uSlot[layer] names the cell a
// layer currently holds; anything else renders without aerial paving.
export function createGroundMaps(renderer, assetURL) {
  let index = null;
  const loader = new THREE.TextureLoader();
  const ready = fetch(assetURL("ground/index.json")).then(r => r.ok ? r.json() : null).then(j => (index = j)).catch(() => null);
  const arr = new THREE.DataArrayTexture(null, PX, PX, SLOTS);
  arr.colorSpace = THREE.SRGBColorSpace; arr.generateMipmaps = false;
  arr.minFilter = arr.magFilter = THREE.LinearFilter; arr.wrapS = arr.wrapT = THREE.ClampToEdgeWrapping;
  arr.needsUpdate = true;
  const want = new Array(SLOTS).fill(null), have = new Array(SLOTS).fill(null);
  const uniforms = {
    uGroundArr: { value: arr }, uGroundOn: { value: 0 },
    uSlot: { value: Array.from({ length: SLOTS }, () => new THREE.Vector2(1e5, 1e5)) }
  };
  const slotOf = (cx, cy) => (((cx % SIDE) + SIDE) % SIDE) + SIDE * (((cy % SIDE) + SIDE) % SIDE);
  return {
    ready, uniforms,
    // Ask for a cell's map (idempotent). Call when a cell is built while High/Ultra is on.
    bind(cx, cy) {
      const key = cx + "_" + cy, slot = slotOf(cx, cy);
      if (!index?.cells?.[key] || want[slot] === key) return;
      want[slot] = key; uniforms.uSlot.value[slot].set(1e5, 1e5);
      loader.loadAsync(assetURL("ground/" + key + ".webp")).then(t => {
        if (want[slot] !== key) return;
        if (!have.some(Boolean)) renderer.initTexture(arr);
        renderer.copyTextureToTexture(t, arr, null, new THREE.Vector3(0, 0, slot));   // exact RGBA, no premultiply
        have[slot] = key; uniforms.uSlot.value[slot].set(cx, cy); uniforms.uGroundOn.value = 1;
      }).catch(e => console.warn("ground map", key, e));
    },
    info() { return { cells: index ? Object.keys(index.cells).length : 0, loaded: have.filter(Boolean).length }; }
  };
}

// Shader edits for a ground-aware PBR twin. kind: "terrain" | "sidewalk" | "road".
// `detail` = { pc, pn, bc, bn, pt, bt }: concrete colour/normal + brick colour/normal maps and their
// real tile sizes in metres (CC0 sets from pbr.js). Returns { uniforms, pre, key }.
export function groundShader(kind, detail, shared) {
  const U = {
    ...shared,
    uPaveC: { value: detail.pc }, uPaveN: { value: detail.pn }, uBrickC: { value: detail.bc }, uBrickN: { value: detail.bn },
    uPaveT: { value: 1 / detail.pt }, uBrickT: { value: 1 / detail.bt }
  };
  const decl = `
uniform highp sampler2DArray uGroundArr; uniform vec2 uSlot[${SLOTS}];
uniform sampler2D uPaveC, uPaveN, uBrickC, uBrickN; uniform float uGroundOn, uPaveT, uBrickT;
varying vec3 vGW;
float gPaved = 0.0, gBrick = 0.0, gA = 0.0, gIn = 0.0, gBr = 0.0;
vec3 gAerial = vec3(0.5);
`;
  // Aerial colour -> albedo: the imagery is exposed bright with a soft tone curve, so expand it
  // (asphalt ~0.2, concrete ~0.3, brick ~(0.33, 0.20, 0.18) linear). The red excess picks brick.
  const sample = `
  {
    vec2 gc = floor((vGW.xz + ${(CELL / 2).toFixed(1)}) / ${CELL.toFixed(1)});
    int gs = int(mod(gc.x, ${SIDE}.0)) + ${SIDE} * int(mod(gc.y, ${SIDE}.0));
    float inside = uGroundOn * float(all(equal(uSlot[gs], gc)));
    vec3 guv = vec3((vGW.xz - gc * ${CELL.toFixed(1)} + ${(CELL / 2).toFixed(1)}) / ${CELL.toFixed(1)}, float(gs));
    vec4 g = texture(uGroundArr, guv);
    gIn = inside; gA = 0.2 + 0.6 * clamp((g.a * 255.0 - 4.0) / 251.0, 0.0, 1.0);   // alpha_range in index.json
    gPaved = inside * smoothstep(0.42, 0.62, gA);
    vec3 gsr = pow(g.rgb, vec3(1.0 / 2.2));
    gBr = smoothstep(0.035, 0.08, gsr.r - max(gsr.g, gsr.b));
    gBrick = gPaved * gBr;
    gAerial = min(1.2 * pow(g.rgb, vec3(1.6)), vec3(0.62));   // cap: fresh concrete, no glare
    // Absolute tone against the city's median road colour in these maps (linear luminance 0.383):
    // fresh black asphalt, grey worn streets and patches, as photographed in 2025.
    float lumc = dot(g.rgb, vec3(0.2126, 0.7152, 0.0722));
    gAerialRel = mix(1.0, clamp(pow(lumc / 0.383, 1.3), 0.65, 1.4), inside);
    gAerial *= inside;
  }`;
  const pre = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = "varying vec3 vGW;\n" + sh.vertexShader.replace("#include <worldpos_vertex>", `#include <worldpos_vertex>
  vGW = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    let fs = sh.fragmentShader.replace("void main() {", decl + "float gAerialRel = 1.0;\nvoid main() {" );
    // 1. Sample once, before the map: fills gPaved / gBrick / gAerial / gAerialRel.
    fs = fs.replace("#include <map_fragment>", sample + "\n#include <map_fragment>\n" + ALBEDO[kind]);
    // 2. Normal: blend in brick or concrete relief where the aerial calls for it (same tangent frame:
    //    these surfaces' UVs run along world x/z, like the detail coordinates used here).
    fs = fs.replace("mapN.xy *= normalScale;", `mapN.xy *= normalScale;
  ${NORMAL[kind]}`);
    fs = fs.replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n" + ROUGH[kind]);
    if (kind === "terrain") fs = fs.replace("#include <aomap_fragment>", THREE.ShaderChunk.aomap_fragment.replace("* aoMapIntensity + 1.0", "* aoMapIntensity * (1.0 - gPaved) + 1.0"));
    sh.fragmentShader = fs;
  };
  return { uniforms: U, pre, key: "ground:" + kind + ":" };
}

// Albedo after the twin's own map (diffuseColor = colour gain x map). Vertex colour multiplies
// afterwards (color_fragment, then the sky's wet/snow edit), so paved albedo is divided by vColor.
const PAVED_ALBEDO = `
  vec2 gwp = vGW.xz;
  vec3 pc = texture2D(uPaveC, gwp * uPaveT).rgb / 0.5;           // neutral concrete detail, mean 1
  vec3 bc = texture2D(uBrickC, gwp * uBrickT).rgb;
  float bl = dot(bc, vec3(0.2126, 0.7152, 0.0722));
  vec3 brickDetail = mix(vec3(1.0), bc / max(bl, 0.02), 0.35) * (bl / 0.16);   // pavers: mostly relief, a little hue
  vec3 gAlb = gAerial * mix(mix(vec3(1.0), pc, 0.6), brickDetail, gBrick);
  #ifdef USE_COLOR
    vec3 gVc = max(vColor.rgb, vec3(0.04));
  #else
    vec3 gVc = vec3(1.0);
  #endif
`;
const ALBEDO = {
  terrain: `
  // Lawn/paving edge broken up by the grass map itself (tufts over the kerb line), not a smooth fade.
  #ifdef USE_MAP
  {
    float gl = dot(sampledDiffuseColor.rgb, vec3(0.333)), glm = dot(textureLod(map, vMapUv, 9.0).rgb, vec3(0.333));
    gPaved = gIn * smoothstep(0.4, 0.6, gA + (gl / max(glm, 0.01) - 1.0) * 0.3);
    gBrick = gPaved * gBr;
  }
  #endif
` + PAVED_ALBEDO + `
  diffuseColor.rgb = mix(diffuseColor.rgb, gAlb / gVc, gPaved);`,
  sidewalk: PAVED_ALBEDO + `
  // Sidewalks follow the photo: brick pavers where it is brick, and its concrete or asphalt tone
  // elsewhere (60 %, so a sidewalk that lands on lawn or road pixels keeps its game look).
  diffuseColor.rgb = mix(diffuseColor.rgb, gAlb / gVc, max(gBrick, 0.6 * gPaved));`,
  road: `
  diffuseColor.rgb *= gAerialRel;`
};
const NORMAL = {
  terrain: `{ vec3 pn = texture2D(uPaveN, vGW.xz * uPaveT).xyz * 2.0 - 1.0; vec3 bn = texture2D(uBrickN, vGW.xz * uBrickT).xyz * 2.0 - 1.0;
    mapN = normalize(mix(mapN, mix(pn, bn, gBrick), gPaved)); }`,
  sidewalk: `{ vec3 bn = texture2D(uBrickN, vGW.xz * uBrickT).xyz * 2.0 - 1.0;
    mapN = normalize(mix(mapN, bn, gBrick)); }`,
  road: ``
};
const ROUGH = {
  terrain: `roughnessFactor = mix(roughnessFactor, mix(0.86, 0.8, gBrick), gPaved);`,
  sidewalk: `roughnessFactor = mix(roughnessFactor, 0.8, gBrick);`,
  road: ``
};
