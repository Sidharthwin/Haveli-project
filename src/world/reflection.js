// ═══════════════════════════════════════════════════════════
// REFLECTION — a wet film over the marble floor. A mirrored view
// is blurred, rippled and masked into puddles, strongest at
// shallow angles as on a real wet floor.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { scene } from '../core/engine.js';
import { smoke } from './textures.js';

let film = null;

const shader = {
  name: 'WetFloor',
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    uNoise: { value: null }, uTime: { value: 0 }, uFog: { value: 0.05 },
  },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix; varying vec4 vUvP; varying vec3 vW;
    void main() {
      vUvP = textureMatrix * vec4(position, 1.0);
      vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse, uNoise; uniform float uTime, uFog;
    varying vec4 vUvP; varying vec3 vW;
    void main() {
      vec3 toCam = cameraPosition - vW; float dist = length(toCam);
      float n = texture2D(uNoise, vW.xz * 0.11).r;
      float fine = texture2D(uNoise, vW.xz * 0.6 + uTime * 0.008).r - 0.5;
      float fine2 = texture2D(uNoise, vW.zx * 0.5 - uTime * 0.006).r - 0.5;
      float puddle = smoothstep(0.46, 0.6, n);
      vec2 uv = vUvP.xy / vUvP.w + vec2(fine, fine2) * mix(0.05, 0.012, puddle);
      // Vertical smear: rough stone stretches lights toward the viewer
      float spread = mix(0.022, 0.004, puddle);
      vec3 c = vec3(0.0); float wsum = 0.0;
      for (int i = -3; i <= 3; i++) {
        float f = float(i); float w = exp(-f * f * 0.18);
        c += min(texture2D(tDiffuse, uv + vec2(f * spread * 0.22, f * spread)).rgb, vec3(6.0)) * w; wsum += w;
      }
      c /= wsum;
      float fres = 0.1 + 0.9 * pow(1.0 - clamp(toCam.y / dist, 0.0, 1.0), 2.2);
      float k = fres * mix(0.42, 1.0, puddle) * exp(-uFog * uFog * dist * dist);
      gl_FragColor = vec4(c, clamp(k * 0.85, 0.0, 0.9));
    }`,
};

export function initReflection() {
  film = new Reflector(new THREE.PlaneGeometry(20, 33), {
    textureWidth: Math.min(1024, Math.round(window.innerWidth * 0.6)),
    textureHeight: Math.min(768, Math.round(window.innerHeight * 0.6)),
    clipBias: 0.003,
    multisample: 0,
    shader,
  });
  film.material.uniforms.uNoise.value = smoke();
  film.material.uniforms.uFog.value = scene.fog.density;
  film.material.transparent = true;
  film.material.depthWrite = false;
  film.material.polygonOffset = true;
  film.material.polygonOffsetFactor = -1;
  film.rotation.x = -Math.PI / 2;
  film.position.set(0, 0.012, -3.5);
  scene.add(film);
}

export function updateReflection(t) { film.material.uniforms.uTime.value = t; }
export function setReflectionEnabled(on) { film.visible = on; }
