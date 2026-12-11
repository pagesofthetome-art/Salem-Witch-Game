// Salem sky: a persistent day/night clock, real sun and moon positions for 42.5° N,
// and dynamic weather driven by Salem's monthly climate.
//
// - The clock starts at the real local time in Salem the first time the page opens, then runs
//   at SPEED× (one game day per real hour). It is saved in localStorage and keeps running while
//   the page is closed.
// - Weather is a deterministic function of game time: fronts arrive in 6-game-hour slots, chosen
//   with month-weighted odds and blended over 1.5 game hours. Reloading shows the same weather.
// - Snow cover and wet streets accumulate and melt/dry from the recent weather and temperature.
// - Lighting: sun/moon directional light with a shadow map that follows the player (Medium/High),
//   Neutral tone mapping, sun-scattered fog, low-lying mist, wet-street sheen, street lamps at night.
// Low stays at the D3D8-class floor: flat sky colour, no shadows; particles are one draw each.
import * as THREE from "three";

const LAT = 42.52 * Math.PI / 180, LON = -70.9;
export const SPEED = 24;                       // game hours per real hour
const SLOT = 6, BLEND = 1.5;                   // weather front length and changeover (game hours)
const KEY = "salem3d.sky";

// Salem/Beverly monthly normals: average high °C, low °C, then the odds of a front being
// clear, cloudy, fog, rain (snow when cold), storm (thunder when warm, nor'easter when cold).
const CLIMATE = [
  [2, -7, .32, .30, .05, .30, .03], [3, -6, .32, .30, .05, .30, .03], [7, -2, .30, .30, .08, .29, .03],
  [13, 4, .30, .28, .14, .25, .03], [19, 9, .34, .26, .16, .20, .04], [24, 14, .38, .24, .14, .14, .10],
  [27, 18, .44, .22, .10, .12, .12], [26, 17, .44, .22, .10, .13, .11], [22, 13, .44, .24, .10, .16, .06],
  [16, 7, .40, .26, .10, .20, .04], [10, 2, .30, .34, .06, .26, .04], [5, -3, .30, .32, .05, .29, .04]
];
const TYPES = ["clear", "cloudy", "fog", "rain", "storm"];
const LOOK = {
  clear: { cloud: .08, precip: 0, fog: 0, wind: .2, storm: 0 },
  cloudy: { cloud: .78, precip: 0, fog: .06, wind: .35, storm: 0 },
  fog: { cloud: .55, precip: 0, fog: 1, wind: .05, storm: 0 },
  rain: { cloud: .92, precip: .55, fog: .22, wind: .4, storm: 0 },
  storm: { cloud: 1, precip: 1, fog: .3, wind: .9, storm: 1 }
};
export const MODES = ["auto", "clear", "cloudy", "fog", "rain", "snow", "storm"];
const MODE_LABEL = { auto: "Auto", clear: "Clear", cloudy: "Cloudy", fog: "Fog", rain: "Rain", snow: "Snow", storm: "Storm" };
const PRECIP = { low: [1200, 900], medium: [3000, 2200], high: [6000, 4000], ultra: [9000, 6000], epic: [16000, 11000] };

function h32(a, b = 0) {
  let x = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b + 0x632be5ab) | 0, 0xc2b2ae35);
  x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d); x ^= x >>> 12; x = Math.imul(x, 0x297a2d39); x ^= x >>> 15;
  return (x >>> 0) / 4294967296;
}
const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
const clamp01 = v => clamp(v, 0, 1);
const finite = (v, fallback) => Number.isFinite(Number(v)) ? Number(v) : fallback;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const kelvinToHex = kelvin => {
  const t = clamp(kelvin, 1000, 12000) / 100;
  const r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const b = t <= 19 ? 0 : t <= 66 ? 138.5177312231 * Math.log(t - 10) - 305.0447927307 : 255;
  const c = [r, g, b].map(v => clamp(Math.round(v), 0, 255));
  return (c[0] << 16) | (c[1] << 8) | c[2];
};

// Real local time in Salem, as hours since Jan 1 of the current year (local midnight).
function salemNow() {
  const parts = {};
  try {
    for (const p of new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(new Date())) parts[p.type] = +p.value;
  } catch (e) { const d = new Date(); Object.assign(parts, { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() }); }
  return { year: parts.year, hours: (Date.UTC(parts.year, parts.month - 1, parts.day) - Date.UTC(parts.year, 0, 1)) / 3600e3 + parts.hour + parts.minute / 60 };
}

function calendar(t, year) {
  const d = new Date(Date.UTC(year, 0, 1) + t * 3600e3), y0 = Date.UTC(d.getUTCFullYear(), 0, 1);
  const doy = Math.floor((d - y0) / 864e5);
  return { d, doy, clock: d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600, month: d.getUTCMonth(), mday: d.getUTCDate(), dst: doy >= 69 && doy < 307 ? 1 : 0 };
}

// Direction toward a body for the given day-of-year and local clock; returns sin(elevation).
// Game axes: x = east, y = up, z = south.
function skyDir(doy, clock, dst, out) {
  const decl = 23.44 * Math.PI / 180 * Math.sin(2 * Math.PI * (284 + doy) / 365);
  const H = ((clock - dst + (LON + 75) / 15) - 12) * 15 * Math.PI / 180;
  const sinEl = Math.sin(LAT) * Math.sin(decl) + Math.cos(LAT) * Math.cos(decl) * Math.cos(H), cosEl = Math.sqrt(1 - sinEl * sinEl);
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(LAT) - Math.tan(decl) * Math.cos(LAT)) + Math.PI;
  out.set(cosEl * Math.sin(az), sinEl, -cosEl * Math.cos(az));
  return sinEl;
}

function normals(c) {                            // monthly normals interpolated between mid-months
  const m = c.month + (c.mday - 1) / 30.4 - 0.5, i = Math.floor(m), f = m - i;
  const a = CLIMATE[(i + 12) % 12], b = CLIMATE[(i + 13) % 12];
  return a.map((v, k) => lerp(v, b[k], f));
}

const C = hex => new THREE.Color(hex);
const COL = {
  zDay: C(0x3f7cc0), zNight: C(0x050912), hDay: C(0xc9d8e2), hNight: C(0x141c2a), twi: C(0xf08a4e), twiPink: C(0xd9788a),
  // Keep the daylight fill close to neutral: the warm sun supplies the Salem tone, while the
  // sky and fog add only a faint cool cast. Strong blue fill made asphalt and concrete read navy.
  grey: C(0x9fa2a3), fogGrey: C(0xb2b5b6), sunLow: C(0xf2a05c), sunHigh: C(0xfff0d8), moon: C(0x9fb2e0),
  hemiDay: C(0xd3d9df), hemiNight: C(0x4a5c84), gDay: C(0x6b6450), gNight: C(0x1d1b15),
  seaDay: C(0x45677f), seaNight: C(0x101a24), cloudDark: C(0x262a32), cloudLit: C(0xf2f4f6), rain: C(0xc4ccd6), snow: C(0xf4f7fb)
};
const SHADOW = { medium: [1024, 55], high: [2048, 95], ultra: [4096, 120], epic: [8192, 170] };
const SPLASH = { low: 250, medium: 600, high: 1000, ultra: 1500, epic: 2600 };

