// ═══════════════════════════════════════════════════════════
// SPEECH — browser side of the voice system: Web Audio playback,
// the Groq request and the speechSynthesis fallback.
// ═══════════════════════════════════════════════════════════
import { createSpeaker } from './speechCore.js';
import { setSpeaking } from './audio.js';
import { VOICES } from '../story/voices.data.js';
import CLIPS from '../story/voiceClips.json';

const KEY = import.meta.env.VITE_GROQ_API_KEY || '';
const STORE = 'haveli.voice';

let ctx = null;
let source = null;
let finish = null; // resolves whatever is currently playing

function context() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

async function decode(response) {
  if (!response.ok) {
    throw Object.assign(new Error(`voice ${response.status}`), {
      retryAfter: Number(response.headers.get('retry-after')) || undefined,
    });
  }
  return context().decodeAudioData(await response.arrayBuffer());
}

const loadClip = async (file) => decode(await fetch(`${import.meta.env.BASE_URL}voice/${file}`));

const synthesize = KEY
  ? async (input, voice) =>
      decode(
        await fetch('https://api.groq.com/openai/v1/audio/speech', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
          body: JSON.stringify({ model: 'canopylabs/orpheus-v1-english', voice, input, response_format: 'wav' }),
          signal: AbortSignal.timeout(12000),
        })
      )
  : null;

function play(buffer, cast) {
  const ac = context();
  return new Promise((resolve) => {
    source = ac.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = cast.rate || 1;
    const out = ac.createGain();
    out.gain.value = 1 / (1 + (cast.echo || 0)); // headroom so voice + echo cannot clip
    out.connect(ac.destination);
    source.connect(out);
    const delay = ac.createDelay();
    delay.delayTime.value = 0.09;
    const wet = ac.createGain();
    wet.gain.value = cast.echo || 0;
    source.connect(delay).connect(wet).connect(out);
    finish = () => {
      finish = null;
      out.disconnect();
      resolve();
    };
    const done = finish;
    source.onended = () => setTimeout(() => finish === done && done(), 120);
    source.start();
  });
}

const FEMALE = /female|samantha|veena|lekha|karen|moira|tessa|zira|heera|kalpana|swara|neerja|tara/i;
const MALE = /\bmale\b|daniel|rishi|alex|fred|david|ravi|hemant|george|aaron|arthur|aman/i;

function voiceList() {
  const synth = window.speechSynthesis;
  const now = synth.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => resolve(synth.getVoices());
    synth.addEventListener('voiceschanged', done, { once: true });
    setTimeout(done, 1000);
  });
}

async function browserSpeak(text, cast) {
  if (!window.speechSynthesis) return false;
  const voices = await voiceList();
  const lang = cast.lang?.slice(0, 2) || 'en';
  const inLang = voices.filter((v) => v.lang.startsWith(lang));
  if (!inLang.length && cast.lang) return false;
  const match = cast.gender === 'female' ? FEMALE : MALE;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice =
    inLang.find((v) => v.lang.endsWith('IN') && match.test(v.name)) ||
    inLang.find((v) => match.test(v.name)) ||
    inLang[0] ||
    null;
  utterance.lang = cast.lang || utterance.voice?.lang || 'en-IN';
  utterance.pitch = cast.pitch || 1;
  utterance.rate = 0.9;
  return new Promise((resolve) => {
    // Some browsers never fire `end`; the timer keeps the game moving.
    const guard = setTimeout(() => finish?.(), text.length * 130 + 3000);
    let heard = false; // some embedded browsers fire `end` without ever speaking
    utterance.onstart = () => { heard = true; };
    finish = () => {
      finish = null;
      clearTimeout(guard);
      resolve(heard);
    };
    const done = finish;
    utterance.onend = () => finish === done && done();
    utterance.onerror = () => {
      heard = false;
      if (finish === done) done();
    };
    window.speechSynthesis.speak(utterance);
  });
}

function halt() {
  try { source?.stop(); } catch { /* never started */ }
  source = null;
  window.speechSynthesis?.cancel();
  finish?.();
}

const speaker = createSpeaker({ casting: VOICES, clips: CLIPS, loadClip, synthesize, play, browserSpeak, halt });

function stored() {
  try { return localStorage.getItem(STORE); } catch { return null; }
}
if (stored() === 'off') speaker.setEnabled(false);

let speaking = 0;
export async function speak(role, text) {
  const mine = ++speaking;
  setSpeaking(speaker.isEnabled());
  const heard = await speaker.speak(role, text);
  if (mine === speaking) setSpeaking(false); // a newer line keeps it hushed
  return heard;
}
export const stopSpeech = () => speaker.stop();
export const isVoiceEnabled = () => speaker.isEnabled();
export function setVoiceEnabled(on) {
  speaker.setEnabled(on);
  try { localStorage.setItem(STORE, on ? 'on' : 'off'); } catch { /* private mode */ }
}
// Call from a click: browsers only allow audio after a user gesture.
export const unlockSpeech = () => context();
