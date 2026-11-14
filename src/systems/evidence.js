// ═══════════════════════════════════════════════════════════
// EVIDENCE SYSTEM — watches each séance exchange for keywords
// and unearths that character's evidence item: adds it to the
// journal panel, updates HUD counters, and turns the orb green.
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
    setTimeout(() => addEvidence(trigger.ev), 800);
  }
}

export function addEvidence(ev) {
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

  // Turn the active character's orb green to mark it complete.
  interactables.forEach((orb) => {
    if (orb.userData.key === gameState.activeChar) {
      orb.material.color.setHex(0x44ff88);
      orb.material.emissive.setHex(0x22aa55);
    }
  });
}
