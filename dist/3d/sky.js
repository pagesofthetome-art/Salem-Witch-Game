// Salem sky: a persistent day/night clock, real sun and moon positions for 42.5° N,
// and dynamic weather driven by Salem's monthly climate.
//
// - The clock starts at the real local time in Salem the first time the page opens, then runs
//   at SPEED× (one game day per real hour). It is saved in localStorage and keeps running while
//   the page is closed.
// - Weather is a deterministic function of game time: fronts arrive in 6-game-hour slots, chosen
//   with month-weighted odds and blended over 1.5 game hours. Reloading shows the same weather.
// - Snow cover and wet streets accumulate and melt/dry from the recent weather and temperature.
// Everything is cheap enough for phones: one sky-dome draw, one rain draw, one snow draw, and
// two extra multiply-adds in the ground/roof shaders.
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
const PRECIP = { low: [1200, 900], medium: [3000, 2200], high: [6000, 4000] };

function h32(a, b = 0) {
  let x = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((b + 0x632be5ab) | 0, 0xc2b2ae35);
  x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d); x ^= x >>> 12; x = Math.imul(x, 0x297a2d39); x ^= x >>> 15;
  return (x >>> 0) / 4294967296;
}
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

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
  zDay: C(0x4f86c0), zNight: C(0x070b16), hDay: C(0xc4d3dc), hNight: C(0x161e2c), twi: C(0xe8915a),
  grey: C(0x9aa3a9), fogGrey: C(0xa9b1b5), sunLow: C(0xff9a55), sunHigh: C(0xfff1dc), moon: C(0x8fa4d6),
  hemiDay: C(0xdfe8ee), hemiNight: C(0x50628a), gDay: C(0x5d5a4a), gNight: C(0x1d1b15),
  seaDay: C(0x45677f), seaNight: C(0x15202b), cloudDark: C(0x2a2f38), cloudLit: C(0xe9ecef), rain: C(0xb9c2cc), snow: C(0xf4f7fb)
};

