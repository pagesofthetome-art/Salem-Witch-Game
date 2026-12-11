// Salem 3D — Ultra render pipeline (manager-owned).
// Low/Medium/High render straight to the screen, exactly as before. Ultra renders the scene into a
// 4x MSAA half-float target, then: ground-truth ambient occlusion (GTAO, half resolution, normals
// reconstructed from the scene depth so there is no second geometry pass), HDR bloom for lamps,
// lit windows and the low sun, and the OutputPass (tone mapping + sRGB, driven by the sky's exposure).
// It also keeps scene.environment as a prefiltered (PMREM) copy of the live sky dome, so physically
// based materials pick up the current sky in their reflections and ambient light at every tier above Low.
import * as THREE from "three";
import { EffectComposer } from "./vendor/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "./vendor/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "./vendor/addons/postprocessing/GTAOPass.js";
import { UnrealBloomPass } from "./vendor/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "./vendor/addons/postprocessing/OutputPass.js";

const ENV_EVERY = 1.5;            // seconds between sky environment refreshes
// three.js applies scene.environmentIntensity (not material.envMapIntensity) to scene.environment.
// The hemisphere light already carries the sky fill, so the environment adds sky reflections and
// grazing sheen at a low share instead of a second, cooler fill light.
const ENV_INTENSITY = 0.2;

export function createPost(renderer, scene, camera) {
  let composer = null, target = null, ao = null, bloom = null, enabled = false, epic = false;
  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT = null, envScene = null, envTimer = 0, envOn = false;

  function build() {
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const depthTexture = new THREE.DepthTexture(size.x, size.y);
    depthTexture.type = THREE.UnsignedIntType;
    target = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: epic ? 8 : 4, depthTexture, depthBuffer: true });
    composer = new EffectComposer(renderer, target);
    composer.addPass(new RenderPass(scene, camera));
    ao = new GTAOPass(scene, camera, size.x, size.y, { depthTexture });
    ao.updateGtaoMaterial({ radius: 2.4, distanceExponent: 1.6, thickness: 2.5, scale: 1.0, samples: epic ? 16 : 12, distanceFallOff: 0.8, screenSpaceRadius: false });
    ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: epic ? 16 : 12 });
    ao.blendIntensity = 1.0;
    // Half-resolution AO on Ultra (the composer sizes passes to the drawing buffer; halve only this one).
    // Epic (desktop GPU) keeps AO at full resolution for crisper contact shadows.
    const setAoSize = ao.setSize.bind(ao), aoShift = epic ? 0 : 1;
    ao.setSize = (w, h) => setAoSize(Math.max(1, w >> aoShift), Math.max(1, h >> aoShift));
    composer.addPass(ao);
    bloom = new UnrealBloomPass(new THREE.Vector2(size.x >> 1, size.y >> 1), 0.35, 0.55, 0.92);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    composer.setPixelRatio(1);
    composer.setSize(size.x, size.y);
  }

  function dispose() {
    if (!composer) return;
    for (const p of composer.passes) p.dispose?.();
    composer.dispose(); target.depthTexture?.dispose(); target.dispose();
    composer = target = ao = bloom = null;
  }

  return {
    get enabled() { return enabled; },
    // epic: 8x MSAA and full-resolution, 16-sample AO (Epic tier); otherwise the Ultra settings.
    setEnabled(on, wantEpic = false) {
      if (on === enabled && (!on || wantEpic === epic)) return;
      if (enabled) dispose();
      enabled = on; epic = wantEpic;
      if (on) build();
    },
    // Sky environment for PBR materials. `dome` is the sky's dome mesh (radius 10, view-direction shader).
    setEnvironment(on, dome) {
      envOn = on && !!dome;
      if (envOn && !envScene) {
        envScene = new THREE.Scene();
        const m = new THREE.Mesh(dome.geometry, dome.material); m.frustumCulled = false;
        envScene.add(m);
      }
      if (!envOn) { scene.environment = null; envRT?.dispose(); envRT = null; }
      envTimer = 0;
    },
    resize() {
      if (!composer) return;
      const size = renderer.getDrawingBufferSize(new THREE.Vector2());
      composer.setSize(size.x, size.y);
    },
    // night: 0 = full day, 1 = night. Bloom stays subtle by day (only the sun disc and glints bloom)
    // and opens up after dusk for lamps and windows.
    render(dt, night = 0) {
      if (envOn) {
        envTimer -= dt;
        if (envTimer <= 0) {
          envTimer = ENV_EVERY;
          const next = pmrem.fromScene(envScene, 0.02, 0.1, 100, { size: 128 });   // r180 always allocates
          scene.environment = next.texture; scene.environmentIntensity = ENV_INTENSITY;
          envRT?.dispose(); envRT = next;
        }
      }
      if (!enabled) { renderer.render(scene, camera); return; }
      bloom.strength = 0.18 + 0.5 * night;
      bloom.threshold = 0.95 - 0.25 * night;
      composer.render(dt);
    },
    info() { return { enabled, ao: !!ao, bloom: bloom ? bloom.strength : 0, env: envOn }; }
  };
}