// Material response is explicit so road paint, stone, foliage and future agent-authored
// surfaces never inherit asphalt's sheen by accident. Values are linear F0 reflectance.
export const SURFACE_PROFILES = Object.freeze({
  asphalt: Object.freeze({ dryReflectivity: 0.006, wetReflectivity: 0.105, dryRoughness: 0.96, wetRoughness: 0.58, wetDarkening: 0.20, sunSpecular: 0.24 }),
  roadEdge: Object.freeze({ dryReflectivity: 0.002, wetReflectivity: 0.012, dryRoughness: 0.99, wetRoughness: 0.93, wetDarkening: 0.08, sunSpecular: 0.025 }),
  curb: Object.freeze({ dryReflectivity: 0.003, wetReflectivity: 0.018, dryRoughness: 0.96, wetRoughness: 0.88, wetDarkening: 0.10, sunSpecular: 0.04 }),
  sidewalk: Object.freeze({ dryReflectivity: 0.003, wetReflectivity: 0.034, dryRoughness: 0.98, wetRoughness: 0.82, wetDarkening: 0.12, sunSpecular: 0.08 }),
  paver: Object.freeze({ dryReflectivity: 0.004, wetReflectivity: 0.038, dryRoughness: 0.95, wetRoughness: 0.78, wetDarkening: 0.12, sunSpecular: 0.10 }),
  paint: Object.freeze({ dryReflectivity: 0.012, wetReflectivity: 0.022, dryRoughness: 0.66, wetRoughness: 0.50, wetDarkening: 0.035, sunSpecular: 0.06 }),
  vehicle: Object.freeze({ dryReflectivity: 0.035, wetReflectivity: 0.10, dryRoughness: 0.48, wetRoughness: 0.32, wetDarkening: 0.04, sunSpecular: 0.18 }),
  terrain: Object.freeze({ dryReflectivity: 0.001, wetReflectivity: 0.014, dryRoughness: 0.99, wetRoughness: 0.91, wetDarkening: 0.08, sunSpecular: 0.025 }),
  roof: Object.freeze({ dryReflectivity: 0.003, wetReflectivity: 0.046, dryRoughness: 0.95, wetRoughness: 0.71, wetDarkening: 0.12, sunSpecular: 0.14 }),
  foliage: Object.freeze({ dryReflectivity: 0.001, wetReflectivity: 0.008, dryRoughness: 0.96, wetRoughness: 0.84, wetDarkening: 0.05, sunSpecular: 0.015, subsurface: 0.08 }),
  generic: Object.freeze({ dryReflectivity: 0.01, wetReflectivity: 0.03, dryRoughness: 0.84, wetRoughness: 0.72, wetDarkening: 0.06, sunSpecular: 0.08, subsurface: 0 })
});

export function getWetSurfaceState(profileName, wetness = 0, snow = 0) {
  const p = SURFACE_PROFILES[profileName] || SURFACE_PROFILES.generic;
  const wet = clamp01(wetness) * (1 - clamp01(snow));
  return {
    profile: SURFACE_PROFILES[profileName] ? profileName : "generic",
    wetness: wet,
    reflectivity: lerp(p.dryReflectivity, p.wetReflectivity, wet),
    roughness: lerp(p.dryRoughness, p.wetRoughness, wet),
    darkening: wet * p.wetDarkening,
    sunSpecular: p.sunSpecular, subsurface: p.subsurface || 0
  };
}

// Scalar presets alter the existing sky-owned light rig without adding a second sun,
// clock, exposure controller or color grade. They intentionally do not tint daytime hues.
export const LIGHT_RIG_PRESETS = Object.freeze({
  natural: Object.freeze({ sun: 1, moon: 1, ambient: 1, scatter: 1, practical: 1, exposure: 1 }),
  coastalFog: Object.freeze({ sun: 0.92, moon: 0.96, ambient: 0.98, scatter: 1.16, practical: 1.10, exposure: 1 }),
  wetNight: Object.freeze({ sun: 1, moon: 1.04, ambient: 0.96, scatter: 1.04, practical: 1.14, exposure: 1.01 }),
  storm: Object.freeze({ sun: 0.78, moon: 0.82, ambient: 0.94, scatter: 0.92, practical: 1.16, exposure: 1 }),
  snowfall: Object.freeze({ sun: 0.94, moon: 1, ambient: 1.04, scatter: 1.08, practical: 1.04, exposure: 1 })
});

// Agent-authored local-light roles. Real lights are quality-budgeted; Low remains free of
// additional scene lights, while emissive geometry and the original sky rig still work.
export const LIGHTING_ROLES = Object.freeze({
  candle: Object.freeze({ kind: "point", kelvin: 1900, color: 0xffb66f, intensity: 0.72, range: 4.8, flicker: 0.24, priority: 3 }),
  candelabra: Object.freeze({ kind: "point", kelvin: 2050, color: 0xffbd79, intensity: 1.05, range: 7.2, flicker: 0.18, priority: 4 }),
  lantern: Object.freeze({ kind: "point", kelvin: 2250, color: 0xffc77f, intensity: 1.0, range: 8.5, flicker: 0.09, priority: 4 }),
  street_lamp: Object.freeze({ kind: "point", kelvin: 2350, color: 0xffd4a0, intensity: 1.5, range: 12, flicker: 0.035, priority: 5 }),
  porch_light: Object.freeze({ kind: "point", kelvin: 2550, color: 0xffd7aa, intensity: 0.8, range: 7, flicker: 0.025, priority: 3 }),
  window: Object.freeze({ kind: "point", kelvin: 2450, color: 0xffd1a0, intensity: 0.42, range: 3.2, flicker: 0.018, priority: 1 }),
  torch: Object.freeze({ kind: "point", kelvin: 1850, color: 0xffa956, intensity: 1.8, range: 11.5, flicker: 0.31, priority: 5 }),
  hearth: Object.freeze({ kind: "spot", kelvin: 2050, color: 0xffbd75, intensity: 2.3, range: 14, angle: 1.0, penumbra: 0.65, flicker: 0.14, priority: 5 }),
  moonwell: Object.freeze({ kind: "point", kelvin: 8500, color: 0x93addd, intensity: 0.5, range: 9, flicker: 0.04, priority: 4 }),
  occult_glow: Object.freeze({ kind: "point", kelvin: 7200, color: 0x93b6ff, intensity: 0.8, range: 10, flicker: 0.12, priority: 4 }),
  custom: Object.freeze({ kind: "point", color: 0xffc58a, intensity: 0.7, range: 6, flicker: 0.04, priority: 1 })
});
const LIGHT_ROLE_ALIASES = Object.freeze({ streetLamp: "street_lamp", porchLight: "porch_light", occultGlow: "occult_glow" });
export const LOCAL_LIGHT_BUDGET = Object.freeze({ low: 0, medium: 12, high: 32, ultra: 32, epic: 64 });

// Tileable 256² noise: R = billowy fbm (cloud mass), G = inverted Worley (puffs), B = stretched fbm (cirrus).
function makeNoise() {
  const N = 256, data = new Uint8Array(N * N * 4);
  const lattice = (cx, cy, seed) => { const a = new Float32Array(cx * cy); for (let i = 0; i < a.length; i++) a[i] = h32(i, seed); return a; };
  const octs = (cx, cy, n, seed) => Array.from({ length: n }, (_, o) => [cx << o, cy << o, lattice(cx << o, cy << o, seed + o)]);
  const vn = (x, y, [cx, cy, L]) => {
    const fx = x / N * cx, fy = y / N * cy, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
    const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), g = (i, j) => L[(j % cy) * cx + (i % cx)];
    return lerp(lerp(g(ix, iy), g(ix + 1, iy), sx), lerp(g(ix, iy + 1), g(ix + 1, iy + 1), sx), sy);
  };
  const fbm = (x, y, O) => { let v = 0, a = 0.5, t = 0; for (const o of O) { v += vn(x, y, o) * a; t += a; a *= 0.5; } return v / t; };
  const R = octs(4, 4, 6, 10), B = octs(2, 16, 4, 30), W = 8, pts = [];
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) pts.push([(i + h32(i + j * W, 50)) * N / W, (j + h32(i + j * W, 51)) * N / W]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let d = 1e9;
    const ci = Math.floor(x / (N / W)), cj = Math.floor(y / (N / W));
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const ii = (ci + di + W) % W, jj = (cj + dj + W) % W, p = pts[ii + jj * W];
      const px = p[0] + (ci + di < 0 ? -N : ci + di >= W ? N : 0);
      const py = p[1] + (cj + dj < 0 ? -N : cj + dj >= W ? N : 0);
      d = Math.min(d, Math.hypot(px - x, py - y));
    }
    const k = (y * N + x) * 4, r = fbm(x, y, R);
    data[k] = Math.round(clamp01((r - 0.2) / 0.6) * 255);
    data[k + 1] = Math.round(clamp01(1 - d / (N / W) * 0.9) * 255);
    data[k + 2] = Math.round(clamp01((fbm(x, y, B) - 0.2) / 0.6) * 255);
    data[k + 3] = 255;
  }
  const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

