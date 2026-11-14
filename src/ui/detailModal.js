// ═══════════════════════════════════════════════════════════
// DETAIL MODAL — full-text inspection of a collected evidence item.
// ═══════════════════════════════════════════════════════════

export function openDetail(title, text) {
  document.getElementById('detail-title').textContent = title;
  document.getElementById('detail-text').textContent = text;
  document.getElementById('detail-modal').classList.add('open');
}

export function closeDetail() {
  document.getElementById('detail-modal').classList.remove('open');
}

export function initDetailModal() {
  document.getElementById('detail-close').addEventListener('click', closeDetail);
}
