// ═══════════════════════════════════════════════════════════
// EVIDENCE SYSTEM — watches each séance exchange for keywords
// and unearths that character's evidence item: adds it to the
// journal panel, updates HUD counters, and brings the ghost peace.
// ═══════════════════════════════════════════════════════════
import { EVIDENCE } from '../story/evidence.data.js';
import { gameState, foundIds } from '../core/state.js';
import { interactables } from '../world/haveli.js';
import { showToast } from '../ui/feedback.js';
import { openDetail } from '../ui/detailModal.js';

const TOTAL = Object.keys(EVIDENCE).length; // 8

// Called after every answered question with "question + answer" text.
export function checkEvidence(text, characterKey) {
  const trigger = EVIDENCE[characterKey];
  if (!trigger || foundIds.has(trigger.ev.id)) return;
  const low = text.toLowerCase();
  if (trigger.keywords.some((k) => low.includes(k))) {
    setTimeout(() => addEvidence(trigger.ev, characterKey), 800);
  }
}

export function addEvidence(ev, characterKey) {
  foundIds.add(ev.id);
  gameState.secretsFound++;

  const list = document.getElementById('ev-list');
  // Remove the "Speak to the ancestors" placeholder on first find.
  if (list.querySelector('div[style]')) list.innerHTML = '';

  const item = document.createElement('div');
  item.className = 'ev-item';
  item.onclick = () => openDetail(ev.name, ev.detail);
  item.innerHTML = `<div class="ev-icon">${ev.icon}</div><div class="ev-name">${ev.name}</div><div class="ev-desc">${ev.desc}</div>`;
  item.style.cssText = 'opacity:0;transform:translateX(15px);transition:all 0.5s';
  list.appendChild(item);
  setTimeout(() => { item.style.opacity = '1'; item.style.transform = 'translateX(0)'; }, 50);

  const n = foundIds.size;
  document.getElementById('ev-count').textContent = `${n} / ${TOTAL} UNCOVERED`;
  document.getElementById('hud-secrets').textContent = `${n} OF ${TOTAL} SECRETS UNEARTHED`;
  document.getElementById('progress-fill').style.width = `${(n / TOTAL) * 100}%`;

  showToast(`✦ SECRET RECOVERED: ${ev.name}`);

  // The cold ghost warms to gold once its truth is told.
  interactables.find((i) => i.userData.key === characterKey)?.userData.ghost.setFound();
}
