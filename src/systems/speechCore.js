// ═══════════════════════════════════════════════════════════
// SPEECH CORE — decides how a line gets spoken. No browser APIs
// here, so it can be tested in Node. speech.js supplies them.
// Order per piece: saved clip → Groq → browser voice.
// ═══════════════════════════════════════════════════════════

export function splitText(text, max = 200) {
  const sentences = text.trim().match(/[^.!?।]+[.!?।]+["'”’)]*\s*|[^.!?।]+$/g) || [];
  const parts = [];
  let current = '';
  const add = (piece) => {
    const joined = current ? `${current} ${piece}` : piece;
    if (joined.length <= max) current = joined;
    else {
      if (current) parts.push(current);
      current = piece;
    }
  };
  for (const s of sentences.map((x) => x.trim()).filter(Boolean)) {
    if (s.length <= max) add(s);
    else s.split(/\s+/).forEach(add);
  }
  if (current) parts.push(current);
  return parts;
}

// FNV-1a: names a clip after exactly what was spoken, so edited
// story text never plays a stale recording.
export function clipId(voice, direction, chunk) {
  let h = 0x811c9dc5;
  for (const ch of `${voice}|${direction}|${chunk}`) {
    h = Math.imul(h ^ ch.codePointAt(0), 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

export function createSpeaker({ casting, clips, loadClip, synthesize, play, browserSpeak, halt, now = Date.now }) {
  let token = 0;
  let enabled = true;
  let groqBlockedUntil = 0;

  function stop() {
    token++;
    halt();
  }

  // Returns playable audio, or null when only the browser voice can do it.
  async function fetchAudio(cast, chunk) {
    if (cast.browserOnly) return null;
    const direction = cast.direction || '';
    const file = clips[clipId(cast.voice, direction, chunk)];
    try {
      if (file) return await loadClip(file);
      if (!synthesize || now() < groqBlockedUntil) return null;
      return await synthesize(direction ? `${direction} ${chunk}` : chunk, cast.voice);
    } catch (err) {
      // Back off so a rate limit or bad key is not retried on every line.
      if (!file) groqBlockedUntil = now() + (err?.retryAfter || 30) * 1000;
      return null;
    }
  }

  // Resolves true only if the whole line was heard.
  async function speak(role, text) {
    stop();
    const mine = token;
    const cast = casting[role];
    if (!enabled || !cast) return false;
    for (const chunk of splitText(text)) {
      const audio = await fetchAudio(cast, chunk);
      if (mine !== token) return false;
      try {
        if (audio) await play(audio, cast);
        else if (!(await browserSpeak(chunk, cast))) return false;
      } catch {
        return false;
      }
      if (mine !== token) return false;
    }
    return true;
  }

  return {
    speak,
    stop,
    isEnabled: () => enabled,
    setEnabled(on) {
      enabled = on;
      if (!on) stop();
    },
  };
}
