// ═══════════════════════════════════════════════════════════
// PLAYER CONTROLLER — first-person movement with natural
// acceleration / deceleration, collision resolution with wall
// sliding, speed-driven head-bob, and mouse-look.
// All motion is frame-rate independent (scaled by dt).
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { camera } from '../core/engine.js';
import { keys, look } from '../core/input.js';
import { gameState } from '../core/state.js';
import { resolveMovement } from './collision.js';

const MAX_SPEED = 4.2;     // m/s — unhurried exploration pace
const ACCEL = 24;          // m/s² when a key is held
const DECEL = 16;          // m/s² friction when released
const EYE_HEIGHT = 1.7;

// Current velocity in world space.
const velocity = new THREE.Vector3();

// Reused scratch vectors — no per-frame allocation.
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const wishDir = new THREE.Vector3();

let bobPhase = 0;

export function updatePlayer(dt, t) {
  if (!gameState.paused) {
    forward.set(-Math.sin(look.yaw), 0, -Math.cos(look.yaw));
    right.set(Math.cos(look.yaw), 0, -Math.sin(look.yaw));
    wishDir.set(0, 0, 0);

    if (keys['KeyW'] || keys['ArrowUp']) wishDir.add(forward);
    if (keys['KeyS'] || keys['ArrowDown']) wishDir.sub(forward);
    if (keys['KeyA'] || keys['ArrowLeft']) wishDir.sub(right);
    if (keys['KeyD'] || keys['ArrowRight']) wishDir.add(right);

    if (wishDir.lengthSq() > 0) {
      // Accelerate toward the wished direction.
      wishDir.normalize();
      velocity.addScaledVector(wishDir, ACCEL * dt);
      if (velocity.length() > MAX_SPEED) velocity.setLength(MAX_SPEED);
    } else if (velocity.lengthSq() > 0) {
      // Decelerate smoothly to a stop.
      const drop = DECEL * dt;
      const speed = velocity.length();
      velocity.setLength(Math.max(0, speed - drop));
    }

    if (velocity.lengthSq() > 1e-6) {
      const resolved = resolveMovement(
        camera.position.x,
        camera.position.z,
        velocity.x * dt,
        velocity.z * dt
      );
      // Kill the velocity component that a wall absorbed, so the
      // player doesn't "spring" away when the wall ends.
      if (resolved.x === camera.position.x) velocity.x = 0;
      if (resolved.z === camera.position.z) velocity.z = 0;

      camera.position.x = resolved.x;
      camera.position.z = resolved.z;
    }

    // Head-bob scales with how fast we're actually moving.
    const speedRatio = velocity.length() / MAX_SPEED;
    bobPhase += dt * (4 + speedRatio * 6);
    camera.position.y = EYE_HEIGHT + Math.sin(bobPhase) * 0.02 * Math.max(0.15, speedRatio);
  }

  camera.rotation.y = look.yaw;
  camera.rotation.x = look.pitch;
}
