// ═══════════════════════════════════════════════════════════
// DUST — faint motes drifting through the torch light, giving
// the still air of an abandoned house some visible weight.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { scene } from '../core/engine.js';

const COUNT = 350;
const BOUNDS = { x: 9.5, yMin: 0.2, yMax: 4.8, zMin: -19.5, zMax: 13 };

const geo = new THREE.BufferGeometry();
const positions = new Float32Array(COUNT * 3);
const seeds = new Float32Array(COUNT);

for (let i = 0; i < COUNT; i++) {
  positions[i * 3] = (Math.random() * 2 - 1) * BOUNDS.x;
  positions[i * 3 + 1] = BOUNDS.yMin + Math.random() * (BOUNDS.yMax - BOUNDS.yMin);
  positions[i * 3 + 2] = BOUNDS.zMin + Math.random() * (BOUNDS.zMax - BOUNDS.zMin);
  seeds[i] = Math.random() * Math.PI * 2;
}
geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

// Round, soft motes: a bare point would show as a square up close.
const dot = Object.assign(document.createElement('canvas'), { width: 32, height: 32 });
const g = dot.getContext('2d');
const fade = g.createRadialGradient(16, 16, 0, 16, 16, 16);
fade.addColorStop(0, '#fff');
fade.addColorStop(1, '#000');
g.fillStyle = fade;
g.fillRect(0, 0, 32, 32);

const material = new THREE.PointsMaterial({
  map: new THREE.CanvasTexture(dot),
  color: 0xcc9955,
  size: 0.03,
  transparent: true,
  opacity: 0.3,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});

export function initDust() {
  const dust = new THREE.Points(geo, material);
  dust.layers.set(1); // not mirrored in the floor
  scene.add(dust);
}

export function updateDust(dt, t) {
  for (let i = 0; i < COUNT; i++) {
    const s = seeds[i];
    positions[i * 3] += Math.sin(t * 0.3 + s) * 0.04 * dt;
    positions[i * 3 + 1] -= (0.02 + (s % 0.5) * 0.05) * dt; // slow fall
    positions[i * 3 + 2] += Math.cos(t * 0.23 + s * 2) * 0.04 * dt;

    // Recycle motes that settle to the floor.
    if (positions[i * 3 + 1] < BOUNDS.yMin) {
      positions[i * 3 + 1] = BOUNDS.yMax;
      positions[i * 3] = (Math.random() * 2 - 1) * BOUNDS.x;
      positions[i * 3 + 2] = BOUNDS.zMin + Math.random() * (BOUNDS.zMax - BOUNDS.zMin);
    }
  }
  geo.attributes.position.needsUpdate = true;
}
