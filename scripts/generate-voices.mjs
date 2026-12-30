// Records every fixed line (intro narration, official histories) with
// Groq and saves it to public/voice/. Safe to re-run: existing clips are
// skipped, so a daily limit just means running it again later.
//   npm run voices
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { NARRATOR_BEATS } from '../src/story/narrator.data.js';
import { CHARS } from '../src/story/characters.data.js';
import { VOICES } from '../src/story/voices.data.js';
import { splitText, clipId } from '../src/systems/speechCore.js';

const root = new URL('../', import.meta.url);
const outDir = new URL('public/voice/', root);
const manifestUrl = new URL('src/story/voiceClips.json', root);
const key = readFileSync(new URL('.env', root), 'utf8').match(/^VITE_GROQ_API_KEY=(.+)$/m)?.[1].trim();
if (!key) throw new Error('VITE_GROQ_API_KEY is missing from .env');

const lines = [
  ...NARRATOR_BEATS.filter((b) => b.style !== 'hindi').map((b) => ['narrator', b.text]),
  ...Object.entries(CHARS).map(([role, c]) => [role, c.surface]),
];
const jobs = new Map();
for (const [role, text] of lines) {
  const { voice, direction = '' } = VOICES[role];
  for (const chunk of splitText(text)) {
    jobs.set(clipId(voice, direction, chunk), { voice, input: direction ? `${direction} ${chunk}` : chunk });
  }
}

mkdirSync(outDir, { recursive: true });
const old = JSON.parse(readFileSync(manifestUrl, 'utf8'));
const manifest = {};
for (const id of jobs.keys()) {
  if (old[id] && existsSync(new URL(old[id], outDir))) manifest[id] = old[id];
}
const save = () => writeFileSync(manifestUrl, JSON.stringify(manifest, null, 2) + '\n');

for (const [id, { voice, input }] of jobs) {
  if (manifest[id]) continue;
  let res;
  for (let serverErrors = 0; ; ) {
    res = await fetch('https://api.groq.com/openai/v1/audio/speech', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model: 'canopylabs/orpheus-v1-english', voice, input, response_format: 'wav' }),
    });
    if (res.status >= 500 && ++serverErrors <= 3) {
      await new Promise((r) => setTimeout(r, serverErrors * 3000));
      continue;
    }
    const wait = Number(res.headers.get('retry-after'));
    if (res.status !== 429 || !wait || wait > 90) break;
    await new Promise((r) => setTimeout(r, (wait + 1) * 1000));
  }
  if (!res.ok) {
    console.error(`Stopped: ${res.status} ${await res.text()}`);
    process.exitCode = 1;
    break;
  }
  const wav = new URL(`${id}.wav`, outDir);
  writeFileSync(wav, Buffer.from(await res.arrayBuffer()));
  let file = `${id}.wav`;
  if (process.platform === 'darwin') {
    // AAC is several times smaller than WAV; afconvert ships with macOS.
    file = `${id}.m4a`;
    execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', fileURLToPath(wav), fileURLToPath(new URL(file, outDir))]);
    rmSync(wav);
  }
  manifest[id] = file;
  save();
}
save();

// Drop recordings of lines that no longer exist in the story.
const keep = new Set(Object.values(manifest));
for (const f of readdirSync(outDir)) if (/^[0-9a-f]{8}\.(wav|m4a)$/.test(f) && !keep.has(f)) rmSync(new URL(f, outDir));
console.log(`${Object.keys(manifest).length} of ${jobs.size} clips ready`);
