// ═══════════════════════════════════════════════════════════
// INTRO SEQUENCE — three stages:
//   1. Start overlay (title + "Enter the Haveli", unlocks audio)
//   2. Cinematic narrator (typed beats + TTS voice)
//   3. Title card with the four-truths mission, then the game.
// ═══════════════════════════════════════════════════════════
import { NARRATOR_BEATS } from '../story/narrator.data.js';
import { gameState } from '../core/state.js';
import { speakNarrator, stopNarrator, startAmbient, resumeAmbientIfSuspended } from '../systems/audio.js';

let narratorBeat = 0;
let narratorTimeout = null;

// ── Flame particles (particles.js is loaded globally from a CDN) ──
const particlesInited = new Set();

function initFlameParticles(containerId, count) {
  if (!window.particlesJS) return;
  const el = document.getElementById(containerId);
  if (!el || particlesInited.has(containerId)) return;
  particlesInited.add(containerId);
  window.particlesJS(containerId, {
    particles: {
      number: { value: count || 70, density: { enable: true, value_area: 900 } },
      color: { value: ['#ff6600', '#ff4400', '#ffaa00', '#ffcc44', '#cc3300', '#ff8800', '#ffe066'] },
      shape: { type: 'circle' },
      opacity: {
        value: 0.65,
        random: true,
        anim: { enable: true, speed: 1.8, opacity_min: 0.05, sync: false },
      },
      size: {
        value: 3,
        random: true,
        anim: { enable: true, speed: 2, size_min: 0.3, sync: false },
      },
      line_linked: { enable: false },
      move: {
        enable: true,
        speed: 1.5,
        direction: 'top', // embers rise
        random: true,
        straight: false,
        out_mode: 'out',
        bounce: false,
      },
    },
    interactivity: {
      events: { onhover: { enable: false }, onclick: { enable: false }, resize: true },
    },
    retina_detect: true,
  });
}

// ── Narrator playback ──
function runIntro() {
  narratorBeat = 0;
  document.getElementById('ncursor').style.display = 'inline-block';
  initFlameParticles('intro-particles', 55);
  playNextBeat();
}

function playNextBeat() {
  if (narratorBeat >= NARRATOR_BEATS.length) {
    // All beats done — transition to the title card.
    document.getElementById('ncursor').style.display = 'none';
    document.getElementById('ndivider').classList.add('open');
    setTimeout(() => {
      const ns = document.getElementById('narrator-screen');
      ns.style.transition = 'opacity 1.6s ease';
      ns.style.opacity = '0';
      setTimeout(() => showTitleCard(false), 1600);
    }, 1200);
    return;
  }

  const beat = NARRATOR_BEATS[narratorBeat];
  const lineEl = document.getElementById('nline');
  const divEl = document.getElementById('ndivider');

  // Fade out the current line, then show the next one.
  lineEl.style.transition = 'opacity 0.5s ease';
  lineEl.style.opacity = '0';

  narratorTimeout = setTimeout(() => {
    lineEl.className = 'nline ' + (beat.style || '');
    lineEl.style.opacity = '1';
    lineEl.style.transition = 'opacity 0.6s ease';
    divEl.classList.remove('open');
    lineEl.textContent = beat.text;
    document.getElementById('ncursor').style.display = 'none';

    // Advance either when the voice line ends or after a reading-time
    // fallback (TTS blocked, muted tab, or the Hindi line) — whichever
    // fires first wins; the guard prevents double advancement.
    let nextBeatTriggered = false;
    const triggerNext = () => {
      if (nextBeatTriggered) return;
      nextBeatTriggered = true;
      if (beat.divider) {
        setTimeout(() => divEl.classList.add('open'), 300);
      }
      const hold = beat.divider ? 1800 : 1200;
      narratorTimeout = setTimeout(() => {
        narratorBeat++;
        playNextBeat();
      }, hold);
    };

    if (beat.style !== 'hindi') {
      speakNarrator(beat.text, triggerNext);
    }
    const fallbackMs = beat.text.length * 80 + 1200;
    setTimeout(triggerNext, fallbackMs);
  }, 600);
}

// ── Title card ──
function showTitleCard(fromSkip) {
  document.getElementById('intro-title-card').classList.add('vis');
  document.getElementById('mission-box').classList.add('vis');
  initFlameParticles('itc-particles', 70);

  const missionIds = ['m1', 'm2', 'm3', 'm4'];
  const btn = document.getElementById('enter-btn');

  if (fromSkip) {
    missionIds.forEach((id, i) => {
      setTimeout(() => document.getElementById(id).classList.add('vis'), i * 200);
    });
    btn.style.transition = 'opacity 0.8s, transform 0.8s';
    btn.style.opacity = '1';
    btn.style.transform = 'translateY(0)';
    document.getElementById('intro-skip').style.display = 'none';
  } else {
    let delay = 400;
    missionIds.forEach((id) => {
      setTimeout(() => document.getElementById(id).classList.add('vis'), delay);
      delay += 480;
    });
    setTimeout(() => {
      btn.style.transition = 'opacity 1.2s ease, transform 1.2s ease, border-color 0.4s, color 0.4s, box-shadow 0.4s';
      btn.style.opacity = '1';
      btn.style.transform = 'translateY(0)';
      document.getElementById('intro-skip').style.opacity = '0.6';
    }, delay + 300);
  }
}

function skipToTitle() {
  // Stop narrator audio and invalidate any pending TTS fetches.
  stopNarrator();

  if (narratorTimeout) clearTimeout(narratorTimeout);
  // Point past the last beat so any stray timeout exits immediately.
  narratorBeat = NARRATOR_BEATS.length;

  document.getElementById('ncursor').style.display = 'none';

  const ns = document.getElementById('narrator-screen');
  ns.style.transition = 'opacity 0.5s';
  ns.style.opacity = '0';
  setTimeout(() => showTitleCard(true), 500);
}

// ── Enter the game ──
function startGame() {
  const ov = document.getElementById('intro');
  ov.style.transition = 'opacity 1.5s';
  ov.style.opacity = '0';
  startAmbient(); // begin the ambient soundscape
  setTimeout(() => {
    ov.style.display = 'none';
    gameState.running = true;
  }, 1500);
}

// ── Wiring ──
export function initIntro() {
  const startOverlay = document.getElementById('start-overlay');

  // Flames behind the very first screen.
  initFlameParticles('particles-js', 80);

  startOverlay.addEventListener('click', () => {
    resumeAmbientIfSuspended();

    // Tiny silent clip unlocks HTML5 Audio on iOS / Safari.
    const silentAudio = new Audio('data:audio/mp3;base64,//NExAAAAANIAAAAAExBTUUzLjEwMKqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq');
    silentAudio.play().catch((e) => console.log('Silent audio unlock failed:', e));

    startOverlay.style.opacity = '0';
    setTimeout(() => startOverlay.remove(), 1000);

    runIntro();
  }, { once: true });

  document.getElementById('intro-skip').addEventListener('click', skipToTitle);
  document.getElementById('enter-btn').addEventListener('click', startGame);
}
