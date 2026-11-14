// ═══════════════════════════════════════════════════════════
// SPIRIT PARTICLES — the pale-blue particle swirl that rises
// from an orb while you commune with its spirit.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { scene } from '../core/engine.js';

const COUNT = 200;

const geo = new THREE.BufferGeometry();
const positions = new Float32Array(COUNT * 3);
const velocities = [];
for (let i = 0; i < COUNT; i++) {
  velocities.push({
    x: (Math.random() - 0.5) * 2,
    y: Math.random() * 2 + 1,
    z: (Math.random() - 0.5) * 2,
    life: Math.random() * 100,
  });
}
geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

const material = new THREE.PointsMaterial({
  color: 0x88ccff,
  size: 0.15,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});

let activeOrb = null;
let animRatio = 0;

export function initSpiritParticles() {
  scene.add(new THREE.Points(geo, material));
}

// Called when a séance begins: burst particles from the orb.
export function startSpiritBurst(orb) {
  activeOrb = orb;
  animRatio = 1.0;
  material.opacity = 0.8;
  if (!orb) return;
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = orb.position.x;
    positions[i * 3 + 1] = orb.position.y;
    positions[i * 3 + 2] = orb.position.z;
  }
  geo.attributes.position.needsUpdate = true;
}

// Called when the séance panel closes: fade out immediately.
export function stopSpiritBurst() {
  animRatio = 0;
  material.opacity = 0;
}

// Per-frame update: swirl upward and recycle particles.
export function updateSpirits(dt, t) {
  if (animRatio <= 0 || !activeOrb) return;
  animRatio -= dt * 0.5;
  if (animRatio < 0) animRatio = 0;
  material.opacity = animRatio * 0.8;

  for (let i = 0; i < COUNT; i++) {
    const v = velocities[i];
    positions[i * 3] += v.x * dt;
    positions[i * 3 + 1] += v.y * dt;
    positions[i * 3 + 2] += Math.sin(t * 2 + i) * dt; // swirling

    v.y += dt * 0.5; // gentle updraft

    if (positions[i * 3 + 1] > activeOrb.position.y + 3) {
      positions[i * 3] = activeOrb.position.x + (Math.random() - 0.5) * 0.5;
      positions[i * 3 + 1] = activeOrb.position.y;
      positions[i * 3 + 2] = activeOrb.position.z + (Math.random() - 0.5) * 0.5;
      v.y = Math.random() * 1 + 0.5;
    }
  }
  geo.attributes.position.needsUpdate = true;
}
