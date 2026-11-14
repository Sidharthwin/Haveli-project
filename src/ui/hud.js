// ═══════════════════════════════════════════════════════════
// HUD — room-name display driven by player position, and the
// evidence side-panel toggle.
// ═══════════════════════════════════════════════════════════
import { camera } from '../core/engine.js';

let roomEl = null;

export function updateRoomName() {
  if (!roomEl) roomEl = document.getElementById('room-name');
  const p = camera.position;
  let room = 'The Outer Courtyard';
  if (p.z < -14) room = 'The Durbar Hall — Portrait Chamber';
  else if (p.z < -8) room = 'The Inner Sanctum';
  else if (p.z < 0) room = 'The Hidden Passage';
  else if (p.z < 6) room = 'The Central Courtyard';
  else if (p.z < 10) room = 'The Entrance Verandah';
  if (p.x < -6) room = 'The Zenana Quarters';
  else if (p.x > 6) room = 'The Study & Library Wing';
  roomEl.textContent = room;
}

export function initHud() {
  document.getElementById('evidence-toggle').addEventListener('click', () => {
    document.getElementById('evidence-panel').classList.toggle('open');
  });
}
