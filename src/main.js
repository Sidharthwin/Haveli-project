// ═══════════════════════════════════════════════════════════
// MAIN — the composition root. This is the only file that knows
// about every module: it builds the world, wires the UI and
// input callbacks together, and runs the game loop.
// ═══════════════════════════════════════════════════════════
import './styles/base.css';
import './styles/hud.css';
import './styles/panels.css';
import './styles/menu.css';
import './styles/intro.css';

import { renderer, scene, camera } from './core/engine.js';
import { initInput, setInputCallbacks } from './core/input.js';
import { gameState } from './core/state.js';

import { initBaseLighting } from './world/lighting.js';
import { buildHaveli, updateWorld } from './world/haveli.js';
import { buildFurniture } from './world/furniture.js';
import { initSpiritParticles, updateSpirits } from './world/spirits.js';
import { initDust, updateDust } from './world/dust.js';

import { updatePlayer } from './player/controller.js';
import { updateInteraction, getNearbyCharacterKey } from './player/interaction.js';

import { initHud, updateRoomName } from './ui/hud.js';
import { initSeancePanel, openCharPanel, closePanel } from './ui/seancePanel.js';
import { initDetailModal } from './ui/detailModal.js';
import { initIntro } from './ui/intro.js';
import { initPauseMenu, togglePauseMenu, openPauseMenu } from './ui/pauseMenu.js';

import * as THREE from 'three';

// ── Build the world ──
initBaseLighting();
buildHaveli();
buildFurniture();
initSpiritParticles();
initDust();

// ── Wire input → gameplay ──
initInput();
setInputCallbacks({
  onInteract: () => {
    if (gameState.paused) return;
    const key = getNearbyCharacterKey();
    if (key) openCharPanel(key);
  },
  onEscape: () => {
    // Esc closes the séance panel if one is open, otherwise
    // toggles the pause menu.
    if (gameState.activeChar) closePanel();
    else if (gameState.running) togglePauseMenu();
  },
  onPointerLockLost: () => {
    // Pressing Esc while pointer-locked never reaches keydown —
    // the lock-loss event stands in for it. Don't open the menu
    // when the lock was released for a séance.
    if (gameState.running && !gameState.activeChar) openPauseMenu();
  },
});

// ── Wire UI ──
initHud();
initSeancePanel();
initDetailModal();
initIntro();
initPauseMenu();

// ── Game loop ──
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  if (!gameState.running) return;

  const dt = clock.getDelta();
  const t = clock.getElapsedTime();

  updateWorld(t);
  updatePlayer(dt, t);
  updateSpirits(dt, t);
  updateDust(dt, t);
  updateInteraction();
  updateRoomName();

  renderer.render(scene, camera);
}

animate();

// Dev-only hook so automated tests can position the camera directly.
// Stripped from production builds by Vite's dead-code elimination.
if (import.meta.env.DEV) {
  import('./core/input.js').then(({ look }) => {
    window.__haveli = { camera, gameState, look };
  });
}
