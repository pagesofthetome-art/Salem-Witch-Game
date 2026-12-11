// Salem 3D — modular player and ambient sidewalk-character system.
import * as THREE from "three";
import { GLTFLoader } from "./vendor/addons/loaders/GLTFLoader.js";
import * as SkeletonUtils from "./vendor/addons/utils/SkeletonUtils.js";
import { applyCharacterMaterials } from "./character-materials.js";

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;
const wrapAngle = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
const pointKey = (p) => `${Math.round(p[0] * 2) / 2},${Math.round(p[1] * 2) / 2}`;

function hash32(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  h += h << 13; h ^= h >>> 7; h += h << 3; h ^= h >>> 17; h += h << 5;
  return h >>> 0;
}
function rngFor(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function inRing(ring, x, z) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}

const NPC_PALETTES = [
  { body: "A", main: 0x283444, joints: 0x1a2029, walkClip: "Walk_Loop" },
  { body: "B", main: 0x623134, joints: 0x281b1c, walkClip: "Walk_Formal_Loop" },
  { body: "A", main: 0x3b4437, joints: 0x222620, walkClip: "Walk_Loop" },
  { body: "B", main: 0x7d654d, joints: 0x302720, walkClip: "Walk_Loop" },
  { body: "A", main: 0x44474e, joints: 0x24262b, walkClip: "Walk_Formal_Loop" },
  { body: "B", main: 0x2f433b, joints: 0x1c2622, walkClip: "Walk_Formal_Loop" },
  { body: "A", main: 0x4c3b32, joints: 0x261e1a, walkClip: "Walk_Loop" },
  { body: "B", main: 0x343b48, joints: 0x1f232b, walkClip: "Walk_Loop" }
];
const PLAYER_PALETTE = { body: "A", main: 0x343943, joints: 0x24262b, walkClip: "Walk_Loop" };

