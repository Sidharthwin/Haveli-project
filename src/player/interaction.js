// ═══════════════════════════════════════════════════════════
// INTERACTION — a raycast from the screen centre finds the
// nearest spirit orb, drives the "[ E ] Examine" hint, and
// reports which orb the player can commune with.
// ═══════════════════════════════════════════════════════════
import * as THREE from 'three';
import { camera } from '../core/engine.js';
import { interactables } from '../world/haveli.js';

const raycaster = new THREE.Raycaster();
const centerVec = new THREE.Vector2(0, 0);

let nearbyInteractable = null;
let hintEl = null;

export function updateInteraction() {
  if (!hintEl) hintEl = document.getElementById('interact-hint');

  raycaster.setFromCamera(centerVec, camera);
  const hits = raycaster.intersectObjects(interactables);
  if (hits.length > 0 && hits[0].distance < 4) {
    nearbyInteractable = hits[0].object;
    hintEl.style.opacity = '1';
    hintEl.textContent = `[ E ]  ${nearbyInteractable.userData.label}`;
  } else {
    nearbyInteractable = null;
    hintEl.style.opacity = '0';
  }
}

// Returns the character key of the orb in reach, or null.
export function getNearbyCharacterKey() {
  return nearbyInteractable ? nearbyInteractable.userData.key : null;
}
