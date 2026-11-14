// ═══════════════════════════════════════════════════════════
// PLAYER CONTROLLER — WASD / arrow movement with boundary
// clamping, head-bob, and applying mouse-look to the camera.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { camera } from '../core/engine.js';
import { keys, look } from '../core/input.js';
import { gameState } from '../core/state.js';

const SPEED = 5;
const EYE_HEIGHT = 1.7;

// Reused vectors — no per-frame allocation.
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const dir = new THREE.Vector3();

export function updatePlayer(dt, t) {
  if (!gameState.paused) {
    forward.set(-Math.sin(look.yaw), 0, -Math.cos(look.yaw));
    right.set(Math.cos(look.yaw), 0, -Math.sin(look.yaw));
    dir.set(0, 0, 0);

    if (keys['KeyW'] || keys['ArrowUp']) dir.add(forward);
    if (keys['KeyS'] || keys['ArrowDown']) dir.sub(forward);
    if (keys['KeyA'] || keys['ArrowLeft']) dir.sub(right);
    if (keys['KeyD'] || keys['ArrowRight']) dir.add(right);

    if (dir.lengthSq() > 0) {
      dir.normalize().multiplyScalar(SPEED * dt);
      const nx = Math.max(-9, Math.min(9, camera.position.x + dir.x));
      const nz = Math.max(-19, Math.min(13, camera.position.z + dir.z));
      // Subtle head-bob while moving
      camera.position.set(nx, EYE_HEIGHT + Math.sin(t * 2) * 0.02, nz);
    }
  }

  camera.rotation.y = look.yaw;
  camera.rotation.x = look.pitch;
}
