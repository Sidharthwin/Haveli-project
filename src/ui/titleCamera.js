// ═══════════════════════════════════════════════════════════
// TITLE CAMERA — slow shots drifting through the real haveli
// behind the first page, the narration and the mission card.
// The view is shifted so the subject stands clear of the menu.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { camera } from '../core/engine.js';

const SHOT = 15; // seconds
const FADE = 1.6;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const SHOTS = [
  { from: V(0.5, 1.15, 9.4), to: V(0.1, 1.45, 5.6), look: V(0, 1.75, 0) },          // through the arch
  { from: V(1.9, 0.95, -10.4), to: V(0.7, 1.3, -12.6), look: V(0, 1.9, -18) },      // durbar hall
  { from: V(-5.0, 1.05, -8.9), to: V(-6.1, 1.35, -9.5), look: V(-8.3, 1.35, -10) }, // Savitri's shrine
  { from: V(3.3, 0.75, 3.0), to: V(2.3, 0.95, 3.5), look: V(-0.2, 1.5, -1) },       // across the water
];

const still = window.matchMedia('(prefers-reduced-motion: reduce)');
let active = true;
let clock = 0;
let fadeEl = null;

export const isTitleActive = () => active;

function frameSubject() {
  if (!active) return;
  const w = window.innerWidth, h = window.innerHeight;
  if (w > h) camera.setViewOffset(w, h, -w * 0.17, 0, w, h);
  else camera.setViewOffset(w, h, 0, h * 0.14, w, h);
}

export function initTitleCamera() {
  fadeEl = document.getElementById('title-fade');
  frameSubject();
  window.addEventListener('resize', frameSubject);
}

export function updateTitleCamera(dt) {
  clock += Math.min(dt, 0.1);
  const index = still.matches ? 0 : Math.floor(clock / SHOT) % SHOTS.length;
  const time = clock % SHOT;
  const { from, to, look } = SHOTS[index];
  const k = still.matches ? 0.7 : time / SHOT;
  camera.position.lerpVectors(from, to, k * k * (3 - 2 * k));
  camera.lookAt(look);
  const dark = still.matches ? 1 - Math.min(1, clock / FADE) : Math.max(0, 1 - time / FADE, 1 - (SHOT - time) / FADE);
  fadeEl.style.opacity = dark;
}

// Hand the camera back to the player at the entrance.
export function endTitle() {
  active = false;
  camera.clearViewOffset();
  camera.position.set(0, 1.7, 8);
  camera.rotation.set(0, 0, 0);
  fadeEl.style.opacity = 0;
  document.body.classList.remove('on-title');
}
