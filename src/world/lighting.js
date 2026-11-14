// ═══════════════════════════════════════════════════════════
// LIGHTING — ambient base light plus flickering "flame" point
// lights used for torches, diyas and hall lamps.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { scene } from '../core/engine.js';

export function initBaseLighting() {
  const ambientLight = new THREE.AmbientLight(0x2a1a10, 0.45);
  scene.add(ambientLight);

  // Main hall flames
  addFlame(-4, 2.2, -2, 0xff7700, 1.5, 10, true);
  addFlame(4, 2.2, -2, 0xff9900, 1.3, 10, true);
  addFlame(0, 2.5, -12, 0xff8800, 1.8, 12, true);
  addFlame(-6, 1.8, 10, 0xffaa44, 1.0, 8, false);
  addFlame(6, 1.8, 10, 0xffaa44, 1.0, 8, false);
  addFlame(0, 2.0, 0, 0xffcc66, 0.4, 6, false);
}

// A point light with a randomized flicker loop.
export function addFlame(x, y, z, color = 0xff8c00, intensity = 1.2, dist = 8, castShadow = false) {
  const light = new THREE.PointLight(color, intensity, dist);
  light.position.set(x, y, z);
  light.castShadow = castShadow;
  if (castShadow) {
    light.shadow.mapSize.width = 512;
    light.shadow.mapSize.height = 512;
    light.shadow.bias = -0.005;
  }
  scene.add(light);
  const base = intensity;
  const flicker = () => {
    light.intensity = base + (Math.random() - 0.5) * 0.4;
    setTimeout(flicker, 80 + Math.random() * 120);
  };
  flicker();
  return light;
}
