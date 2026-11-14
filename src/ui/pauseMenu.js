// ═══════════════════════════════════════════════════════════
// PAUSE MENU — opened with Esc (or automatically when pointer
// lock is released). Freezes the game, releases the mouse, and
// offers Resume, an ambient-sound toggle, and a controls
// reference. Settings expand in Phase 5.
// ═══════════════════════════════════════════════════════════
import { gameState, updatePaused } from '../core/state.js';
import { canvas } from '../core/engine.js';
import { setAmbientMuted, isAmbientMuted } from '../systems/audio.js';

export function openPauseMenu() {
  if (gameState.menuOpen || !gameState.running) return;
  gameState.menuOpen = true;
  updatePaused();
  document.getElementById('pause-menu').classList.add('open');
  refreshSoundLabel();
}

export function closePauseMenu(relock = false) {
  if (!gameState.menuOpen) return;
  gameState.menuOpen = false;
  updatePaused();
  document.getElementById('pause-menu').classList.remove('open');
  if (relock && !gameState.paused) {
    // Resume is a user gesture, so we may re-request pointer lock.
    // Can fail (browser cooldown right after Esc) — drag-look still works.
    canvas.requestPointerLock().catch(() => {});
  }
}

export function togglePauseMenu() {
  if (gameState.menuOpen) closePauseMenu();
  else openPauseMenu();
}

function refreshSoundLabel() {
  document.getElementById('pm-sound').textContent =
    isAmbientMuted() ? 'Ambient Sound · Off' : 'Ambient Sound · On';
}

export function initPauseMenu() {
  document.getElementById('pm-resume').addEventListener('click', () => closePauseMenu(true));
  document.getElementById('pm-sound').addEventListener('click', () => {
    setAmbientMuted(!isAmbientMuted());
    refreshSoundLabel();
  });
}