const DOME_VS = `varying vec3 vDir;
void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.9999; }`;
const DOME_FS = `uniform vec3 uZenith, uHorizon, uSunDir, uSunCol, uMoonDir, uCloudCol;
uniform float uSunDisc, uMoon, uStars, uCloud; uniform vec2 uCloudOff;
varying vec3 vDir;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){
  vec3 d = normalize(vDir); float h = clamp(d.y, 0.0, 1.0);
  vec3 col = mix(uHorizon, uZenith, pow(h, 0.55));
  float s = max(dot(d, uSunDir), 0.0);
  col += uSunCol * (pow(s, 6.0) * 0.22 + pow(s, 160.0) * 0.7) * uSunDisc;
  col = mix(col, uSunCol * 1.5 + 0.35, smoothstep(0.9993, 0.9996, s) * uSunDisc);
  col = mix(col, vec3(0.86, 0.89, 0.96), smoothstep(0.99945, 0.99972, dot(d, uMoonDir)) * uMoon);
  if (uStars > 0.01) { vec3 g = floor(d * 260.0); col += step(0.9975, hash(g.xy + g.z * 17.13)) * uStars * smoothstep(0.0, 0.2, d.y) * 0.9; }
#if OCT > 0
  if (uCloud > 0.03 && d.y > 0.0) {
    vec2 uv = d.xz / (d.y + 0.12) * 1.3 + uCloudOff;
    float n = noise(uv) * 0.6 + noise(uv * 2.3 + 3.1) * 0.4;
  #if OCT > 2
    n = n * 0.82 + noise(uv * 5.3 + 7.7) * 0.18;
  #endif
    float cov = smoothstep(1.02 - uCloud, 1.32 - uCloud, n) * smoothstep(0.0, 0.16, d.y);
    col = mix(col, uCloudCol * (0.82 + 0.3 * n), cov * 0.93);
  }
#else
  col = mix(col, uCloudCol, uCloud * 0.75 * smoothstep(0.0, 0.3, d.y));
#endif
  col = mix(col, uHorizon, smoothstep(0.06, -0.02, d.y));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

// Precipitation: one draw each. Particles live in a box that wraps around the camera, moved
// entirely on the GPU, so the CPU cost is a few uniforms per frame.
const PRECIP_VS = `attribute vec4 seed; attribute float tail;
uniform vec3 uCam; uniform float uTime, uBox, uHeight, uSpeed, uLen, uDensity, uSway, uSize, uScale; uniform vec2 uWind;
varying float vA;
void main(){
  if (seed.w > uDensity) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vA = 0.0; return; }
  vec3 vel = vec3(uWind.x, -uSpeed, uWind.y);
  vec3 p = vec3(seed.x * uBox, seed.y * uHeight, seed.z * uBox) + vel * uTime;
  p.x += sin(uTime * 0.9 + seed.y * 40.0) * uSway; p.z += cos(uTime * 0.7 + seed.x * 40.0) * uSway;
  p.xz = mod(p.xz - uCam.xz, uBox) - uBox * 0.5 + uCam.xz;
  p.y = mod(p.y - uCam.y + uHeight * 0.35, uHeight) + uCam.y - uHeight * 0.35;
  p -= normalize(vel) * uLen * tail;
  vec4 mv = viewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = min(uSize * uScale / max(-mv.z, 0.5), uScale * 0.012);
  vA = (1.0 - smoothstep(uBox * 0.28, uBox * 0.5, length(p.xz - uCam.xz))) * (1.0 - 0.85 * tail);
}`;
const RAIN_FS = `uniform vec3 uColor; uniform float uOpacity; varying float vA;
void main(){ gl_FragColor = vec4(uColor, vA * uOpacity); }`;
const SNOW_FS = `uniform vec3 uColor; uniform float uOpacity; varying float vA;
void main(){ float r = length(gl_PointCoord - 0.5); gl_FragColor = vec4(uColor, vA * uOpacity * smoothstep(0.5, 0.15, r)); }`;

function precipMesh(count, lines, fs) {
  const per = lines ? 2 : 1, n = count * per;
  const seed = new Float32Array(n * 4), tail = new Float32Array(n);
  for (let i = 0; i < count; i++) {
    const s = [Math.random(), Math.random(), Math.random(), (i + 0.5) / count];
    for (let k = 0; k < per; k++) { seed.set(s, (i * per + k) * 4); tail[i * per + k] = k; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute("seed", new THREE.BufferAttribute(seed, 4));
  g.setAttribute("tail", new THREE.BufferAttribute(tail, 1));
  const uniforms = {
    uCam: { value: new THREE.Vector3() }, uTime: { value: 0 }, uBox: { value: lines ? 34 : 28 }, uHeight: { value: lines ? 20 : 16 },
    uSpeed: { value: lines ? 9 : 1.1 }, uLen: { value: lines ? 0.55 : 0 }, uDensity: { value: 0 }, uSway: { value: lines ? 0 : 0.5 },
    uSize: { value: 0.09 }, uScale: { value: 500 }, uWind: { value: new THREE.Vector2() }, uColor: { value: new THREE.Color() }, uOpacity: { value: lines ? 0.42 : 0.9 }
  };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: PRECIP_VS, fragmentShader: fs, transparent: true, depthWrite: false, fog: false });
  const m = lines ? new THREE.LineSegments(g, mat) : new THREE.Points(g, mat);
  m.frustumCulled = false; m.renderOrder = 2; m.visible = false;
  return m;
}

export class Sky {
  constructor(scene, quality) {
    this.scene = scene;
    this.sunDir = new THREE.Vector3(); this.moonDir = new THREE.Vector3();
    this.cur = { cloud: .1, precip: 0, fog: 0, wind: .2, storm: 0, snowFrac: 0, windDir: 0 };
    this.snow = 0; this.wet = 0; this.flash = 0; this.flashQueue = []; this.cloudOff = new THREE.Vector2();
    this.time = 0; this.surfaces = [];
    this.load();
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 12), new THREE.ShaderMaterial({
      uniforms: {
        uZenith: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uSunDir: { value: this.sunDir }, uSunCol: { value: new THREE.Color() },
        uMoonDir: { value: this.moonDir }, uCloudCol: { value: new THREE.Color() }, uSunDisc: { value: 1 }, uMoon: { value: 0 }, uStars: { value: 0 },
        uCloud: { value: 0 }, uCloudOff: { value: this.cloudOff }
      },
      defines: { OCT: 3 }, vertexShader: DOME_VS, fragmentShader: DOME_FS, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false
    }));
    this.dome.renderOrder = -1; this.dome.frustumCulled = false;
    scene.add(this.dome);
    this.setQuality(quality);
    // Seed snow cover and wet streets from the last three game days of weather.
    const t = this.now();
    for (let k = 72; k > 0; k--) this.accumulate(this.target(t - k), t - k, 1);
    Object.assign(this.cur, this.forced(t));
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
    const [rain, snow] = PRECIP[q] || PRECIP.low;
    for (const m of [this.rain, this.snowFx]) if (m) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); }
    this.rain = precipMesh(rain, true, RAIN_FS); this.snowFx = precipMesh(snow, false, SNOW_FS);
    this.scene.add(this.rain, this.snowFx);
    this.dome.material.defines.OCT = q === "medium" ? 2 : 3; this.dome.material.needsUpdate = true;
    this.flatSky = q === "low";                // Low: no dome pass, just a flat sky colour (the D3D8-class floor)
    this.dome.visible = !this.flatSky; this.scene.background = this.flatSky ? new THREE.Color() : null;
  }

  // Ground, road, roof and tree materials get two uniforms: snow cover (mix toward white) and
  // wetness (darken). Walls keep their window glow untouched.
  attach(mats) {
    const add = (mat, snowK, wetK) => {
      const u = { uSnow: { value: 0 }, uWet: { value: 0 } };
      mat.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.fragmentShader = "uniform float uSnow; uniform float uWet;\n" + sh.fragmentShader.replace("#include <color_fragment>",
          "#include <color_fragment>\n  diffuseColor.rgb *= 1.0 - uWet;\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.89, 0.93), uSnow);");
      };
      mat.needsUpdate = true;
      this.surfaces.push({ u, snowK, wetK });
    };
    add(mats.terrain, 0.95, 0.16); add(mats.ground, 0.55, 0.36); add(mats.roofs, 0.9, 0.22); add(mats.trees, 0.45, 0.1);
    this.mats = mats;
  }

  cycleMode() { const i = MODES.indexOf(this.saved.mode); this.saved.mode = MODES[(i + 1) % MODES.length]; this.save(); return this.saved.mode; }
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
  // Automatic weather at game time t (blended across front changes).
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
    return { ...L, precip: m === "snow" ? 0.7 : L.precip, windDir: auto.windDir, temp: m === "snow" ? Math.min(auto.temp, -2) : Math.max(auto.temp, m === "rain" || m === "storm" ? 3 : auto.temp), snowFrac: m === "snow" ? 1 : 0 };
  }

  accumulate(p, t, dtH) {
    const c = calendar(t, this.saved.year), sinEl = skyDir(c.doy, c.clock, c.dst, this.sunDir);
    const day = smooth(-0.05, 0.3, sinEl), T = p.temp;
    this.snow = clamp01(this.snow + (p.precip * p.snowFrac * 0.35 - Math.max(0, T) * 0.035 - p.precip * (1 - p.snowFrac) * 0.08 - day * (1 - p.cloud) * 0.01) * dtH);
    this.wet = clamp01(this.wet + (p.precip * (1 - p.snowFrac) * 1.4 - 0.07 - 0.15 * day * (1 - p.cloud) - Math.max(0, T) * 0.004 + (T > 0 ? this.snow * 0.05 : 0)) * dtH);
  }

  // Per frame: advance the weather and apply it to lights, fog, sky, particles and surfaces.
  update(dt, ctx) {
    const t = this.now(), c = calendar(t, this.saved.year);
    this.cal = c; this.time = (this.time + dt) % 600;
    const tgt = this.forced(t), cur = this.cur, rate = Math.min(1, dt * (this.saved.mode === "auto" ? 0.5 : 0.25));
    for (const k of ["cloud", "precip", "fog", "wind", "storm", "snowFrac", "temp"]) cur[k] = cur[k] == null ? tgt[k] : lerp(cur[k], tgt[k], rate);
    let dd = tgt.windDir - cur.windDir; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); cur.windDir += dd * rate;
    this.accumulate(cur, t, dt * SPEED / 3600);

    const sinEl = skyDir(c.doy, c.clock, c.dst, this.sunDir);
    const jd = c.d.getTime() / 864e5 + 2440587.5, phase = (((jd - 2451550.1) / 29.530588) % 1 + 1) % 1;
    this.phase = phase;
    const moonEl = skyDir((c.doy + phase * 365) % 365, (c.clock - phase * 24.84 + 48) % 24, c.dst, this.moonDir);
    const illum = (1 - Math.cos(2 * Math.PI * phase)) / 2;
    const day = smooth(-0.1, 0.16, sinEl), twi = Math.max(0, 1 - Math.abs(Math.asin(sinEl) * 57.3 + 1) / 9);
    const cloud = cur.cloud, fog = cur.fog, bright = 0.1 + 0.9 * day;

    // lightning: a few quick pulses at random while a warm storm is overhead
    if (cur.storm > 0.3 && cur.snowFrac < 0.5 && Math.random() < dt * 0.07 * cur.storm) this.flashQueue.push(0, 0.12, 0.3 + Math.random() * 0.3);
    if (this.flashQueue.length && (this.flashQueue[0] -= dt) <= 0) { this.flashQueue.shift(); this.flash = 0.6 + Math.random() * 0.4; }
    this.flash = Math.max(0, this.flash - dt * 6);
    const F = this.flash;

    const zen = COL.zNight.clone().lerp(COL.zDay, day), hor = COL.hNight.clone().lerp(COL.hDay, day);
    hor.lerp(COL.twi, twi * 0.75 * (1 - cloud)); zen.lerp(COL.twi, twi * 0.15 * (1 - cloud));
    const grey = COL.grey.clone().multiplyScalar(bright);
    zen.lerp(grey.clone().multiplyScalar(0.92), cloud * 0.85); hor.lerp(grey, cloud * 0.8);
    const wet = Math.max(fog, cur.precip * 0.7);
    hor.lerp(COL.fogGrey.clone().multiplyScalar(bright), wet * 0.85); zen.lerp(COL.fogGrey.clone().multiplyScalar(bright * 0.95), fog * 0.9);
    if (F) { hor.addScalar(F * 0.5); zen.addScalar(F * 0.6); }

    const u = this.dome.material.uniforms;
    u.uZenith.value.copy(zen); u.uHorizon.value.copy(hor);
    u.uSunCol.value.copy(COL.sunLow).lerp(COL.sunHigh, smooth(0, 0.45, sinEl));
    u.uSunDisc.value = smooth(-0.03, 0.02, sinEl) * (1 - cloud) * (1 - fog);
    u.uMoon.value = (1 - day * 0.75) * (1 - cloud) * (1 - fog) * smooth(-0.02, 0.03, moonEl) * (0.35 + 0.65 * illum);
    u.uStars.value = Math.pow(1 - day, 2) * (1 - cloud) * (1 - fog);
    u.uCloud.value = cloud;
    u.uCloudCol.value.copy(COL.cloudDark).lerp(COL.cloudLit, bright * (1 - 0.35 * cur.precip)).lerp(COL.twi, twi * 0.35);
    if (F) u.uCloudCol.value.addScalar(F * 0.6);
    this.cloudOff.x += Math.cos(cur.windDir) * cur.wind * dt * 0.006; this.cloudOff.y += Math.sin(cur.windDir) * cur.wind * dt * 0.006;
    this.dome.position.copy(ctx.camera.position);
    if (this.flatSky) this.scene.background.copy(hor).lerp(zen, 0.25);

    // lights: the sun by day, the moon by night, softened by cloud
    const sunI = 2.0 * smooth(-0.02, 0.12, sinEl) * (1 - 0.78 * cloud);
    const moonI = 0.45 * (0.25 + 0.75 * illum) * smooth(0, 0.1, moonEl) * (1 - 0.85 * cloud);
    const L = ctx.sun;
    if (sunI >= moonI) { L.position.copy(this.sunDir); L.color.copy(u.uSunCol.value); L.intensity = Math.max(sunI, 0.12 * (1 - day)); }
    else { L.position.copy(this.moonDir); L.color.copy(COL.moon); L.intensity = Math.max(moonI, 0.12); }
    if (L.position.y < 0.05) L.position.y = 0.05;
    ctx.hemi.color.copy(COL.hemiNight).lerp(COL.hemiDay, day).lerp(grey.clone().addScalar(0.15), cloud * 0.4);
    ctx.hemi.groundColor.copy(COL.gNight).lerp(COL.gDay, day);
    ctx.hemi.intensity = lerp(0.85, 1.6, day) * (1 + 0.18 * cloud * day) + F * 3;

    // fog closes in for sea fog, rain and especially snow
    const [n0, f0] = ctx.baseFog;
    let far = lerp(f0, 55, fog);
    far = lerp(far, Math.min(far, cur.snowFrac > 0.5 ? 75 : 150), cur.precip);
    ctx.fog.color.copy(hor); ctx.fog.far = far; ctx.fog.near = Math.min(n0, far * 0.3) * (1 - 0.85 * fog);
    if (ctx.outside) ctx.outside.material.color.copy(COL.seaNight).lerp(COL.seaDay, day).lerp(grey.clone().multiplyScalar(0.55), cloud * 0.5);
    if (this.mats) this.mats.walls.emissiveIntensity = 0.95 * (1 - smooth(0.25, 0.75, day)) + 0.2 * cloud * cur.precip * day;

    // precipitation
    const light = 0.2 + 0.8 * bright + F;
    const cam = ctx.camera.position, wx = Math.cos(cur.windDir) * cur.wind * 6, wz = Math.sin(cur.windDir) * cur.wind * 6;
    for (const [m, dens, col, wind] of [[this.rain, cur.precip * (1 - cur.snowFrac), COL.rain, 1], [this.snowFx, cur.precip * cur.snowFrac, COL.snow, 0.4]]) {
      const pu = m.material.uniforms;
      m.visible = dens > 0.01;
      pu.uDensity.value = dens; pu.uTime.value = this.time; pu.uCam.value.copy(cam);
      pu.uWind.value.set(wx * wind, wz * wind); pu.uColor.value.copy(col).multiplyScalar(Math.min(1.2, light));
      pu.uScale.value = ctx.viewHeight * 0.5;
    }
    for (const s of this.surfaces) { s.u.uSnow.value = smooth(0.02, 0.6, this.snow) * s.snowK; s.u.uWet.value = smooth(0, 0.6, this.wet) * s.wetK * (1 - this.snow); }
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