export function createCharacterSystem(ctx) {
  const { scene, avatar, state, setStatus, heightAt, surfaceLift, waterAt, insideBuilding, pushOut, cellIndex, cellKey } = ctx;
  const loader = new GLTFLoader();
  const fallbackParts = [...avatar.children];
  const npcGroup = new THREE.Group(); npcGroup.name = "salem-ambient-characters";
  const npcs = [];
  const usedSlots = new Set();
  const devMode = new URLSearchParams(location.search).has("dev") && !ctx.mobile;
  let baseGltf = null, customGltf = null, playerInst = null, playerYaw = 0;
  let routeCatalog = [], routeCatalogSignature = "", spawnClock = 0;

  function registerMaterials(materials) {
    for (const material of materials) state.sky?.register(material, 0, 0.12);
  }
  function disposeInstance(inst) {
    if (!inst) return;
    inst.root.parent?.remove(inst.root);
    for (const material of inst.materials) {
      state.sky?.unregister(material);
      material.dispose();
    }
    // SkeletonUtils clones share immutable source geometry; do not dispose it.
  }
  function setFallbackVisible(visible) { for (const mesh of fallbackParts) mesh.visible = visible; }

  function findClip(clips, pattern, fallback = null) {
    return clips.find((clip) => pattern.test(clip.name)) || fallback || clips[0] || null;
  }
  function instantiate(gltf, palette, seed, custom = false) {
    const clone = SkeletonUtils.clone(gltf.scene);
    const root = new THREE.Group(); root.add(clone);
    const random = rngFor(seed);
    const base = palette?.body === "B" ? [0.89, 0.93, 0.9] : [1, 1, 1];
    const bodyWidth = custom ? 1 : lerp(0.94, 1.07, random());
    const bodyHeight = custom ? 1 : lerp(0.94, 1.08, random());
    if (custom) {
      clone.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(clone), h = box.max.y - box.min.y;
      if (h > 0.05 && (h < 1.2 || h > 2.3)) clone.scale.multiplyScalar(1.76 / h);
      clone.updateMatrixWorld(true);
      clone.position.y -= new THREE.Box3().setFromObject(clone).min.y;
    } else {
      clone.scale.set(base[0] * bodyWidth, base[1] * bodyHeight, base[2] * bodyWidth);
    }
    clone.traverse((node) => { if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; } });
    const materials = applyCharacterMaterials(THREE, clone, palette, { quality: state.quality, defaultRole: "main" });
    registerMaterials(materials);

    const clips = gltf.animations?.length ? gltf.animations : (baseGltf?.animations || []);
    const idleClip = findClip(clips, /idle/i);
    const formal = palette?.walkClip === "Walk_Formal_Loop";
    const walkClip = findClip(clips, formal ? /walk_formal/i : /^walk_loop$/i, findClip(clips, /walk/i));
    const jogClip = findClip(clips, /jog|run|sprint/i, walkClip);
    const mixer = new THREE.AnimationMixer(clone);
    const actions = {
      idle: idleClip ? mixer.clipAction(idleClip) : null,
      walk: walkClip ? mixer.clipAction(walkClip) : null,
      jog: jogClip ? mixer.clipAction(jogClip) : null
    };
    for (const [name, action] of Object.entries(actions)) {
      if (!action) continue;
      action.enabled = true; action.setLoop(THREE.LoopRepeat, Infinity);
      action.setEffectiveWeight(name === "idle" ? 1 : 0); action.play();
      const clip = name === "idle" ? idleClip : name === "walk" ? walkClip : jogClip;
      if (clip?.duration) action.time = random() * clip.duration;
    }
    const headBone = clone.getObjectByName("Head") || clone.getObjectByName("mixamorig:Head") || null;
    const headBaseY = headBone?.rotation.y || 0;
    return { root, clone, mixer, actions, headBone, headBaseY, materials, gaitRate: lerp(0.86, 1.18, random()), palette };
  }

  function updateAnimation(inst, speed, gazeYaw, dt) {
    if (!inst) return;
    const { actions, mixer } = inst;
    const walk = clamp(speed / 1.0, 0, 1), jog = clamp((speed - 1.55) / 0.9, 0, 1);
    const weights = { idle: 1 - walk, walk: walk * (1 - jog), jog };
    const smooth = 1 - Math.exp(-9 * dt);
    for (const [key, action] of Object.entries(actions)) {
      if (!action) continue;
      action.setEffectiveWeight(lerp(action.getEffectiveWeight(), weights[key], smooth));
      action.setEffectiveTimeScale(key === "idle" ? inst.gaitRate : clamp(speed / (key === "jog" ? 2.6 : 1.25) * inst.gaitRate, 0.55, 1.45));
    }
    mixer.update(dt);
    if (inst.headBone) inst.headBone.rotation.y = inst.headBaseY + clamp(gazeYaw, -0.44, 0.44) * 0.7;
  }

  function rebuildPlayer() {
    if (playerInst) disposeInstance(playerInst);
    const model = customGltf || baseGltf;
    if (!model) { setFallbackVisible(true); return; }
    playerInst = instantiate(model, PLAYER_PALETTE, hash32("salem-player"), Boolean(customGltf));
    playerInst.root.name = "salem-player-character";
    avatar.add(playerInst.root);
    setFallbackVisible(false);
  }

  function desiredNpcCount() { return state.quality === "low" ? 10 : state.quality === "medium" ? 16 : state.quality === "epic" ? 40 : 22; }
  function loadedCellAt(x, z) { return state.cells.get(cellKey(cellIndex(x), cellIndex(z))) || null; }
  function inSquarePlaza(cell, x, z) {
    if (!cell?.extraPaved?.length) return false;
    const circles = cell.extraPaved.filter((p) => p.circle && p.lift >= 0.39);
    if (!circles.length) return false;
    for (const p of cell.extraPaved) {
      if (p.lift < 0.39) continue;
      if (p.circle && Math.hypot(x - p.circle[0], z - p.circle[1]) <= p.circle[2] - 0.15) return true;
      if (p.ring && circles.some((c) => Math.hypot(x - c.circle[0], z - c.circle[1]) < 30) && inRing(p.ring, x, z)) return true;
    }
    return false;
  }
  function onVisibleSidewalkSlab(cell, x, z) {
    // RoadIndex's sidewalk band can extend farther than the slab around junctions.
    // Require a 0.30 m inset from both the curb and the outside edge of the slab.
    for (const road of cell.roads || []) {
      const pts = road.pts || [];
      for (let i = 0; i + 1 < pts.length; i++) {
        const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1;
        const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l2, 0, 1);
        const px = a[0] + dx * t, pz = a[1] + dz * t, vx = x - px, vz = z - pz;
        const d = Math.hypot(vx, vz), sideWidth = (-dz * vx + dx * vz) > 0 ? road.sideR : road.sideL;
        const curb = road.width * 0.5;
        if (sideWidth > 0.6 && d >= curb + 0.30 && d <= curb + sideWidth - 0.30) return true;
      }
    }
    return false;
  }
  function clearOfPedestrianObstacles(x, z) {
    // Player/NPC body radius (~0.36 m) plus the requested 0.60 m buffer.
    const clearance = 0.96, gx = cellIndex(x), gy = cellIndex(z);
    for (let ox = -1; ox <= 1; ox++) for (let oz = -1; oz <= 1; oz++) {
      const cell = state.cells.get(cellKey(gx + ox, gy + oz));
      if (!cell?.trees) continue;
      for (const [tx, tz] of cell.trees) if (Math.hypot(x - tx, z - tz) < clearance) return false;
    }
    return true;
  }
  function walkSurfaceAt(x, z, checkBuilding = false) {
    const cell = loadedCellAt(x, z);
    if (!cell?.index || !state.data.boundary.contains(x, z) || waterAt(x, z)) return false;
    const h = heightAt(x, z);
    if (h <= state.data.sea + 0.35) return false;
    const roadKind = cell.index.at(x, z);
    const sidewalk = roadKind === 1 && onVisibleSidewalkSlab(cell, x, z);
    const plaza = roadKind !== 2 && inSquarePlaza(cell, x, z);
    const paved = sidewalk || plaza;
    return paved && clearOfPedestrianObstacles(x, z) && (!checkBuilding || !insideBuilding(x, z, h));
  }

  function routeRunsForCell(cell) {
    const found = [];
    // A short circular promenade gives the plaza its own lawful route; it is
    // deliberately inside the square's marked paving rather than the road.
    for (const paved of cell.extraPaved || []) {
      if (!paved.circle || paved.lift < 0.39) continue;
      const [cx, cz, radius] = paved.circle, r = Math.min(8.8, radius - 1.8), pts = [];
      if (r <= 2) continue;
      const segments = Math.ceil(2 * Math.PI * r / 0.75);
      for (let i = 0; i <= segments; i++) {
        const a = i / segments * Math.PI * 2;
        pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]);
      }
      if (pts.every((p) => walkSurfaceAt(p[0], p[1]))) {
        found.push({ id: `${cell.gx},${cell.gy}|square-plaza|${pointKey([cx, cz])}|${r.toFixed(1)}`, pts });
      }
    }
    for (const road of cell.roads || []) {
      if (!road.pts || road.pts.length < 2) continue;
      const roadId = String(road.id ?? `${pointKey(road.pts[0])}:${pointKey(road.pts.at(-1))}`);
      for (const side of [-1, 1]) {
        const sideWidth = side > 0 ? (road.sideR || 1.3) : (road.sideL || 1.3);
        if (sideWidth < 0.6) continue;
        const offset = (road.width || 7.2) * 0.5 + sideWidth * 0.5;
        const edge = road.pts.map((point, i) => {
          const prev = road.pts[Math.max(0, i - 1)], next = road.pts[Math.min(road.pts.length - 1, i + 1)];
          const dx = next[0] - prev[0], dz = next[1] - prev[1], length = Math.hypot(dx, dz) || 1;
          return [point[0] - dz / length * offset * side, point[1] + dx / length * offset * side];
        });
        let run = [];
        const flush = () => {
          if (run.length >= 4) {
            const first = run[0], last = run[run.length - 1];
            const id = `${cell.gx},${cell.gy}|${roadId}|${side}|${pointKey(first)}>${pointKey(last)}`;
            found.push({ id, pts: run });
          }
          run = [];
        };
        for (let i = 0; i < edge.length - 1; i++) {
          const a = edge[i], b = edge[i + 1], length = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const steps = Math.max(1, Math.ceil(length / 0.8));
          for (let j = 0; j <= steps; j++) {
            if (i > 0 && j === 0) continue;
            const t = j / steps, p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
            if (walkSurfaceAt(p[0], p[1])) {
              const tail = run.at(-1);
              if (!tail || Math.hypot(p[0] - tail[0], p[1] - tail[1]) > 0.05) run.push(p);
            } else flush();
          }
        }
        flush();
      }
    }
    return found;
  }

  function routeSlots(route) {
    const cum = [0];
    for (let i = 1; i < route.pts.length; i++) cum.push(cum[i - 1] + Math.hypot(route.pts[i][0] - route.pts[i - 1][0], route.pts[i][1] - route.pts[i - 1][1]));
    const length = cum.at(-1);
    if (length < 3.5) return [];
    const count = Math.max(1, Math.floor(length / 15));
    const slots = [];
    for (let slot = 0; slot < count; slot++) {
      const seedKey = `${route.id}|slot:${slot}`;
      const random = rngFor(hash32(seedKey));
      const target = clamp((slot + 0.5 + (random() - 0.5) * 0.35) / count, 0.08, 0.92) * length;
      let i = 1; while (i < cum.length - 1 && cum[i] < target) i++;
      const span = cum[i] - cum[i - 1] || 1, t = (target - cum[i - 1]) / span;
      const x = lerp(route.pts[i - 1][0], route.pts[i][0], t), z = lerp(route.pts[i - 1][1], route.pts[i][1], t);
      if (!walkSurfaceAt(x, z, true)) continue;
      slots.push({ key: seedKey, route, x, z, direction: random() < 0.5 ? -1 : 1, startIndex: i });
    }
    return slots;
  }

  function getRouteCatalog() {
    const cells = [...state.cells.values()].sort((a, b) => a.gx - b.gx || a.gy - b.gy);
    const signature = cells.map((c) => `${c.gx},${c.gy}`).join(";");
    if (signature === routeCatalogSignature) return routeCatalog;
    routeCatalogSignature = signature;
    routeCatalog = [];
    for (const cell of cells) for (const route of routeRunsForCell(cell)) routeCatalog.push(...routeSlots(route));
    routeCatalog.sort((a, b) => a.key.localeCompare(b.key));
    return routeCatalog;
  }

  function spawnNpc(minDist, maxDist) {
    const px = state.player.x, pz = state.player.z;
    const candidates = getRouteCatalog().filter((slot) => !usedSlots.has(slot.key))
      .map((slot) => ({ slot, distance: Math.hypot(slot.x - px, slot.z - pz) }))
      .filter(({ distance }) => distance >= minDist && distance <= maxDist);
    if (!candidates.length) return false;
    const playerCell = `${Math.floor(px / 256)},${Math.floor(pz / 256)}`;
    candidates.sort((a, b) => {
      const sa = hash32(`${playerCell}|${a.slot.key}`), sb = hash32(`${playerCell}|${b.slot.key}`);
      const scoreA = Math.abs(a.distance - (minDist + maxDist) * 0.5) + (sa / 4294967295) * 5;
      const scoreB = Math.abs(b.distance - (minDist + maxDist) * 0.5) + (sb / 4294967295) * 5;
      return scoreA - scoreB;
    });
    const slot = candidates[0].slot, random = rngFor(hash32(slot.key));
    const pal = NPC_PALETTES[Math.floor(random() * NPC_PALETTES.length)];
    const inst = instantiate(baseGltf, pal, hash32(slot.key), false);
    const dir = slot.direction;
    const initialTarget = slot.route.pts[clamp(slot.startIndex + dir, 0, slot.route.pts.length - 1)];
    const yaw = Math.atan2(-(initialTarget[0] - slot.x), -(initialTarget[1] - slot.z));
    const npc = {
      key: slot.key, seed: hash32(slot.key), inst, x: slot.x, z: slot.z,
      y: heightAt(slot.x, slot.z) + surfaceLift(slot.x, slot.z), yaw,
      vx: 0, vz: 0, speed: 0, route: slot.route, wp: clamp(slot.startIndex + dir, 0, slot.route.pts.length - 1), dir,
      baseSpeed: lerp(0.78, 1.3, random()), pauseTimer: random() * 1.4,
      nextPause: lerp(13, 38, random()),
      pauseLength: lerp(1.2, 4.3, random()), turnRate: lerp(4.6, 8.2, random()),
      gazeBias: lerp(0.2, 0.85, random()), random
    };
    inst.root.position.set(npc.x, npc.y, npc.z); inst.root.rotation.y = npc.yaw + Math.PI;
    npcGroup.add(inst.root); npcs.push(npc); usedSlots.add(slot.key);
    return true;
  }

  function removeNpc(index) {
    const [npc] = npcs.splice(index, 1);
    if (!npc) return;
    usedSlots.delete(npc.key); disposeInstance(npc.inst);
  }

  function updateNpcs(dt) {
    if (!state.ready || !baseGltf || !state.cells.size) return;
    if (!npcGroup.parent) scene.add(npcGroup);
    const target = desiredNpcCount();
    spawnClock -= dt;
    if (spawnClock <= 0) {
      spawnClock = 0.24;
      if (npcs.length < target) spawnNpc(npcs.length < 5 ? 9 : 18, 82);
      else if (npcs.length > target) removeNpc(npcs.length - 1);
    }
    const px = state.player.x, pz = state.player.z;
    for (let npcIndex = 0; npcIndex < npcs.length; npcIndex++) {
      const npc = npcs[npcIndex];
      const distPlayer = Math.hypot(npc.x - px, npc.z - pz);
      if (distPlayer > 112) {
        removeNpc(npcIndex--);
        spawnNpc(24, 80);
        continue;
      }
      if (npc.pauseTimer > 0) npc.pauseTimer -= dt;
      else if ((npc.nextPause -= dt) <= 0) { npc.pauseTimer = npc.pauseLength; npc.nextPause = 16 + npc.random() * 28; }

      let dx = 0, dz = 0;
      if (npc.pauseTimer <= 0) {
        let targetPoint = npc.route.pts[npc.wp];
        if (Math.hypot(targetPoint[0] - npc.x, targetPoint[1] - npc.z) < 1.05) {
          let next = npc.wp + npc.dir;
          if (next < 0 || next >= npc.route.pts.length) { npc.dir *= -1; next = clamp(npc.wp + npc.dir, 0, npc.route.pts.length - 1); npc.pauseTimer = 0.4; }
          npc.wp = next; targetPoint = npc.route.pts[npc.wp];
        }
        dx = targetPoint[0] - npc.x; dz = targetPoint[1] - npc.z;
        const length = Math.hypot(dx, dz) || 1; dx /= length; dz /= length;
        const grade = heightAt(npc.x + dx, npc.z + dz) - heightAt(npc.x, npc.z);
        const speed = npc.baseSpeed * clamp(Math.exp(-2.8 * Math.abs(grade + 0.04)), 0.45, 1.08);
        dx *= speed; dz *= speed;
      }
      const blend = 1 - Math.exp(-5.8 * dt);
      npc.vx += (dx - npc.vx) * blend; npc.vz += (dz - npc.vz) * blend;
      const oldX = npc.x, oldZ = npc.z, candidate = { x: npc.x + npc.vx * dt, z: npc.z + npc.vz * dt };
      pushOut(candidate); pushOut(candidate);
      if (walkSurfaceAt(candidate.x, candidate.z)) {
        const ny = heightAt(candidate.x, candidate.z) + surfaceLift(candidate.x, candidate.z);
        if (Math.abs(ny - npc.y) < 1.2) { npc.x = candidate.x; npc.z = candidate.z; npc.y += (ny - npc.y) * Math.min(1, dt * 12); }
        else { npc.vx = npc.vz = 0; }
      } else { npc.vx = npc.vz = 0; npc.pauseTimer = Math.max(npc.pauseTimer, 0.25); }
      const movedX = npc.x - oldX, movedZ = npc.z - oldZ;
      const actualSpeed = Math.hypot(movedX, movedZ) / Math.max(dt, 0.001);
      npc.speed = lerp(npc.speed, actualSpeed, Math.min(1, dt * 10));
      if (actualSpeed > 0.06) {
        const desiredYaw = Math.atan2(-movedX, -movedZ);
        npc.yaw = wrapAngle(npc.yaw + wrapAngle(desiredYaw - npc.yaw) * Math.min(1, dt * npc.turnRate));
      }
      let gaze = 0;
      if (distPlayer < 13 && distPlayer > 0.7) {
        const toward = Math.atan2(-(px - npc.x), -(pz - npc.z));
        const relative = wrapAngle(toward - npc.yaw);
        if (Math.abs(relative) < 1.2) gaze = relative * npc.gazeBias;
      }
      npc.inst.root.position.set(npc.x, npc.y, npc.z);
      npc.inst.root.rotation.y = npc.yaw + Math.PI;
      updateAnimation(npc.inst, npc.speed, gaze, dt);
    }
  }

  function updatePlayer(dt, speed, movementYaw) {
    if (!playerInst) return;
    const targetYaw = speed > 0.08 && Number.isFinite(movementYaw) ? movementYaw : state.player.yaw;
    playerYaw = wrapAngle(playerYaw + wrapAngle(targetYaw - playerYaw) * Math.min(1, dt * (speed > 0.08 ? 9.5 : 2.2)));
    avatar.rotation.y = playerYaw + Math.PI;
    const gaze = Math.abs(wrapAngle(state.player.yaw - playerYaw)) < 1.35 ? wrapAngle(state.player.yaw - playerYaw) * 0.42 : 0;
    updateAnimation(playerInst, speed, gaze, dt);
  }

  function clearNpcs() { for (let i = npcs.length - 1; i >= 0; i--) removeNpc(i); }
  function setQuality() {
    rebuildPlayer(); clearNpcs(); routeCatalogSignature = "";
    spawnClock = 0;
  }

  async function init() {
    try {
      baseGltf = await loader.loadAsync(state.assetURL("characters/UAL1_Core4.glb"));
      rebuildPlayer();
      if (devMode) {
        const button = document.getElementById("glbBtn"), input = document.getElementById("glbFileInput");
        if (button && input) {
          button.hidden = false;
          button.onclick = () => input.click();
          input.onchange = async () => {
            const file = input.files?.[0]; if (!file) return;
            try {
              const buffer = await file.arrayBuffer();
              customGltf = await new Promise((resolve, reject) => loader.parse(buffer, "", resolve, reject));
              rebuildPlayer(); setStatus(`Developer model loaded: ${file.name}`, "ready");
            } catch (err) { console.error(err); setStatus(`Could not load ${file.name}: ${err.message || err}`, "error"); }
            input.value = "";
          };
        }
      }
    } catch (err) {
      console.warn("Salem character GLB unavailable; keeping the primitive cloak fallback.", err);
      setFallbackVisible(true);
    }
  }

  return {
    init, updatePlayer, updateNpcs, setQuality,
    getNpcCount: () => npcs.length,
    getPlayerModelReady: () => Boolean(playerInst),
    dispose() { clearNpcs(); if (playerInst) { disposeInstance(playerInst); playerInst = null; } }
  };
}
