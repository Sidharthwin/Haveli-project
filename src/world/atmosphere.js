// ═══════════════════════════════════════════════════════════
// ATMOSPHERE — ground mist, moon shafts, living flames and the
// player's lantern. Mist and shafts sit on layer 1, which the
// floor's mirrored camera skips.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { scene, camera } from '../core/engine.js';
import { flameSpots } from './lighting.js';
import { smoke } from './textures.js';

const FX_LAYER = 1;
const MIST = 40;
const shared = { uTime: { value: 0 }, uNoise: { value: null } };
let lantern = null;
let mist = null;
let dread = 0;

const billboard = /* glsl */ `
  attribute vec4 aSpot; attribute float aSeed; uniform float uTime;
  varying vec2 vUv; varying float vSeed; varying float vDist;`;

function instanced(count, fill, material, renderOrder) {
  const geo = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1));
  geo.instanceCount = count;
  const spot = new Float32Array(count * 4), seed = new Float32Array(count);
  for (let i = 0; i < count; i++) { spot.set(fill(i), i * 4); seed[i] = Math.random() * 50; }
  geo.setAttribute('aSpot', new THREE.InstancedBufferAttribute(spot, 4));
  geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1));
  const m = new THREE.Mesh(geo, material);
  m.frustumCulled = false;
  m.renderOrder = renderOrder;
  scene.add(m);
  return m;
}

function fx(params) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, ...params,
    fragmentShader: params.fragmentShader.replace(/\}\s*$/, '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'),
  });
}