const DOME_VS = `varying vec3 vDir;
void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.9999; }`;
const DOME_FS = `uniform sampler2D uNoise;
uniform vec3 uZenith, uHorizon, uSunDir, uSunCol, uMoonDir, uCloudLit, uCloudDark, uScatterCol, uFlashDir;
uniform float uSunDisc, uSunUp, uMoon, uStars, uCloud, uCirrus, uDense, uScatter, uHaze, uFlash, uTime;
uniform vec2 uCloudOff;
varying vec3 vDir;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec3 d = normalize(vDir); float h = clamp(d.y, 0.0, 1.0);
  vec3 col = mix(uHorizon, uZenith, pow(h, 0.5));
  float s = max(dot(d, uSunDir), 0.0), md = dot(d, uMoonDir);
  if (uStars > 0.01) { vec3 g = floor(d * 300.0); float r = hash(g.xy + g.z * 17.13);
    col += step(0.997, r) * (0.65 + 0.35 * sin(uTime * 3.0 + r * 500.0)) * uStars * smoothstep(0.0, 0.25, d.y); }
  col += vec3(0.55, 0.62, 0.8) * pow(max(md, 0.0), 120.0) * 0.3 * uMoon;
  col = mix(col, vec3(0.9, 0.92, 0.97), smoothstep(0.99955, 0.99975, md) * uMoon);
  col += uSunCol * (smoothstep(0.99975, 0.99988, s) * 4.0 + pow(s, 140.0) * 0.5) * uSunDisc;
  float cov = 0.0;
  if (d.y > 0.0) {
    vec2 uv = d.xz / (d.y + 0.08) * 0.11 + uCloudOff;
    vec4 t1 = texture2D(uNoise, uv);
#if OCT > 2
    vec4 t2 = texture2D(uNoise, uv * 3.1 + t1.gr * 0.06 + uCloudOff * 0.4);
    float n = t1.r * 0.55 + t1.g * 0.2 + t2.g * 0.15 + t2.r * 0.1;
#else
    float n = t1.r * 0.7 + t1.g * 0.3;
#endif
    float edge = 1.0 - uCloud;
    cov = smoothstep(edge - 0.02, edge + 0.2, n) * smoothstep(0.0, 0.1, d.y);
    float ns = texture2D(uNoise, uv + normalize(uSunDir.xz + vec2(1e-4)) * 0.018).r;
    float lit = clamp(0.7 + (t1.r - ns) * 5.0, 0.3, 1.2);
    float thick = smoothstep(edge, edge + 0.45, n);
    vec3 cc = mix(uCloudLit * lit, uCloudDark, thick * uDense);
    cc += uSunCol * pow(s, 10.0) * (1.0 - thick) * 0.9 * uSunUp;
    cc += vec3(0.75, 0.8, 1.0) * uFlash * (0.3 + 1.6 * pow(max(dot(d, uFlashDir), 0.0), 6.0));
    col = mix(col, cc, cov);
    float ci = texture2D(uNoise, d.xz / (d.y + 0.15) * 0.05 + uCloudOff * 1.7).b;
    col = mix(col, uCloudLit * 1.05, smoothstep(0.55, 0.85, ci) * uCirrus * (1.0 - cov) * smoothstep(0.02, 0.3, d.y));
  }
  col = mix(col, uHorizon, clamp(uHaze * (1.0 - h * 0.6), 0.0, 1.0));
  col = mix(col, uHorizon, smoothstep(0.05, -0.03, d.y));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += uScatterCol * pow(s, 6.0) * uScatter * (1.0 - cov * 0.7);
}`;

// Precipitation: one draw each. Particles live in a box that wraps around the camera, moved
// entirely on the GPU, so the CPU cost is a few uniforms per frame.
const PRECIP_VS = `attribute vec4 seed; attribute float tail;
uniform vec3 uCam; uniform float uTime, uBox, uHeight, uSpeed, uLen, uDensity, uSway, uSize, uScale; uniform vec2 uWind;
varying float vA;
void main(){
  if (seed.w > uDensity) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vA = 0.0; return; }
  vec3 vel = vec3(uWind.x, -uSpeed * (0.85 + 0.3 * fract(seed.z * 53.1)), uWind.y);
  vec3 p = vec3(seed.x * uBox, seed.y * uHeight, seed.z * uBox) + vel * uTime;
  p.x += sin(uTime * 0.9 + seed.y * 40.0) * uSway; p.z += cos(uTime * 0.7 + seed.x * 40.0) * uSway;
  p.xz = mod(p.xz - uCam.xz, uBox) - uBox * 0.5 + uCam.xz;
  p.y = mod(p.y - uCam.y + uHeight * 0.35, uHeight) + uCam.y - uHeight * 0.35;
  p -= normalize(vel) * uLen * tail;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = min(uSize * (0.55 + 0.9 * fract(seed.x * 91.7)) * uScale / max(-mv.z, 0.5), uScale * 0.012);
  vA = (1.0 - smoothstep(uBox * 0.28, uBox * 0.5, length(p.xz - uCam.xz))) * (1.0 - 0.85 * tail) * (0.6 + 0.4 * fract(seed.y * 17.3));
}`;
const RAIN_FS = `uniform vec3 uColor; uniform float uOpacity; varying float vA;
void main(){ gl_FragColor = vec4(uColor, vA * uOpacity); }`;
const SNOW_FS = `uniform vec3 uColor; uniform float uOpacity; varying float vA;
void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(uColor, vA * uOpacity * smoothstep(0.5, 0.15, r)); }`;
const SPLASH_VS = `attribute vec4 seed;
uniform vec3 uCam; uniform float uTime, uGround, uDensity, uScale; varying float vF, vA;
float h1(float n){ return fract(sin(n) * 43758.5453); }
void main(){
  if (seed.w > uDensity) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vA = 0.0; vF = 0.0; return; }
  float t = uTime * (2.0 + seed.z) + seed.x * 10.0, k = floor(t); vF = fract(t);
  vec2 off = vec2(h1(k * 12.9898 + seed.y * 78.233), h1(k * 39.346 + seed.x * 11.135)) - 0.5;
  vec3 p = vec3(uCam.x + off.x * 18.0, uGround + 0.08, uCam.z + off.y * 18.0);
  vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
  gl_PointSize = min((0.06 + 0.3 * vF) * uScale / max(-mv.z, 0.5), uScale * 0.03);
  vA = 1.0 - vF;
}`;
const SPLASH_FS = `uniform vec3 uColor; uniform float uOpacity; varying float vF, vA;
void main(){ vec2 q = (gl_PointCoord - 0.5) * vec2(2.0, 4.0); float r = length(q);
  float ring = smoothstep(1.0, 0.8, r) * smoothstep(0.3 + 0.4 * vF, 0.75, r); gl_FragColor = vec4(uColor, ring * vA * uOpacity); }`;

function precipMesh(count, kind) {
  const lines = kind === "rain", per = lines ? 2 : 1, n = count * per;
  const seed = new Float32Array(n * 4), tail = new Float32Array(n);
  for (let i = 0; i < count; i++) {
    const s = [Math.random(), Math.random(), Math.random(), (i + 0.5) / count];
    for (let k = 0; k < per; k++) { seed.set(s, (i * per + k) * 4); tail[i * per + k] = k; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute("seed", new THREE.BufferAttribute(seed, 4));
  if (kind !== "splash") g.setAttribute("tail", new THREE.BufferAttribute(tail, 1));
  const uniforms = {
    uCam: { value: new THREE.Vector3() }, uTime: { value: 0 }, uBox: { value: lines ? 34 : 28 }, uHeight: { value: lines ? 20 : 16 },
    uSpeed: { value: lines ? 9 : 1.1 }, uLen: { value: lines ? 0.6 : 0 }, uDensity: { value: 0 }, uSway: { value: lines ? 0 : 0.5 },
    uSize: { value: 0.09 }, uScale: { value: 500 }, uWind: { value: new THREE.Vector2() }, uColor: { value: new THREE.Color() },
    uOpacity: { value: lines ? 0.45 : kind === "splash" ? 0.5 : 0.9 }, uGround: { value: 0 }
  };
  const [vs, fs] = kind === "rain" ? [PRECIP_VS, RAIN_FS] : kind === "snow" ? [PRECIP_VS, SNOW_FS] : [SPLASH_VS, SPLASH_FS];
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, fog: false });
  const m = lines ? new THREE.LineSegments(g, mat) : new THREE.Points(g, mat);
  m.frustumCulled = false; m.renderOrder = 2; m.visible = false;
  return m;
}

// Jagged lightning bolt (with a branch) drawn just inside the sky dome; buildings hide it.
function boltGeometry(az) {
  const pts = [], seg = (a, b, depth, out) => {
    if (depth === 0) { out.push(a, b); return; }
    const m = a.clone().add(b).multiplyScalar(0.5), L = a.distanceTo(b);
    m.x += (Math.random() - 0.5) * L * 0.35; m.z += (Math.random() - 0.5) * L * 0.35; m.y += (Math.random() - 0.5) * L * 0.1;
    seg(a, m, depth - 1, out); seg(m, b, depth - 1, out);
    if (depth === 3 && Math.random() < 0.7) { const e = m.clone().add(new THREE.Vector3((Math.random() - 0.5) * L * 0.7, -L * 0.45, (Math.random() - 0.5) * L * 0.7)); seg(m, e, 2, out); }
  };
  const dir = new THREE.Vector3(Math.sin(az), 0, Math.cos(az));
  const top = dir.clone().multiplyScalar(8.4).setY(3.6), bot = dir.clone().multiplyScalar(9.3).setY(-0.2);
  seg(top, bot, 6, pts);
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  return { g, dir: dir.clone().setY(0.25).normalize() };
}

