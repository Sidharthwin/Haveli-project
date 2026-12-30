// ═══════════════════════════════════════════════════════════
// SÉANCE PANEL — the character interaction window: shows the
// "official history", burns one diya per question, asks the
// dialogue system for an answer, and feeds every exchange to
// the evidence system.
// ═══════════════════════════════════════════════════════════
import { CHARS } from '../story/characters.data.js';
import { gameState, updatePaused } from '../core/state.js';
import { exitPointerLock } from '../core/input.js';
import { interactables } from '../world/haveli.js';
import { startSpiritBurst, stopSpiritBurst } from '../world/spirits.js';
import { generateCharacterResponse } from '../systems/dialogue.js';
import { checkEvidence } from '../systems/evidence.js';
import { speak, stopSpeech } from '../systems/speech.js';
import { setSoundScene } from '../systems/audio.js';
import { showToast, typewriter, skipTypewriter } from './feedback.js';

const QUESTIONS_PER_SEANCE = 5;

export function openCharPanel(key) {
  const c = CHARS[key];
  gameState.activeChar = key;
  gameState.diyasLeft = QUESTIONS_PER_SEANCE;
  updateDiyas();

  if (!gameState.history[key]) gameState.history[key] = [];

  document.getElementById('panel-char-name').textContent = c.name;
  document.getElementById('panel-char-era').textContent = c.era;

  const pt = document.getElementById('panel-text');
  pt.innerHTML = '<span id="panel-text-intro"></span>';

  document.getElementById('interact-panel').style.display = 'block';
  document.getElementById('seance-input').value = '';

  // Spirit particle burst at this character's orb.
  startSpiritBurst(interactables.find((o) => o.userData.key === key));

  updatePaused();
  exitPointerLock();

  // Type out the surface story (the "official" version).
  typewriter(c.surface, 'panel-text-intro');
  setSoundScene('seance');
  speak(key, c.surface);
}

export function closePanel() {
  document.getElementById('interact-panel').style.display = 'none';
  gameState.activeChar = null;
  updatePaused();
  stopSpiritBurst();
  stopSpeech();
  setSoundScene('house');
}

export async function askSpirit() {
  const key = gameState.activeChar;
  if (!key) return;
  if (gameState.diyasLeft <= 0) {
    showToast('THE DIYAS HAVE BURNED OUT');
    return;
  }

  const input = document.getElementById('seance-input');
  const q = input.value.trim();
  if (!q) return;
  input.value = '';

  // Stop any running typewriter and auto-complete its text.
  skipTypewriter();
  stopSpeech();

  gameState.diyasLeft--;
  updateDiyas();

  const txt = document.getElementById('panel-text');
  const body = document.getElementById('panel-body');

  // Show the player's question.
  const qEl = document.createElement('div');
  qEl.style.cssText = 'margin:12px 0 6px; color:rgba(232,213,176,0.4); font-style:italic;';
  qEl.textContent = `You ask: "${q}"`;
  txt.appendChild(qEl);

  // Loading placeholder while the answer is generated.
  const replyEl = document.createElement('div');
  replyEl.style.cssText = 'color:rgba(201,168,76,0.85); margin-bottom:10px; font-style:italic;';
  replyEl.textContent = 'The spirit stirs...';
  txt.appendChild(replyEl);
  body.scrollTop = body.scrollHeight;

  const hist = gameState.history[key];
  hist.push({ role: 'user', content: q });

  try {
    const reply = await generateCharacterResponse(key, q);
    hist.push({ role: 'assistant', content: reply });
    // Stay silent if the player has left this spirit meanwhile.
    if (gameState.activeChar === key) speak(key, reply);

    // Typewriter into replyEl only — never touching the rest of the panel.
    replyEl.textContent = '';
    let i = 0;
    const iv = setInterval(() => {
      if (i < reply.length) {
        replyEl.textContent = reply.slice(0, i + 1);
        i++;
      } else {
        clearInterval(iv);
        checkEvidence(`${q} ${reply}`, key);
      }
      body.scrollTop = body.scrollHeight;
    }, 20);
  } catch {
    replyEl.style.color = 'rgba(180,50,50,0.6)';
    replyEl.textContent = 'The connection is lost. Try again.';
  }
  body.scrollTop = body.scrollHeight;
}

function updateDiyas() {
  for (let i = 1; i <= QUESTIONS_PER_SEANCE; i++) {
    const d = document.getElementById(`d${i}`);
    if (i <= gameState.diyasLeft) d.classList.remove('spent');
    else d.classList.add('spent');
  }
  const n = gameState.diyasLeft;
  document.getElementById('diya-label').textContent =
    n === 0 ? 'The diyas have burned out' : `${n} question${n !== 1 ? 's' : ''} remain`;
}

export function initSeancePanel() {
  document.getElementById('panel-close').addEventListener('click', closePanel);
  document.getElementById('seance-btn').addEventListener('click', askSpirit);
  const input = document.getElementById('seance-input');
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') askSpirit();
  });
  // Typing while the surface story is still typing out completes it.
  input.addEventListener('input', skipTypewriter);
}
