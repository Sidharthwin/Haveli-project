// ═══════════════════════════════════════════════════════════
// INPUT — keyboard state, mouse-look (pointer lock + drag fallback).
// Other modules register callbacks (onInteract / onClosePanel)
// instead of input reaching into UI code directly.
// ═══════════════════════════════════════════════════════════
import { canvas } from './engine.js';
import { gameState } from './state.js';

export const keys = {};

export const look = {
  yaw: 0,
  pitch: 0,
};

let isPointerLocked = false;

// Callbacks wired up by main.js — keeps this module free of UI imports.
const callbacks = {
  onInteract: null,
  onEscape: null,
};

export function setInputCallbacks({ onInteract, onEscape }) {
  callbacks.onInteract = onInteract;
  callbacks.onEscape = onEscape;
}

export function initInput() {
  document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    // Don't trigger interact while the player is typing a question.
    if (e.code === 'KeyE' && document.activeElement.id !== 'seance-input') {
      callbacks.onInteract?.();
    }
    if (e.code === 'Escape') callbacks.onEscape?.();
  });
  document.addEventListener('keyup', (e) => { keys[e.code] = false; });

  // Click the 3D view to capture the mouse (pointer lock).
  canvas.addEventListener('click', () => {
    if (!gameState.paused) {
      canvas.requestPointerLock().catch(() => {});
    }
  });

  document.addEventListener('pointerlockchange', () => {
    isPointerLocked = document.pointerLockElement === canvas;
  });

  document.addEventListener('mousemove', (e) => {
    if (gameState.paused) return;
    if (isPointerLocked) {
      look.yaw -= e.movementX * 0.0018;
      look.pitch -= e.movementY * 0.0018;
    } else if (e.buttons === 1) {
      // Fallback: left-click drag to look around (no pointer lock).
      look.yaw -= e.movementX * 0.003;
      look.pitch -= e.movementY * 0.003;
    } else {
      return;
    }
    look.pitch = Math.max(-0.6, Math.min(0.5, look.pitch));
  });

  // Prevent the browser context menu over the game.
  document.addEventListener('contextmenu', (e) => e.preventDefault());
}

export function exitPointerLock() {
  if (document.pointerLockElement) document.exitPointerLock();
}
