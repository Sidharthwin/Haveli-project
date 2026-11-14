// ═══════════════════════════════════════════════════════════
// MAIN — the composition root. This is the only file that knows
// about every module: it builds the world, wires the UI and
// input callbacks together, and runs the game loop.
// ═══════════════════════════════════════════════════════════
import './styles/base.css';
import './styles/hud.css';
import './styles/panels.css';
import './styles/intro.css';

import { renderer, scene, camera } from './core/engine.js';
import { initInput, setInputCallbacks } from './core/input.js';
import { gameState } from './core/state.js';

import { initBaseLighting } from './world/lighting.js';
import { buildHaveli, updateWorld } from './world/haveli.js';
import { initSpiritParticles, updateSpirits } from './world/spirits.js';

import { updatePlayer } from './player/controller.js';
import { updateInteraction, getNearbyCharacterKey } from './player/interaction.js';

import { initHud, updateRoomName } from './ui/hud.js';
import { initSeancePanel, openCharPanel, closePanel } from './ui/seancePanel.js';
import { initDetailModal } from './ui/detailModal.js';
import { initIntro } from './ui/intro.js';

import * as THREE from 'three';

// ── Build the world ──
initBaseLighting();
buildHaveli();
initSpiritParticles();

// ── Wire input → gameplay ──
initInput();
setInputCallbacks({
  onInteract: () => {
    const key = getNearbyCharacterKey();
    if (key) openCharPanel(key);
  },
  onEscape: closePanel,
});

// ── Wire UI ──
initHud();
initSeancePanel();
initDetailModal();
initIntro();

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
  updateInteraction();
  updateRoomName();

  renderer.render(scene, camera);
}

animate();
