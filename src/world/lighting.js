// ═══════════════════════════════════════════════════════════
// LIGHTING — ambient base light plus flickering "flame" point
// lights used for torches, diyas and hall lamps.
//
// Phase 3 note: modern Three.js point lights use physical units
// with inverse-square falloff (decay = 2). The legacy intensity
// values from the original game are kept at the call sites and
// scaled once by FLAME_SCALE here, so the relative balance of
// every flame in the haveli is preserved.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { scene } from '../core/engine.js';

const FLAME_SCALE = 14; // legacy intensity → candela-ish physical units

export function initBaseLighting() {
  // Low warm ambient so shadowed corners stay readable but dark.
  scene.add(new THREE.AmbientLight(0x4a3522, 2.2));
  // Faint cool fill from above — moonlight bleeding through jharokhas.
  scene.add(new THREE.HemisphereLight(0x2a2a38, 0x0d0702, 0.9));

  // Main hall flames
  addFlame(-4, 2.2, -2, 0xff7700, 1.5, 10, true);
  addFlame(4, 2.2, -2, 0xff9900, 1.3, 10, true);
  addFlame(0, 2.5, -12, 0xff8800, 1.8, 12, true);
  addFlame(-6, 1.8, 10, 0xffaa44, 1.0, 8, false);
  addFlame(6, 1.8, 10, 0xffaa44, 1.0, 8, false);
  addFlame(0, 2.0, 0, 0xffcc66, 0.4, 6, false);
}

// A point light with a randomized flicker loop. `intensity` is in
// legacy (pre-physical) units for continuity with the original game.
export function addFlame(x, y, z, color = 0xff8c00, intensity = 1.2, dist = 8, castShadow = false) {
  const base = intensity * FLAME_SCALE;
  const light = new THREE.PointLight(color, base, dist);
  light.position.set(x, y, z);
  light.castShadow = castShadow;
  if (castShadow) {
    light.shadow.mapSize.width = 512;
    light.shadow.mapSize.height = 512;
    light.shadow.bias = -0.005;
  }
  scene.add(light);
  const flicker = () => {
    light.intensity = base * (1 + (Math.random() - 0.5) * 0.3);
    setTimeout(flicker, 80 + Math.random() * 120);
  };
  flicker();
  return light;
}
