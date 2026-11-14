// ═══════════════════════════════════════════════════════════
// FEEDBACK — small shared UI helpers: toast notifications and
// the typewriter text effect used across panels.
// ═══════════════════════════════════════════════════════════

export function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

// ── Typewriter (one active at a time; skipping completes the text) ──
let twInterval = null;
let twFinish = null;

export function typewriter(text, id, speed = 16) {
  skipTypewriter();
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = '';
  let i = 0;

  twFinish = () => { el.textContent = text; };

  twInterval = setInterval(() => {
    if (i < text.length) {
      el.textContent = text.slice(0, i + 1);
      i++;
    } else {
      skipTypewriter();
    }
  }, speed);
}

export function skipTypewriter() {
  if (twInterval) { clearInterval(twInterval); twInterval = null; }
  if (twFinish) { twFinish(); twFinish = null; }
}
