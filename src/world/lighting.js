// ═══════════════════════════════════════════════════════════
// LIGHTING — cold moonlight against warm fire. Nothing in the
// house moves, so shadow maps are rendered once and kept: many
// shadowed lights then cost almost nothing per frame.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { scene, camera } from '../core/engine.js';

const FLAME_SCALE = 5; // legacy intensity → physical units
const POOL = 8;
const flames = []; // share the pool
const fires = []; // own a shadowed light
const pool = [];
const ahead = new THREE.Vector3();
const toFlame = new THREE.Vector3();

// Where to draw visible flames; read by atmosphere.js.
export const flameSpots = [];

export function initBaseLighting() {
  scene.add(new THREE.AmbientLight(0x35505e, 1.0));
  scene.add(new THREE.HemisphereLight(0x5a86a0, 0x1c120c, 1.0));

  // Moon through the open roof above the fountain
  const moon = new THREE.SpotLight(0x9cc4e6, 520, 26, 0.3, 0.5, 2);
  moon.position.set(3.2, 14, 3.4);
  moon.target.position.set(-0.5, 0, -0.6);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  moon.shadow.camera.near = 6;
  moon.shadow.bias = -0.002;
  moon.shadow.autoUpdate = false;
  moon.shadow.needsUpdate = true;
  scene.add(moon, moon.target);

  // Moonlight leaking through the jharokhas
  [-4, 4].forEach((x) => {
    const l = new THREE.PointLight(0x7ab4d8, 16, 13);
    l.position.set(x, 2.6, -18.2);
    scene.add(l);
  });

  // Hall fires, unseen. One casts shadows; each extra one costs ~2 ms.
  addFlame(-4, 2.2, -2, 0xffa058, 1.5, 11, true, 0);
  addFlame(4, 2.2, -2, 0xffa860, 1.2, 11, false, 0);
  addFlame(0, 2.5, -12, 0xffa058, 1.6, 12, false, 0);
}

// `intensity` is in legacy units. `size` is the visible flame height
// in metres (0 = light only). Shadowed fires get their own light; the
// rest share a small pool, because every light costs time on every pixel.
export function addFlame(x, y, z, color = 0xff8c00, intensity = 1.2, dist = 8, castShadow = false, size = 0.13) {
  const flame = {
    pos: new THREE.Vector3(x, y, z), color: new THREE.Color(color), base: intensity * FLAME_SCALE, dist,
    seed: Math.random() * 100, reach: 1 / Math.sqrt(intensity), score: 0, light: null,
  };
  if (castShadow) {
    const light = new THREE.PointLight(color, flame.base, dist);
    light.position.copy(flame.pos);
    light.castShadow = true;
    light.shadow.mapSize.set(512, 512);
    light.shadow.bias = -0.005;
    light.shadow.autoUpdate = false;
    light.shadow.needsUpdate = true;
    scene.add(light);
    flame.light = light;
    fires.push(flame);
  } else {
    flames.push(flame);
  }
  if (size) flameSpots.push({ x, y, z, size });
}

export function initFlamePool() {
  for (let i = 0; i < POOL; i++) {
    const light = new THREE.PointLight(0xffffff, 0, 5);
    scene.add(light);
    pool.push(light);
  }
}

// Smooth, layered flicker: uneasy, never strobing.
function flicker(f, t) {
  const n = Math.sin(t * 7.3 + f.seed) * 0.5 + Math.sin(t * 12.7 + f.seed * 2.1) * 0.3 + Math.sin(t * 3.1 + f.seed * 0.7) * 0.5;
  return f.base * (1 + n * 0.13);
}

export function updateFlames(t) {
  for (const f of fires) f.light.intensity = flicker(f, t);

  // Rank by distance, favouring big flames and those ahead of the player.
  camera.getWorldDirection(ahead);
  for (const f of flames) {
    toFlame.copy(f.pos).sub(camera.position);
    const d = toFlame.length();
    f.score = d * f.reach * (1.35 - (0.35 * toFlame.dot(ahead)) / (d || 1));
  }
  flames.sort((a, b) => a.score - b.score);
  // Fade to nothing by the cut-off, so a hand-over is never seen.
  const cut = flames[POOL].score;
  pool.forEach((light, i) => {
    const f = flames[i];
    light.position.copy(f.pos);
    light.color.copy(f.color);
    light.distance = f.dist;
    light.intensity = flicker(f, t) * (1 - THREE.MathUtils.smoothstep(f.score, cut * 0.75, cut));
  });
}
