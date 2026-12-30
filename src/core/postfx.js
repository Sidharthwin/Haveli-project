// ═══════════════════════════════════════════════════════════
// POST EFFECTS — glow, then film grade: teal shadows, amber
// highlights, vignette, grain and a breath of lens fringing.
// Drops to a lighter setting by itself if the machine struggles.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { renderer, scene, camera } from './engine.js';
import { setReflectionEnabled } from '../world/reflection.js';
import { setMistEnabled, getDread } from '../world/atmosphere.js';

const STORE = 'haveli.graphics';
let composer, bloom, grade;
let quality = 'high';
let chosen = false; // the player picked a setting, so never override it

const Grade = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uDread: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime, uDread; varying vec2 vUv;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    void main() {
      vec2 q = vUv - 0.5; float r2 = dot(q, q);
      vec2 off = q * r2 * (0.010 + uDread * 0.018);
      vec3 c = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, 0.9 - uDread * 0.25);
      c += vec3(-0.012, 0.010, 0.020) * (1.0 - smoothstep(0.0, 0.45, l));   // teal shadows
      c *= mix(vec3(1.0), vec3(1.07, 1.0, 0.88), smoothstep(0.25, 0.85, l)); // amber lights
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.35);
      c *= 1.0 - smoothstep(0.12, 0.62, r2 * (1.25 + uDread * 0.6)) * 0.85;
      c += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - 0.5) * 0.035;
      gl_FragColor = vec4(c, 1.0);
    }`,
};

export function initPostFx() {
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 });
  composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.32, 0.12, 0.85);
  // Hold back the widest halos: near a flame they fill the screen with red.
  bloom.bloomTintColors[3].set(0.3, 0.38, 0.45);
  bloom.bloomTintColors[4].set(0.1, 0.16, 0.2);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  grade = new ShaderPass(Grade);
  composer.addPass(grade);
  let saved = null;
  try { saved = localStorage.getItem(STORE); } catch { /* private mode */ }
  chosen = saved === 'high' || saved === 'low';
  applyQuality(chosen ? saved : 'high');
  window.addEventListener('resize', () => applyQuality(quality));
}

function applyQuality(q) {
  quality = q;
  const high = q === 'high';
  const ratio = Math.min(window.devicePixelRatio, high ? 1.25 : 1);
  renderer.setPixelRatio(ratio);
  composer.setPixelRatio(ratio);
  composer.setSize(window.innerWidth, window.innerHeight);
  bloom.setSize((window.innerWidth * ratio) / 2, (window.innerHeight * ratio) / 2); // soft anyway
  bloom.enabled = high;
  setReflectionEnabled(high);
  setMistEnabled(high);
}

export const getQuality = () => quality;
export function setQuality(q) {
  chosen = true;
  applyQuality(q);
  try { localStorage.setItem(STORE, q); } catch { /* private mode */ }
}

// Average over four seconds, ignoring the first few while shaders compile.
let elapsed = -4, frames = 0;
function watchSpeed(dt) {
  if (chosen || quality === 'low' || dt > 0.5) return;
  elapsed += dt;
  if (elapsed < 0) return;
  frames++;
  if (elapsed >= 4) {
    if (frames / elapsed < 32) applyQuality('low');
    elapsed = 0;
    frames = 0;
  }
}

export function renderFrame(dt, t) {
  watchSpeed(dt);
  grade.uniforms.uTime.value = t;
  grade.uniforms.uDread.value += (getDread() - grade.uniforms.uDread.value) * Math.min(1, dt * 3);
  composer.render(dt);
}