export function initAtmosphere() {
  camera.layers.enable(FX_LAYER);
  shared.uNoise.value = smoke();

  // ── Mist: broad soft sheets that crawl along the floor ──
  mist = instanced(MIST, () => [
    (Math.random() * 2 - 1) * 9, 0.25 + Math.random() * 0.75, -19 + Math.random() * 32, 3.4 + Math.random() * 3,
  ], fx({
    uniforms: shared,
    vertexShader: `${billboard} varying vec3 vW;
      void main() {
        vUv = uv; vSeed = aSeed;
        vec3 c = aSpot.xyz;
        c.x += sin(uTime * 0.05 + aSeed) * 1.6; c.z += cos(uTime * 0.04 + aSeed * 1.7) * 1.6;
        vec4 mv = viewMatrix * vec4(c, 1.0);
        mv.xy += position.xy * vec2(aSpot.w, aSpot.w * 0.42);
        vW = c + transpose(mat3(viewMatrix)) * vec3(position.xy * vec2(aSpot.w, aSpot.w * 0.42), 0.0);
        vDist = -mv.z; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uNoise; uniform float uTime; varying vec2 vUv; varying float vSeed, vDist; varying vec3 vW;
      // Thin out near walls, so a sheet never ends in a hard line.
      float gap(float z, float opening) { return max(abs(vW.z - z) - 0.2, (opening - abs(vW.x)) * 1.5); }
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float edge = 1.0 - smoothstep(0.1, 1.0, length(p));
        float n = texture2D(uNoise, vUv * vec2(0.55, 0.3) + vec2(uTime * 0.008 + vSeed, vSeed * 0.37)).r;
        float n2 = texture2D(uNoise, vUv * vec2(1.1, 0.7) - vec2(uTime * 0.012, vSeed)).r;
        float a = edge * smoothstep(0.32, 0.8, n * 0.65 + n2 * 0.4);
        a *= smoothstep(0.6, 3.0, vDist) * (1.0 - smoothstep(8.0, 26.0, vDist)) * 0.8;
        float room = min(min(9.75 - abs(vW.x), vW.z + 19.3), min(min(gap(4.0, 2.0), gap(-8.0, 1.0)), vW.y * 2.0));
        a *= smoothstep(0.0, 0.9, room);
        gl_FragColor = vec4(vec3(0.075, 0.115, 0.135), a);
      }`,
  }), 5);
  mist.layers.set(FX_LAYER);

  // ── Moon shafts ──
  const shaftMat = fx({
    uniforms: { ...shared, uGain: { value: 0.05 } },
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      varying vec3 vN, vV, vW; varying float vH;
      void main() {
        vH = uv.y; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
        vec4 mv = viewMatrix * w; vV = normalize(-mv.xyz); vN = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime, uGain; uniform sampler2D uNoise; varying vec3 vN, vV, vW; varying float vH;
      void main() {
        float soft = pow(abs(dot(normalize(vN), normalize(vV))), 2.4);
        float n = texture2D(uNoise, vec2(vW.x * 0.25 + vW.z * 0.2, vW.y * 0.12 - uTime * 0.015)).r;
        gl_FragColor = vec4(vec3(0.42, 0.68, 0.9) * soft * (0.25 + vH * 0.75) * (0.4 + n) * uGain * smoothstep(0.0, 0.12, vH), 1.0);
      }`,
  });
  const shaft = (rt, rb, len, from, to, gain) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, len, 32, 1, true), shaftMat.clone());
    Object.assign(m.material.uniforms, shared);
    m.material.uniforms.uGain = { value: gain };
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a.sub(b).normalize());
    m.layers.set(FX_LAYER);
    m.renderOrder = 6;
    scene.add(m);
  };
  shaft(1.25, 1.75, 6.4, [1.1, 6.0, 1.1], [-0.35, 0, -0.45], 0.16);
  [-4, 4].forEach((x) => shaft(0.75, 1.15, 5.2, [x, 3.3, -19.3], [x * 0.82, 0, -15], 0.09));

  // ── Flames ──
  instanced(flameSpots.length, (i) => {
    const f = flameSpots[i];
    return [f.x, f.y, f.z, f.size];
  }, fx({
    uniforms: shared, blending: THREE.AdditiveBlending,
    vertexShader: `${billboard}
      void main() {
        vUv = uv; vSeed = aSeed;
        vec4 mv = viewMatrix * vec4(aSpot.xyz, 1.0);
        mv.xy += vec2(position.x * 0.9, position.y + 0.25) * aSpot.w * 1.7; mv.z += 0.06;
        vDist = -mv.z; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uNoise; uniform float uTime; varying vec2 vUv; varying float vSeed, vDist;
      void main() {
        vec2 p = vec2(vUv.x * 2.0 - 1.0, vUv.y);
        float n = texture2D(uNoise, vec2(vUv.x * 0.4 + vSeed, vUv.y * 0.45 - uTime * 0.7 + vSeed)).r - 0.5;
        p.x += n * 0.9 * p.y;
        float w = max(0.52 * sqrt(max(p.y, 0.0) * 6.0) * pow(max(1.0 - p.y, 0.0), 1.25), 0.001);
        float body = (1.0 - smoothstep(w * 0.25, w, abs(p.x))) * smoothstep(0.0, 0.06, p.y);
        float core = (1.0 - smoothstep(0.0, w * 0.6, abs(p.x))) * (1.0 - smoothstep(0.1, 0.75, p.y));
        vec3 c = mix(vec3(1.0, 0.48, 0.14), vec3(1.0, 0.72, 0.3), core);
        gl_FragColor = vec4(c * body * (1.0 + core * 1.6) * exp(-vDist * 0.035), 1.0);
      }`,
  }), 4);

  // ── The lantern in the player's hand ──
  lantern = new THREE.PointLight(0xffa45c, 6, 9, 1.8);
  scene.add(lantern);
}

// 0 = calm, 1 = something is close. The lantern gutters with it.
export function setDread(v) { dread = v; }
export function getDread() { return dread; }
export function setMistEnabled(on) { mist.visible = on; }

export function updateAtmosphere(dt, t) {
  shared.uTime.value = t;
  const yaw = camera.rotation.y;
  const cx = camera.position.x + Math.cos(yaw) * 0.35 - Math.sin(yaw) * 0.3;
  const cz = camera.position.z - Math.sin(yaw) * 0.35 - Math.cos(yaw) * 0.3;
  const k = 1 - Math.exp(-dt * 9);
  lantern.position.lerp({ x: cx, y: camera.position.y - 0.35, z: cz }, lantern.position.y ? k : 1);
  const gutter = Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1) * 0.5 + Math.sin(t * 2.2) * 0.3;
  lantern.intensity = 6 * (1 + gutter * (0.1 + dread * 0.35)) * (1 - dread * 0.5);
}