// Shared uniforms for every patched surface: sun-scattered fog, low-lying mist and wet-street sheen.
const SU = {
  uSunDirW: { value: new THREE.Vector3(0, 1, 0) }, uScatterC: { value: new THREE.Color() }, uScatterK: { value: 0 },
  uMist: { value: 0 }, uMistBase: { value: 0 }, uSkyHorizon: { value: new THREE.Color() }, uSkyZenith: { value: new THREE.Color() }, uSpecK: { value: 0 }
};
const FOG_FS = surf => `#ifdef USE_FOG
  {
    vec3 fv = vSkyW - cameraPosition; float fd = length(fv); vec3 fdir = fv / max(fd, 1e-3);
    float fogFactor = smoothstep(fogNear, fogFar, vFogDepth);
    float mist = uMist * exp(-max(vSkyW.y - uMistBase, 0.0) / 9.0) * smoothstep(3.0, 70.0, fd);
    fogFactor = 1.0 - (1.0 - fogFactor) * (1.0 - clamp(mist, 0.0, 0.92));
    ${surf ? `float wetness = clamp(uSurfaceWet, 0.0, 1.0);
    vec3 N = normalize(cross(dFdx(vSkyW), dFdy(vSkyW)));
    if (dot(N, -fdir) < 0.0) N = -N;
    float NoV = clamp(dot(N, -fdir), 0.0, 1.0);
    float roughness = mix(uDryRoughness, uWetRoughness, wetness);
    float f0 = mix(uDryReflectivity, uWetReflectivity, wetness);
    float fres = f0 + (1.0 - f0) * pow(1.0 - NoV, 5.0);
    vec3 reflected = reflect(fdir, N);
    vec3 environment = mix(uSkyHorizon, uSkyZenith, smoothstep(-0.15, 0.72, reflected.y));
    float exponent = mix(4.0, 104.0, 1.0 - roughness);
    float sunLobe = pow(max(dot(reflected, uSunDirW), 0.0), exponent);
    float energyScale = (exponent + 2.0) * 0.025;
    vec3 skyReflection = environment * fres * mix(0.32, 0.68, wetness);
    vec3 sunReflection = uScatterC * fres * sunLobe * energyScale * uSurfaceSpecular * uSpecK;
    float leafTransmission = pow(max(dot(-N, uSunDirW), 0.0), 2.0) * uSurfaceSubsurface * uSpecK;
    gl_FragColor.rgb += skyReflection + sunReflection + uScatterC * leafTransmission;` : ""}
    vec3 fc = fogColor + uScatterC * pow(max(dot(fdir, uSunDirW), 0.0), 6.0) * uScatterK;
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fc, fogFactor);
  }
#endif`;

