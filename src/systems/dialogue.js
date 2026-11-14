// ═══════════════════════════════════════════════════════════
// DIALOGUE SYSTEM — generates a spirit's answer to a question.
// Tries the Groq AI first (if a key is configured); otherwise
// falls back to the local keyword-matched response engine, which
// never repeats an answer until its pool is exhausted.
//
// BUG FIXED during migration: the legacy code called
// generateCharacterResponse(CHARS[key].prompt, q) — passing the
// prompt TEXT where the character KEY was expected, so the Groq
// path silently never worked. It now receives the key.
// ═══════════════════════════════════════════════════════════
import { CHARS } from '../story/characters.data.js';
import { SPIRIT_RESPONSES } from '../story/responses.data.js';

// Phase 1: key comes from a .env file (never committed) instead of
// being hardcoded in source. Phase 6 moves this call to a backend
// so the key never ships to the browser at all.
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || '';

const GROQ_SYSTEM_PROMPT = `You are a cinematic character dialogue engine designed for emotional voice synthesis.

Your job:
- Every character must reply in a way suitable for voice acting.
- Maintain consistent personality and gender tone.
- Express clear emotional states.
- Keep dialogue immersive and natural.
- Do NOT explain anything.
- Do NOT narrate mechanics.
- Stay fully in character.

Output format MUST be exactly:
[Character Name]
[Gender: Male/Female/Other]
[Emotion: Calm / Angry / Sad / Excited / Whispering / Confident / Afraid / Sarcastic / Breaking]
[Voice Direction: deep / soft / shaky / commanding / cold / playful / slow / fast]
"Dialogue here."

Rules:
- Emotion must match the scene context.
- Voice Direction must match gender and personality.
- Keep sentences natural for speech.
- Avoid long paragraphs.
- Maximum 3–4 lines of dialogue.
- Increase emotional intensity during tense moments.
- Never break format.
- Stay immersive.`;

// ── Groq API call ──
async function callGroqAPI(characterKey, question) {
  const char = CHARS[characterKey];
  if (!char) return null;

  const userMessage = `The player asks the spirit: "${question}"

You are ${char.name} (${char.era}). ${char.prompt}`;

  const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      // llama-3.3-70b-versatile was decommissioned by Groq; gpt-oss-120b
      // is the strongest currently-available chat model. It is a
      // reasoning model, so give it headroom and ask for brief thinking.
      model: 'openai/gpt-oss-120b',
      messages: [
        { role: 'system', content: GROQ_SYSTEM_PROMPT },
        { role: 'user', content: userMessage },
      ],
      max_tokens: 600,
      temperature: 0.85,
      reasoning_effort: 'low',
    }),
  });

  if (!resp.ok) return null;
  const data = await resp.json();
  const raw = data?.choices?.[0]?.message?.content || null;
  if (!raw) return null;

  // Extract the quoted dialogue line(s) from the formatted output.
  const matches = [...raw.matchAll(/"([^"]+)"/g)];
  if (matches.length) return matches.map((m) => m[1]).join(' ');

  // If no quotes found, return the last non-empty line.
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);
  return lines[lines.length - 1] || null;
}

// ── No-repeat picker: shuffled index queues per response pool ──
const responseQueues = {};

function pickNoRepeat(poolKey, pool) {
  if (!responseQueues[poolKey] || responseQueues[poolKey].length === 0) {
    // Rebuild a shuffled index list (Fisher–Yates)
    const indices = pool.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    responseQueues[poolKey] = indices;
  }
  return pool[responseQueues[poolKey].pop()];
}

// ── Public API ──
export async function generateCharacterResponse(characterKey, question) {
  // Try live Groq API first (only if a key is actually configured).
  if (GROQ_API_KEY) {
    try {
      const aiReply = await callGroqAPI(characterKey, question);
      if (aiReply) return aiReply;
    } catch {
      // Network/API failure → fall through to the local engine.
    }
  }

  // Local keyword engine, with a small "the spirit thinks" delay.
  await new Promise((r) => setTimeout(r, 700 + Math.random() * 600));
  const bank = SPIRIT_RESPONSES[characterKey];
  if (!bank) return 'The spirit does not answer.';
  const q = question.toLowerCase();
  for (const [pattern, responses] of Object.entries(bank.keywords)) {
    if (new RegExp(pattern, 'i').test(q)) {
      return pickNoRepeat(`${characterKey}:${pattern}`, responses);
    }
  }
  return pickNoRepeat(`${characterKey}:__fallback__`, bank.fallback);
}
