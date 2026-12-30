// ═══════════════════════════════════════════════════════════
// INTRO SEQUENCE — all of it over the live haveli:
//   1. First page (title and menu; the click unlocks audio)
//   2. Narration, line by line, with the narrator's voice
//   3. Mission card with the four truths, then the game.
// ═══════════════════════════════════════════════════════════
import { NARRATOR_BEATS } from '../story/narrator.data.js';
import { gameState } from '../core/state.js';
import { startAmbient, setSoundScene } from '../systems/audio.js';
import { speak, stopSpeech, unlockSpeech } from '../systems/speech.js';
import { endTitle } from './titleCamera.js';

let narratorBeat = 0;
let narratorTimeout = null;

// ── Narrator playback ──
function runIntro() {
  narratorBeat = 0;
  document.getElementById('ncursor').style.display = 'inline-block';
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

    // Advance when the voice line ends. If nothing could be spoken
    // (voice off, blocked, no Hindi voice), wait a reading time instead.
    const index = narratorBeat;
    let nextBeatTriggered = false;
    const triggerNext = () => {
      // The index check ignores timers left over after Skip.
      if (nextBeatTriggered || narratorBeat !== index) return;
      nextBeatTriggered = true;
      if (beat.divider) {
        setTimeout(() => divEl.classList.add('open'), 300);
      }
      const hold = beat.divider ? 1400 : 700;
      narratorTimeout = setTimeout(() => {
        if (narratorBeat !== index) return;
        narratorBeat++;
        playNextBeat();
      }, hold);
    };

    const readingMs = beat.text.length * 80 + 1200;
    const shownAt = Date.now();
    speak(beat.style === 'hindi' ? 'hindi' : 'narrator', beat.text).then((spoken) => {
      setTimeout(triggerNext, spoken ? 0 : Math.max(0, readingMs - (Date.now() - shownAt)));
    });
    // Safety net if audio stalls.
    setTimeout(triggerNext, beat.text.length * 150 + 8000);
  }, 600);
}

// ── Title card ──
function showTitleCard(fromSkip) {
  document.getElementById('intro-skip').style.display = 'none';
  document.getElementById('intro-title-card').classList.add('vis');
  document.getElementById('mission-box').classList.add('vis');

  const missionIds = ['m1', 'm2', 'm3', 'm4'];
  const btn = document.getElementById('enter-btn');

  if (fromSkip) {
    missionIds.forEach((id, i) => {
      setTimeout(() => document.getElementById(id).classList.add('vis'), i * 200);
    });
    btn.style.transition = 'opacity 0.8s, transform 0.8s';
    btn.style.opacity = '1';
    btn.style.transform = 'translateY(0)';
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
    }, delay + 300);
  }
}

function skipToTitle() {
  stopSpeech();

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
  ov.classList.add('blackout'); // hide the camera's jump to the entrance
  setTimeout(() => {
    endTitle();
    setSoundScene('house');
    gameState.running = true;
    ov.style.transition = 'opacity 1.8s';
    ov.style.opacity = '0';
    ov.style.pointerEvents = 'none';
    setTimeout(() => { ov.style.display = 'none'; }, 1800);
  }, 900);
}

// ── Wiring ──
export function initIntro() {
  const page = document.getElementById('start-overlay');
  let left = false;
  const leave = (next) => {
    if (left) return;
    left = true;
    unlockSpeech();
    startAmbient();
    page.classList.add('leaving');
    document.getElementById('intro').classList.add('open');
    setTimeout(() => page.remove(), 1200);
    next();
  };
  document.getElementById('so-begin').addEventListener('click', () => leave(runIntro));
  document.getElementById('so-skip').addEventListener('click', () => leave(skipToTitle));
  document.getElementById('so-begin').focus({ preventScroll: true });

  document.getElementById('intro-skip').addEventListener('click', skipToTitle);
  document.getElementById('enter-btn').addEventListener('click', startGame, { once: true });
}