export class Sky {
  constructor(scene, quality) {
    this.scene = scene;
    this.sunDir = new THREE.Vector3(); this.moonDir = new THREE.Vector3(); this.flashDir = new THREE.Vector3(0, 1, 0);
    this.cur = { cloud: .1, precip: 0, fog: 0, wind: .2, storm: 0, snowFrac: 0, windDir: 0 };
    this.snow = 0; this.wet = 0; this.flash = 0; this.flashQueue = []; this.cloudOff = new THREE.Vector2();
    this.time = 0; this.surfaces = []; this.patched = []; this.surfaceCells = new Map(); this.surfaceProfiles = new Map(Object.entries(SURFACE_PROFILES)); this.localLights = new Map(); this.activeLocalLights = []; this.boltLife = 0;
    this.lightingPreset = "natural"; this._lightWorld = new THREE.Vector3();
    this.load();
    this.noise = makeNoise();
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({
      uniforms: {
        uNoise: { value: this.noise }, uZenith: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uSunDir: { value: this.sunDir },
        uSunCol: { value: new THREE.Color() }, uMoonDir: { value: this.moonDir }, uCloudLit: { value: new THREE.Color() }, uCloudDark: { value: new THREE.Color() },
        uScatterCol: { value: SU.uScatterC.value }, uFlashDir: { value: this.flashDir }, uSunDisc: { value: 1 }, uSunUp: { value: 1 }, uMoon: { value: 0 },
        uStars: { value: 0 }, uCloud: { value: 0 }, uCirrus: { value: 0 }, uDense: { value: 0 }, uScatter: { value: 0 }, uHaze: { value: 0 }, uFlash: { value: 0 },
        uTime: { value: 0 }, uCloudOff: { value: this.cloudOff }
      },
      defines: { OCT: 3 }, vertexShader: DOME_VS, fragmentShader: DOME_FS, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false
    }));
    this.dome.renderOrder = -2; this.dome.frustumCulled = false;
    this.bolt = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xeef2ff, fog: false, depthTest: false, depthWrite: false, toneMapped: false }));
    this.bolt.renderOrder = -1; this.bolt.frustumCulled = false; this.bolt.visible = false;
    scene.add(this.dome, this.bolt);
    this.setQuality(quality);
    this.applyNow();
  }

  load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
    if (!s || s.v !== 1) { const n = salemNow(); s = { v: 1, year: n.year, anchorReal: Date.now(), anchorGame: n.hours, mode: "auto" }; }
    if (!MODES.includes(s.mode)) s.mode = "auto";
    this.saved = s; this.save();
  }
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.saved)); } catch (e) { } }
  get mode() { return this.saved.mode; }
  now() { return this.saved.anchorGame + (Date.now() - this.saved.anchorReal) / 3600e3 * SPEED; }

  setQuality(q) {
    this.quality = q;
    const [rain, snow] = PRECIP[q] || PRECIP.low;
    for (const m of [this.rain, this.snowFx, this.splash]) if (m) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); }
    this.rain = precipMesh(rain, "rain"); this.snowFx = precipMesh(snow, "snow"); this.splash = precipMesh(SPLASH[q] || SPLASH.low, "splash");
    this.scene.add(this.rain, this.snowFx, this.splash);
    this.dome.material.defines.OCT = q === "medium" ? 2 : 3; this.dome.material.needsUpdate = true;
    this.flatSky = q === "low";                // Low: no dome pass, just a flat sky colour (the D3D8-class floor)
    this.dome.visible = !this.flatSky; this.scene.background = this.flatSky ? new THREE.Color() : null;
    this.shadow = SHADOW[q] || null;
    const lite = q === "low";                   // Low: plain fog and no tone mapping (cheaper per pixel)
    if (lite !== this.lite) { this.lite = lite; for (const m of this.patched) m.needsUpdate = true; }
    this.syncLocalLightBudget();
  }

  // Every lit material gets sun-scattered fog and low-lying mist; ground, roads, roofs and trees
  // also get snow cover and explicit, profile-based surface response to accumulated moisture.
  patch(mat, snowK = 0, wetK = 0, profileName = null) {
    if (!mat) return mat;
    const profile = profileName || mat.userData?.salemSurfaceProfile || ((snowK > 0 || wetK > 0) ? "generic" : null);
    if (profile) mat.userData.salemSurfaceProfile = this.surfaceProfiles.has(profile) ? profile : "generic";
    const surfaceProfile = profile ? (this.surfaceProfiles.get(profile) || this.surfaceProfiles.get("generic")) : this.surfaceProfiles.get("generic");
    const surf = snowK > 0 || wetK > 0, u = {
      uSnow: { value: 0 }, uWet: { value: 0 }, uSurfaceWet: { value: 0 },
      uDryReflectivity: { value: surfaceProfile.dryReflectivity }, uWetReflectivity: { value: surfaceProfile.wetReflectivity },
      uDryRoughness: { value: surfaceProfile.dryRoughness }, uWetRoughness: { value: surfaceProfile.wetRoughness },
      uSurfaceSpecular: { value: surfaceProfile.sunSpecular }, uSurfaceSubsurface: { value: surfaceProfile.subsurface || 0 }
    };
    // A module may stage its own shader edit first (pbr.js façade detail): userData.salemPreCompile
    // runs before the sky's edits, and userData.salemPreKey keeps its program cache distinct.
    const pre = mat.userData.salemPreCompile;
    mat.onBeforeCompile = sh => {
      if (pre) pre(sh);
      Object.assign(sh.uniforms, SU, u);
      if (this.lite) {
        if (surf) sh.fragmentShader = "uniform float uSnow, uWet;\n" + sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n  diffuseColor.rgb *= 1.0 - uWet;\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.89, 0.93), uSnow);");
        return;
      }
      sh.vertexShader = "varying vec3 vSkyW;\n" + sh.vertexShader.replace("#include <fog_vertex>", `#include <fog_vertex>
  { vec4 sw = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    sw = instanceMatrix * sw;
  #endif
    vSkyW = (modelMatrix * sw).xyz; }`);
      let fs = "varying vec3 vSkyW;\nuniform vec3 uSunDirW, uScatterC, uSkyHorizon, uSkyZenith; uniform float uScatterK, uMist, uMistBase, uSpecK, uSnow, uWet, uSurfaceWet, uDryReflectivity, uWetReflectivity, uDryRoughness, uWetRoughness, uSurfaceSpecular, uSurfaceSubsurface;\n" + sh.fragmentShader;
      if (surf) fs = fs.replace("#include <color_fragment>", "#include <color_fragment>\n  diffuseColor.rgb *= 1.0 - uWet;\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.89, 0.93), uSnow);");
      sh.fragmentShader = fs.replace("#include <fog_fragment>", FOG_FS(surf));
    };
    mat.customProgramCacheKey = () => (mat.userData.salemPreKey || "") + "salemsky:" + (surf ? 1 : 0) + ":" + (mat.userData?.salemSurfaceProfile || "fog") + (this.lite ? "L" : "");
    mat.needsUpdate = true; this.patched.push(mat);
    if (surf) this.surfaces.push({ u, snowK, wetK, mat, profile: mat.userData.salemSurfaceProfile || "generic" });
  }
  // For modules that create materials after start-up (characters, NPCs, streamed props): fog, night,
  // wetness and snow apply exactly as for the city. Call unregister before disposing the material.
  register(mat, snowK = 0, wetK = 0, profileName = null) { if (mat && !this.patched.includes(mat)) this.patch(mat, snowK, wetK, profileName); return mat; }
  unregister(mat) {
    const i = this.patched.indexOf(mat); if (i >= 0) this.patched.splice(i, 1);
    this.surfaces = this.surfaces.filter(s => s.mat !== mat);
  }
  registerSurfaceProfile(name, values = {}) {
    if (typeof name !== "string" || !/^[a-z][a-zA-Z0-9_-]{1,31}$/.test(name)) throw new TypeError("Surface profile needs a short, stable id.");
    const base = this.surfaceProfiles.get(values.base || "generic") || this.surfaceProfiles.get("generic");
    const limits = { dryReflectivity: [0, 0.25], wetReflectivity: [0, 0.25], dryRoughness: [0.04, 1], wetRoughness: [0.04, 1], wetDarkening: [0, 0.6], sunSpecular: [0, 1], subsurface: [0, 0.6] };
    const next = {};
    for (const [key, [lo, hi]] of Object.entries(limits)) {
      const v = Number(values[key]); next[key] = Number.isFinite(v) ? clamp(v, lo, hi) : base[key];
    }
    next.dryReflectivity = Math.min(next.dryReflectivity, next.wetReflectivity);
    next.wetRoughness = Math.min(next.dryRoughness, next.wetRoughness);
    this.surfaceProfiles.set(name, Object.freeze(next));
    for (const s of this.surfaces) if (s.profile === name) {
      s.u.uDryReflectivity.value = next.dryReflectivity; s.u.uWetReflectivity.value = next.wetReflectivity;
      s.u.uDryRoughness.value = next.dryRoughness; s.u.uWetRoughness.value = next.wetRoughness;
      s.u.uSurfaceSpecular.value = next.sunSpecular;
      s.u.uSurfaceSubsurface.value = next.subsurface || 0;
      s.wetK = next.wetDarkening;
    }
    return next;
  }
  surfaceState(profileName, wetness = this.wet, snow = this.snow) {
    const p = this.surfaceProfiles.get(profileName) || this.surfaceProfiles.get("generic"), wet = clamp01(wetness) * (1 - clamp01(snow));
    return { profile: this.surfaceProfiles.has(profileName) ? profileName : "generic", wetness: wet,
      reflectivity: lerp(p.dryReflectivity, p.wetReflectivity, wet), roughness: lerp(p.dryRoughness, p.wetRoughness, wet),
      darkening: wet * p.wetDarkening, sunSpecular: p.sunSpecular };
  }
  registerSurfaceCell(cellId, meshes, group) {
    if (!cellId || !group || !Array.isArray(meshes)) return [];
    this.unregisterSurfaceCell(cellId);
    const entries = meshes.map(mesh => ({ mesh, id: mesh.userData.salemSurfaceId })).filter(entry => entry.id);
    const clear = () => this.unregisterSurfaceCell(cellId);
    const record = { group, entries, clear };
    this.surfaceCells.set(cellId, record);
    group.userData.salemSurfaceCellId = cellId;
    group.userData.salemSurfaceIds = entries.map(entry => entry.id);
    group.addEventListener("removed", clear);
    return group.userData.salemSurfaceIds;
  }
  unregisterSurfaceCell(cellId) {
    const record = this.surfaceCells.get(cellId);
    if (!record) return false;
    record.group.removeEventListener("removed", record.clear);
    for (const { mesh } of record.entries) delete mesh.userData.salemSurfaceId;
    if (record.group.userData.salemSurfaceIds) record.group.userData.salemSurfaceIds.length = 0;
    delete record.group.userData.salemSurfaceCellId;
    this.surfaceCells.delete(cellId);
    return true;
  }
  attach(mats, extra = []) {
    this.patch(mats.terrain, 0.95, SURFACE_PROFILES.terrain.wetDarkening, "terrain");
    this.patch(mats.ground, 0.55, SURFACE_PROFILES.asphalt.wetDarkening, "asphalt");
    this.patch(mats.roadEdge, 0.45, SURFACE_PROFILES.roadEdge.wetDarkening, "roadEdge");
    this.patch(mats.curb, 0.7, SURFACE_PROFILES.curb.wetDarkening, "curb");
    this.patch(mats.sidewalks, 0.75, SURFACE_PROFILES.sidewalk.wetDarkening, "sidewalk");
    this.patch(mats.roofs, 0.9, SURFACE_PROFILES.roof.wetDarkening, "roof");
    this.patch(mats.trees, 0.45, SURFACE_PROFILES.foliage.wetDarkening, "foliage");
    for (const m of [mats.walls, mats.wallsBrick, mats.water, mats.posts, mats.lanterns, ...extra]) this.patch(m);
    for (const set of [mats.sq, mats.fr]) if (set) for (const [m, snowK, wetK] of set.patches) {
      let profile = null;
      if (m === set.pavers) profile = "paver";
      else if (m === set.paint) profile = "paint";
      else if (m === set.cars) profile = "vehicle";
      const surface = profile && this.surfaceProfiles.get(profile);
      this.patch(m, snowK, surface ? surface.wetDarkening : wetK, profile);
    }
    mats.ground.userData.salemSky = this;
    if (mats.roadEdge) mats.roadEdge.userData.salemSky = this;
    this.mats = mats;
  }

  setLightingPreset(name = "natural") {
    if (!LIGHT_RIG_PRESETS[name]) return false;
    this.lightingPreset = name;
    return true;
  }

  // Register an asset light by stable id. Pass an Object3D as `anchor` for a moving
  // attachment or a world-space [x,y,z] `position`; SpotLight target follows `direction`.
  registerLight(input = {}) {
    if (typeof input.id !== "string" || !input.id.trim()) throw new TypeError("Lighting asset needs a stable string id.");
    const id = input.id.trim(), requestedRole = LIGHT_ROLE_ALIASES[input.role] || input.role;
    const roleName = LIGHTING_ROLES[requestedRole] ? requestedRole : "custom", role = LIGHTING_ROLES[roleName];
    const old = this.localLights.get(id);
    if (old) this.removeLight(id);
    const kind = input.kind === "spot" || input.light?.kind === "spot" || role.kind === "spot" ? "spot" : "point";
    const kelvin = finite(input.kelvin ?? input.light?.kelvin ?? role.kelvin, 3000);
    const color = input.color ?? input.light?.color ?? kelvinToHex(kelvin);
    const colorValue = typeof color === "string" ? new THREE.Color(color) : new THREE.Color(Number(color));
    const range = clamp(finite(input.range ?? input.light?.range, role.range), 0.25, 500);
    const intensity = clamp(finite(input.intensity ?? input.light?.intensity, role.intensity), 0, 80);
    const decay = clamp(finite(input.decay ?? input.light?.decay, 2), 0.5, 4);
    const light = kind === "spot"
      ? new THREE.SpotLight(colorValue, 0, range, clamp(finite(input.angle, role.angle ?? 0.95), 0.08, 1.45), clamp(finite(input.penumbra, role.penumbra ?? 0.5), 0, 1), decay)
      : new THREE.PointLight(colorValue, 0, range, decay);
    light.name = "Salem practical light " + id; light.castShadow = false;
    if (kind === "spot") light.target.name = light.name + " target";
    const anchorDesc = input.anchor || input.placement?.anchor || null;
    const anchorId = typeof anchorDesc === "string" ? anchorDesc : anchorDesc?.objectId || anchorDesc?.id;
    let anchor = anchorDesc?.isObject3D ? anchorDesc : anchorId ? this.scene.getObjectByName(String(anchorId)) : null;
    if (anchor && anchorDesc?.socket) anchor = anchor.getObjectByName(String(anchorDesc.socket)) || anchor;
    const pos = input.position || input.placement?.position || [0, 0, 0];
    const offset = input.offset || anchorDesc?.offset || [0, 0, 0];
    const direction = input.direction || [0, -1, 0];
    const directionVector = new THREE.Vector3(finite(direction[0], 0), finite(direction[1], -1), finite(direction[2], 0));
    if (directionVector.lengthSq() < 1e-8) directionVector.set(0, -1, 0); else directionVector.normalize();
    const schedule = input.schedule || {};
    const weather = input.weatherResponse || {};
    const flickerIn = input.flicker;
    const flicker = typeof flickerIn === "number" ? flickerIn : flickerIn?.amount ?? role.flicker;
    const descriptor = {
      id, role: roleName, light, anchor, position: new THREE.Vector3(finite(pos[0], 0), finite(pos[1], 0), finite(pos[2], 0)),
      offset: new THREE.Vector3(finite(offset[0], 0), finite(offset[1], 0), finite(offset[2], 0)), direction: directionVector,
      baseIntensity: intensity,
      flicker: clamp01(finite(flicker, 0)), flickerRate: clamp(finite(flickerIn?.rate, 1), 0.1, 12),
      priority: clamp(finite(input.priority, role.priority), -10, 100),
      nightOnly: Boolean(schedule.nightOnly), startHour: schedule.startHour == null ? null : clamp(finite(schedule.startHour, 0), 0, 24),
      endHour: schedule.endHour == null ? null : clamp(finite(schedule.endHour, 24), 0, 24),
      weather: { rain: clamp(finite(weather.rain, 0), -1, 3), fog: clamp(finite(weather.fog, 0), -1, 3), storm: clamp(finite(weather.storm, 0), -1, 3), snow: clamp(finite(weather.snow, 0), -1, 3) },
      emissiveMaterials: Array.isArray(input.emissiveMaterials) ? input.emissiveMaterials.filter(m => m && "emissiveIntensity" in m) : [],
      baseEmissive: clamp(finite(input.emissiveIntensity, 1), 0, 8),
      shadowRequested: Boolean(input.shadow?.enabled), active: false
    };
    this.localLights.set(id, descriptor);
    this.syncLocalLightBudget();
    return light;
  }
  removeLight(id) {
    const item = this.localLights.get(id);
    if (!item) return false;
    this.scene.remove(item.light);
    if (item.light.target) this.scene.remove(item.light.target);
    item.light.dispose?.();
    this.localLights.delete(id);
    this.syncLocalLightBudget();
    return true;
  }
  syncLocalLightBudget() {
    const budget = LOCAL_LIGHT_BUDGET[this.quality] || 0;
    const ranked = [...this.localLights.values()].sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id));
    this.activeLocalLights = ranked.slice(0, budget);
    const activeSet = new Set(this.activeLocalLights);
    for (let i = 0; i < ranked.length; i++) {
      const item = ranked[i], active = activeSet.has(item);
      // A registered light stays in the scene for its lifetime. Changing its schedule by
      // removing it or flipping `visible` changes Three.js's light list and recompiles programs.
      if (!item.attached) {
        if (item.light.target) this.scene.add(item.light.target);
        this.scene.add(item.light); item.attached = true;
      }
      item.active = active;
      item.light.visible = true;
      item.light.intensity = active ? item.baseIntensity : 0;
      if (item.light.target) item.light.target.visible = true;
      if (!active && item.light.castShadow) item.light.castShadow = false;
    }
  }

  updateLocalLights(day, practicalScale = 1) {
    const budget = LOCAL_LIGHT_BUDGET[this.quality] || 0;
    if (!budget || !this.localLights.size) return;
    let activeShadow = 0;
    const shadowBudget = this.quality === "epic" ? 4 : this.quality === "high" || this.quality === "ultra" ? 1 : 0;
    for (const item of this.activeLocalLights) {
      item.active = true;
      const { light } = item;
      if (!item.active) continue;
      if (item.anchor) item.anchor.getWorldPosition(this._lightWorld).add(item.offset);
      else this._lightWorld.copy(item.position);
      light.position.copy(this._lightWorld);
      if (light.target) light.target.position.copy(this._lightWorld).add(item.direction);
      let scheduled = !item.nightOnly || day < 0.45;
      if (item.startHour != null && item.endHour != null) {
        const h = this.cal.clock, inRange = item.startHour <= item.endHour ? h >= item.startHour && h < item.endHour : h >= item.startHour || h < item.endHour;
        scheduled = scheduled && inRange;
      }
      const wx = 1 + item.weather.rain * this.cur.precip + item.weather.fog * this.cur.fog + item.weather.storm * this.cur.storm + item.weather.snow * this.cur.precip * this.cur.snowFrac;
      let hash = 2166136261;
      for (let i = 0; i < item.id.length; i++) hash = Math.imul(hash ^ item.id.charCodeAt(i), 16777619);
      const seed = (hash >>> 0) / 4294967296;
      const phase = this.time * item.flickerRate + seed * 300;
      const noise = item.role === "candle" || item.role === "torch" || item.role === "hearth"
        ? 0.48 * Math.sin(phase * 2.1) + 0.31 * Math.sin(phase * 4.7 + 1.3) + 0.21 * Math.sin(phase * 7.9 + 2.1)
        : 0.58 * Math.sin(phase * 1.7) + 0.42 * Math.sin(phase * 3.1 + 1.7);
      const flicker = Math.max(0.2, 1 + noise * item.flicker);
      const lightScale = scheduled ? flicker * clamp(wx, 0, 2.5) * practicalScale : 0;
      light.intensity = item.baseIntensity * lightScale;
      for (const material of item.emissiveMaterials) material.emissiveIntensity = item.baseEmissive * lightScale;
      // Keep scene membership and visibility stable across time changes; a zero intensity light
      // does not contribute, and avoiding visibility toggles avoids shader recompilation.
      light.visible = true;
      if (light.target) light.target.visible = true;
      const wantsShadow = scheduled && item.shadowRequested && light.isSpotLight && activeShadow < shadowBudget;
      if (light.castShadow !== Boolean(wantsShadow)) { light.castShadow = Boolean(wantsShadow); light.shadow.needsUpdate = true; }
      if (wantsShadow) {
        activeShadow++;
        const mapSize = this.quality === "epic" ? 2048 : this.quality === "high" || this.quality === "ultra" ? 1024 : 512;
        light.shadow.mapSize.set(mapSize, mapSize); light.shadow.camera.near = 0.15;
        light.shadow.camera.far = light.distance || 20; light.shadow.camera.updateProjectionMatrix(); light.shadow.bias = -0.0002;
      }
    }
  }

  cycleMode() { const i = MODES.indexOf(this.saved.mode); this.saved.mode = MODES[(i + 1) % MODES.length]; this.save(); this.applyNow(); return this.saved.mode; }
  // Switch to the current mode's weather at once, ground included (Auto rebuilds it from recent history).
  applyNow() {
    const t = this.now(), m = this.saved.mode;
    Object.assign(this.cur, this.forced(t));
    this.flashQueue.length = 0; this.flash = 0;
    if (m === "auto") { this.snow = this.wet = 0; for (let k = 72; k > 0; k--) this.accumulate(this.target(t - k), t - k, 1); }
    else [this.snow, this.wet] = { clear: [0, 0], cloudy: [0, 0.1], fog: [0, 0.4], rain: [0, 1], storm: [0, 1], snow: [0.8, 0] }[m];
  }
  skip(hours) {
    const t = this.now();
    for (let k = 0; k < hours; k += 0.25) this.accumulate(this.target(t + k), t + k, 0.25);
    this.saved.anchorGame += hours; this.save();
  }

  slotType(i, month) {
    const w = CLIMATE[month], r = h32(i, 1); let acc = 0;
    for (let k = 0; k < 5; k++) { acc += w[k + 2]; if (r < acc) return TYPES[k]; }
    return "clear";
  }
  slot(i, year) {
    const mid = calendar(i * SLOT + SLOT / 2, year), prev = calendar((i - 1) * SLOT + SLOT / 2, year);
    const type = h32(i, 2) < 0.4 ? this.slotType(i - 1, prev.month) : this.slotType(i, mid.month);
    const k = 0.45 + 0.55 * h32(i, 3), L = LOOK[type];
    return {
      cloud: Math.min(1, L.cloud * (0.8 + 0.4 * k)), precip: L.precip * k, fog: type === "fog" ? 0.6 + 0.4 * k : L.fog * k,
      wind: L.wind * (0.6 + 0.6 * k), storm: L.storm, windDir: h32(i, 4) * Math.PI * 2
    };
  }
  temperature(t, c, cloud, precip) {
    const n = normals(c), D = Math.floor(t / 24), f = t / 24 - D;
    const anomaly = lerp(h32(D, 7) - 0.5, h32(D + 1, 7) - 0.5, f) * 9;
    const diurnal = 0.5 + 0.5 * Math.sin(2 * Math.PI * (c.clock - 9) / 24);
    const mean = (n[0] + n[1]) / 2, range = (n[0] - n[1]) * (1 - 0.5 * cloud);
    return mean + range * (diurnal - 0.5) + anomaly - 1.5 * precip;
  }
  target(t) {
    const y = this.saved.year, i = Math.floor(t / SLOT), pos = t - i * SLOT;
    const a = this.slot(i, y), w = smooth(SLOT - BLEND, SLOT, pos);
    const out = {};
    if (w > 0) { const b = this.slot(i + 1, y); for (const k in a) out[k] = k === "windDir" ? a[k] : lerp(a[k], b[k], w); }
    else Object.assign(out, a);
    const c = calendar(t, y);
    out.temp = this.temperature(t, c, out.cloud, out.precip);
    out.snowFrac = clamp01((1.5 - out.temp) / 2.5);
    return out;
  }
  forced(t) {
    const auto = this.target(t), m = this.saved.mode;
    if (m === "auto") return auto;
    const L = LOOK[m === "snow" ? "rain" : m];
    const temp = m === "snow" ? Math.min(auto.temp, -2) : (m === "rain" || m === "storm") ? Math.max(auto.temp, 3) : auto.temp;
    return { ...L, precip: m === "snow" ? 0.7 : L.precip, windDir: auto.windDir, temp, snowFrac: m === "snow" ? 1 : 0 };
  }

  accumulate(p, t, dtH) {
    const c = calendar(t, this.saved.year), sinEl = skyDir(c.doy, c.clock, c.dst, this.sunDir);
    const day = smooth(-0.05, 0.3, sinEl), T = p.temp;
    this.snow = clamp01(this.snow + (p.precip * p.snowFrac * 0.35 - Math.max(0, T) * 0.035 - p.precip * (1 - p.snowFrac) * 0.08 - day * (1 - p.cloud) * 0.01) * dtH);
    this.wet = clamp01(this.wet + (p.precip * (1 - p.snowFrac) * 1.4 - 0.07 - 0.15 * day * (1 - p.cloud) - Math.max(0, T) * 0.004 + (T > 0 ? this.snow * 0.05 : 0)) * dtH);
  }

  strike() {
    const { g, dir } = boltGeometry(Math.random() * Math.PI * 2);
    this.bolt.geometry.dispose(); this.bolt.geometry = g; this.flashDir.copy(dir);
    this.flashQueue.push(0, 0.09, 0.22 + Math.random() * 0.25); this.boltLife = 0.35;
  }

  // Per frame: advance the weather and apply it to lights, shadows, fog, sky, particles and surfaces.
  update(dt, ctx) {
    const t = this.now(), c = calendar(t, this.saved.year);
    this.cal = c; this.time = (this.time + dt) % 600;
    const tgt = this.forced(t), cur = this.cur, rate = Math.min(1, dt * 0.5);
    for (const k of ["cloud", "precip", "fog", "wind", "storm", "snowFrac", "temp"]) cur[k] = cur[k] == null ? tgt[k] : lerp(cur[k], tgt[k], rate);
    let dd = tgt.windDir - cur.windDir; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); cur.windDir += dd * rate;
    this.accumulate(cur, t, dt * SPEED / 3600);

    const sinEl = skyDir(c.doy, c.clock, c.dst, this.sunDir);
    const jd = c.d.getTime() / 864e5 + 2440587.5, phase = (((jd - 2451550.1) / 29.530588) % 1 + 1) % 1;
    this.phase = phase;
    const moonEl = skyDir((c.doy + phase * 365) % 365, (c.clock - phase * 24.84 + 48) % 24, c.dst, this.moonDir);
    const illum = (1 - Math.cos(2 * Math.PI * phase)) / 2;
    const day = smooth(-0.1, 0.16, sinEl); this.dayK = day; const twi = Math.max(0, 1 - Math.abs(Math.asin(sinEl) * 57.3 - 1) / 10);
    const cloud = cur.cloud, fog = cur.fog, bright = 0.08 + 0.92 * day, precip = cur.precip;
    const rig = LIGHT_RIG_PRESETS[this.lightingPreset] || LIGHT_RIG_PRESETS.natural;

    // lightning: bolts at random while a warm storm is overhead
    if (cur.storm > 0.3 && cur.snowFrac < 0.5 && Math.random() < dt * 0.08 * cur.storm) this.strike();
    if (this.flashQueue.length && (this.flashQueue[0] -= dt) <= 0) { this.flashQueue.shift(); this.flash = 0.6 + Math.random() * 0.4; }
    this.flash = Math.max(0, this.flash - dt * 6); this.boltLife -= dt;
    const F = this.flash;
    this.bolt.visible = this.boltLife > 0 && F > 0.15 && !this.flatSky;
    this.bolt.position.copy(ctx.camera.position);

    // sky colours
    const zen = COL.zNight.clone().lerp(COL.zDay, day), hor = COL.hNight.clone().lerp(COL.hDay, day);
    hor.lerp(COL.twi, twi * 0.8 * (1 - cloud)); zen.lerp(COL.twiPink, twi * 0.25 * (1 - cloud));
    const grey = COL.grey.clone().multiplyScalar(bright);
    zen.lerp(grey.clone().multiplyScalar(0.9), cloud * 0.8); hor.lerp(grey, cloud * 0.75);
    const haze = Math.max(fog, precip * 0.65);
    hor.lerp(COL.fogGrey.clone().multiplyScalar(bright), haze * 0.85);
    if (F) { hor.addScalar(F * 0.45); zen.addScalar(F * 0.5); }
    const sunCol = COL.sunLow.clone().lerp(COL.sunHigh, smooth(0, 0.45, sinEl));

    const u = this.dome.material.uniforms;
    u.uZenith.value.copy(zen); u.uHorizon.value.copy(hor); u.uSunCol.value.copy(sunCol);
    u.uSunUp.value = smooth(-0.03, 0.03, sinEl);
    u.uSunDisc.value = u.uSunUp.value * (1 - cloud * 0.9) * (1 - fog);
    u.uMoon.value = (1 - day * 0.75) * (1 - cloud * 0.9) * (1 - fog) * smooth(-0.02, 0.03, moonEl) * (0.35 + 0.65 * illum);
    u.uStars.value = Math.pow(1 - day, 2) * (1 - cloud) * (1 - haze);
    u.uCloud.value = Math.min(1, cloud * 1.05); u.uCirrus.value = (1 - cloud) * 0.7 * (1 - haze);
    u.uDense.value = clamp01(cur.storm * 0.85 + precip * 0.55 + cloud * 0.15);
    u.uHaze.value = haze * 0.9; u.uFlash.value = F; u.uTime.value = this.time;
    const lit = COL.cloudDark.clone().lerp(COL.cloudLit, Math.min(1, bright * 1.05));
    lit.lerp(COL.twi, twi * 0.55 * (1 - cloud * 0.6)).lerp(COL.moon.clone().multiplyScalar(0.25), (1 - day) * illum * 0.4);
    u.uCloudLit.value.copy(lit);
    u.uCloudDark.value.copy(COL.cloudDark).multiplyScalar(0.4 + 0.6 * bright);
    this.cloudOff.x += Math.cos(cur.windDir) * (0.2 + cur.wind) * dt * 0.0025; this.cloudOff.y += Math.sin(cur.windDir) * (0.2 + cur.wind) * dt * 0.0025;
    this.dome.position.copy(ctx.camera.position);
    if (this.flatSky) this.scene.background.copy(hor).lerp(zen, 0.25);

    // shared surface uniforms (colours handed over in output/sRGB space, like three's fog colour)
    SU.uSunDirW.value.copy(this.sunDir);
    SU.uScatterC.value.copy(sunCol).convertLinearToSRGB();
    SU.uScatterK.value = 0.55 * u.uSunUp.value * (1 - cloud * 0.8) * (0.4 + 0.6 * (twi + haze * 0.5)) * rig.scatter;
    SU.uMist.value = clamp01(fog * 0.85 + precip * 0.15); SU.uMistBase.value = ctx.sea ?? 0;
    if (!this.lite) {
      SU.uSkyHorizon.value.copy(hor).convertLinearToSRGB(); SU.uSkyZenith.value.copy(zen).convertLinearToSRGB();
    }
    SU.uSpecK.value = u.uSunUp.value * (1 - cloud * 0.85);

    // lights: the sun by day, the moon by night, softened by cloud; shadows follow the player
    const LK = this.lite ? 0.62 : 1;           // no tone mapping on Low: scale lights to a similar look
    const sunI = 3.1 * LK * rig.sun * smooth(-0.02, 0.12, sinEl) * (1 - 0.8 * cloud);
    const moonI = 0.4 * LK * rig.moon * (0.25 + 0.75 * illum) * smooth(0, 0.1, moonEl) * (1 - 0.85 * cloud);
    const L = ctx.sun, useSun = sunI >= moonI, dir = (useSun ? this.sunDir : this.moonDir).clone();
    if (dir.y < 0.06) { dir.y = 0.06; dir.normalize(); }
    L.color.copy(useSun ? sunCol : COL.moon); L.intensity = useSun ? Math.max(sunI, 0.1 * (1 - day)) : Math.max(moonI, 0.1);
    const focus = ctx.focus;
    if (this.shadow && L.castShadow) {
      const [ms, ext] = this.shadow, texel = 2 * ext / ms;
      const right = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), up = dir.clone().cross(right);
      const px = focus.dot(right), py = focus.dot(up);
      L.target.position.copy(focus).addScaledVector(right, Math.round(px / texel) * texel - px).addScaledVector(up, Math.round(py / texel) * texel - py);
      L.shadow.intensity = useSun ? (1 - 0.88 * cloud) * smooth(0.0, 0.1, sinEl) * (1 - 0.6 * fog) : 0.55 * (1 - 0.9 * cloud) * illum;
    } else L.target.position.copy(focus);
    L.position.copy(L.target.position).addScaledVector(dir, 160);
    L.target.updateMatrixWorld();
    ctx.hemi.color.copy(COL.hemiNight).lerp(COL.hemiDay, day).lerp(grey.clone().addScalar(0.15), cloud * 0.4);
    ctx.hemi.groundColor.copy(COL.gNight).lerp(COL.gDay, day).lerp(COL.snow.clone().multiplyScalar(0.5 * bright), this.snow * 0.6);
    ctx.hemi.intensity = (lerp(1.25, 1.0, day) * (1 + 0.65 * cloud * day) + F * 3) * rig.ambient * (this.lite ? lerp(1.0, 0.9, day) : 1);
    if (ctx.renderer) {
      ctx.renderer.toneMapping = this.lite ? THREE.NoToneMapping : THREE.NeutralToneMapping;
      ctx.renderer.toneMappingExposure = (lerp(1.45, 1.0, day) + F * 0.4) * rig.exposure;
    }

    // fog closes in for sea fog, rain and especially snow
    const [n0, f0] = ctx.baseFog;
    let far = lerp(f0, 55, fog);
    far = lerp(far, Math.min(far, cur.snowFrac > 0.5 ? 75 : 150), precip);
    ctx.fog.color.copy(hor); ctx.fog.far = far; ctx.fog.near = Math.min(n0, far * 0.3) * (1 - 0.85 * fog);
    if (ctx.outside) ctx.outside.material.color.copy(COL.seaNight).lerp(COL.seaDay, day).lerp(grey.clone().multiplyScalar(0.55), cloud * 0.5);

    // street lamps and windows come on at dusk (and in dark storms); halos swell in fog and rain
    const lamps = clamp01((1 - smooth(0.2, 0.55, day) + 0.6 * cloud * precip * day) * rig.practical);
    this.updateLocalLights(day, rig.practical);
    if (this.mats) {
      const M = this.mats;
      M.walls.emissiveIntensity = M.wallsBrick.emissiveIntensity = 0.95 * (1 - smooth(0.25, 0.75, day)) + 0.25 * cloud * precip * day;
      M.lanterns.emissiveIntensity = 1.8 * lamps;
      if (M.sq) { for (const m of M.sq.windows) m.emissiveIntensity = M.walls.emissiveIntensity; M.sq.globes.emissiveIntensity = 1.6 * lamps; }
      M.pools.opacity = 0.5 * lamps * (1 + 0.6 * this.wet) * (1 - 0.5 * this.snow);
      M.pools.visible = lamps > 0.01;
      M.halos.opacity = 0.55 * lamps * (0.7 + 0.8 * haze); M.halos.size = 2.4 * (1 + haze * 0.9); M.halos.visible = lamps > 0.01 && !this.lite;
    }

    // precipitation and splashes
    const light = 0.2 + 0.8 * bright + F + lamps * 0.15;
    const cam = ctx.camera.position, wx = Math.cos(cur.windDir) * cur.wind * 6, wz = Math.sin(cur.windDir) * cur.wind * 6;
    const rainD = precip * (1 - cur.snowFrac);
    for (const [m, dens, col, wind] of [[this.rain, rainD, COL.rain, 1], [this.snowFx, precip * cur.snowFrac, COL.snow, 0.4], [this.splash, rainD * (1 - this.snow), COL.rain, 0]]) {
      const pu = m.material.uniforms;
      m.visible = dens > 0.01;
      pu.uDensity.value = dens; pu.uTime.value = this.time; pu.uCam.value.copy(cam); pu.uGround.value = ctx.ground ?? 0;
      pu.uWind.value.set(wx * wind, wz * wind); pu.uColor.value.copy(col).multiplyScalar(Math.min(1.2, light));
      pu.uScale.value = ctx.viewHeight * 0.5;
    }
    const wetV = smooth(0, 0.6, this.wet) * (1 - this.snow);
    for (const s of this.surfaces) {
      const snowV = smooth(0.02, 0.6, this.snow) * s.snowK, state = this.surfaceState(s.profile, wetV, this.snow);
      s.u.uSnow.value = snowV; s.u.uWet.value = state.wetness * s.wetK; s.u.uSurfaceWet.value = state.wetness;
    }
  }

  label() {
    const c = this.cal, cur = this.cur;
    if (!c) return "";
    const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][c.d.getUTCDay()], mo = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][c.month];
    const hh = Math.floor(c.clock), mm = Math.floor((c.clock - hh) * 60);
    return wd + " " + c.mday + " " + mo + " · " + String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0") + " · " + this.weatherName() + " · " + Math.round(cur.temp) + " °C";
  }
  weatherName() {
    const c = this.cur, night = this.sunDir.y < -0.05;
    if (c.precip > 0.12) {
      if (c.snowFrac > 0.5) return c.precip > 0.75 ? (c.wind > 0.6 ? "Blizzard" : "Heavy snow") : c.precip < 0.3 ? "Flurries" : "Snow";
      if (c.storm > 0.5) return "Thunderstorm";
      return c.precip > 0.7 ? "Heavy rain" : c.precip < 0.3 ? "Drizzle" : c.snowFrac > 0.2 ? "Sleet" : "Rain";
    }
    if (c.fog > 0.6) return "Fog";
    if (c.fog > 0.3) return "Mist";
    if (c.cloud > 0.7) return "Overcast";
    if (c.cloud > 0.4) return "Partly cloudy";
    return night ? "Clear night" : "Clear";
  }
  modeLabel() { return MODE_LABEL[this.saved.mode]; }
}
