// ═══════════════════════════════════════════════════════════
// SOUNDSCAPE — the haveli at night, made entirely in Web Audio.
//
//   house bus : low clashing drone, howling wind, a far-off
//               sarangi, and stray sounds (bell, creak, knock,
//               whisper, a child's anklet)
//   hush bus  : what is left while someone speaks: slow breath
//               and a faint heartbeat
//
// When a voice starts, the house sinks in pitch as if slowing to
// a stop, then falls almost silent and the hush takes over.
// ═══════════════════════════════════════════════════════════

const MASTER = 0.55;
const HOUSE = { title: 0.8, house: 1, seance: 0.4 };

let ctx = null;
let master, house, hush, reverb, slow, dreadGain;
let noise = null;
let muted = false;
let speaking = false;
let scene = 'title';
let dread = 0;
let nextBeat = 0;
let nextPhrase = 0;
let nextStray = 0;

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// ── Small building blocks ──
function gain(value, out) {
  const g = ctx.createGain();
  g.gain.value = value;
  if (out) g.connect(out);
  return g;
}
function filter(type, freq, q, out) {
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  f.connect(out);
  return f;
}
function osc(type, freq, out, start = 0, stop = 0) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  o.connect(out);
  o.start(start);
  if (stop) o.stop(stop);
  return o;
}
function lfo(freq, depth, param) {
  const g = gain(depth);
  g.connect(param);
  osc('sine', freq, g);
}
function hiss(out, start = 0, stop = 0) {
  const s = ctx.createBufferSource();
  s.buffer = noise;
  s.loop = true;
  s.connect(out);
  s.start(start, Math.random() * 3);
  if (stop) s.stop(stop);
  return s;
}
// Rise to `peak`, then fade to silence.
function swell(param, at, attack, peak, release) {
  param.setValueAtTime(0.0001, at);
  param.exponentialRampToValueAtTime(peak, at + attack);
  param.exponentialRampToValueAtTime(0.0001, at + attack + release);
}

function buildRoom() {
  const rate = ctx.sampleRate;
  noise = ctx.createBuffer(1, rate * 4, rate);
  const n = noise.getChannelData(0);
  for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;

  const len = Math.floor(rate * 4.2);
  const impulse = ctx.createBuffer(2, len, rate);
  for (let c = 0; c < 2; c++) {
    const d = impulse.getChannelData(c);
    let low = 0;
    for (let i = 0; i < len; i++) {
      const k = i / len;
      low += ((Math.random() * 2 - 1) - low) * (0.6 - k * 0.5); // stone swallows the highs
      d[i] = low * Math.pow(1 - k, 3);
    }
  }
  reverb = ctx.createConvolver();
  reverb.buffer = impulse;
}

export function startAmbient() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -10;
  limiter.ratio.value = 12;
  limiter.connect(ctx.destination);
  master = gain(0.0001, limiter);
  buildRoom();
  house = gain(0.0001, master);
  hush = gain(0.0001, master);
  reverb.connect(gain(0.9, house));

  // Everything pitched in the house follows this one control (cents).
  slow = ctx.createConstantSource();
  slow.offset.value = 0;
  slow.start();

  // ── Drone: a semitone and a tritone rubbing against the root ──
  const tone = filter('lowpass', 260, 3, gain(0.2, house));
  tone.connect(gain(0.25, reverb));
  lfo(0.031, 130, tone.frequency);
  [[55, 'sawtooth', 0.34], [55.4, 'sawtooth', 0.3], [58.27, 'triangle', 0.3], [77.78, 'sawtooth', 0.1], [110.6, 'triangle', 0.18]].forEach(([f, type, level], i) => {
    const g = gain(level, tone);
    lfo(0.05 + i * 0.017, level * 0.6, g.gain);
    slow.connect(osc(type, f, g).detune);
  });

  // ── Wind moaning through the stone lattices ──
  [[380, 7, 0.11, 0.043, 170], [720, 12, 0.05, 0.071, 290]].forEach(([f, q, level, speed, sweep]) => {
    const g = gain(level, house);
    g.connect(gain(0.5, reverb));
    const band = filter('bandpass', f, q, g);
    lfo(speed, sweep, band.frequency);
    lfo(speed * 1.7, level * 0.7, g.gain);
    hiss(band);
  });

  // ── Dread: thin high strings, heard only when something is near ──
  dreadGain = gain(0, house);
  dreadGain.connect(gain(0.6, reverb));
  const thin = filter('bandpass', 1500, 1.2, dreadGain);
  [932, 988, 1047, 1109].forEach((f, i) => {
    const o = osc('sawtooth', f, gain(0.05, thin));
    lfo(4.6 + i * 0.7, 14, o.detune);
    slow.connect(o.detune);
  });

  // ── Hush: someone breathing close by ──
  const breath = gain(0.03, hush);
  lfo(0.19, 0.026, breath.gain);
  hiss(filter('bandpass', 480, 0.8, breath));

  const now = ctx.currentTime;
  master.gain.setTargetAtTime(muted ? 0 : MASTER, now, 1.2);
  nextPhrase = now + 5;
  nextStray = now + 9;
  mix();
  setInterval(tick, 200);
  document.addEventListener('visibilitychange', () => (document.hidden ? ctx.suspend() : ctx.resume()));
}

// ── Sounds that come and go ──

// A bowed string far away, sliding between notes of Todi, a raga of dread.
const TODI = [220, 233.08, 261.63, 311.13, 329.63, 349.23, 415.3, 440];
function sarangi(at) {
  const g = gain(0, filter('lowpass', 1300, 0.8, gain(0.05, house)));
  g.connect(gain(0.32, reverb));
  let i = Math.floor(rand(2, 6));
  const notes = Math.floor(rand(2, 5));
  let when = at;
  const a = osc('sawtooth', TODI[i], g, at), b = osc('triangle', TODI[i] * 1.004, g, at);
  [a, b].forEach((o) => { slow.connect(o.detune); });
  const wobble = gain(11);
  osc('sine', 5.1, wobble, at);
  wobble.connect(a.detune);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(0.32, at + 1.1);
  for (let k = 0; k < notes; k++) {
    when += rand(1.3, 2.6);
    i = Math.max(0, Math.min(TODI.length - 1, i + pick([-2, -1, -1, 1])));
    a.frequency.setTargetAtTime(TODI[i], when, 0.22);
    b.frequency.setTargetAtTime(TODI[i] * 1.004, when, 0.24);
  }
  g.gain.setTargetAtTime(0.0001, when + 1, 0.8);
  [a, b].forEach((o) => o.stop(when + 6));
  return when + 6 - at;
}

function bell(at) {
  [[1, 0.2, 7], [2.0, 0.09, 5], [2.76, 0.1, 4], [5.4, 0.05, 1.8], [1.19, 0.08, 6]].forEach(([ratio, level, tail]) => {
    const g = gain(0, reverb);
    swell(g.gain, at, 0.008, level, tail);
    slow.connect(osc('sine', 196 * ratio, g, at, at + tail + 0.2).detune);
  });
}
function creak(at) {
  const out = gain(0, reverb);
  out.connect(gain(0.4, house));
  const long = rand(0.9, 1.7);
  swell(out.gain, at, long * 0.6, 0.34, long * 0.5);
  const body = filter('bandpass', rand(420, 760), 9, out);
  const o = osc('sawtooth', 38, body, at, at + long * 1.2);
  for (let k = 0; k < 9; k++) o.frequency.linearRampToValueAtTime(rand(28, 88), at + (long * (k + 1)) / 9);
}
function knock(at) {
  const hits = pick([1, 2, 3]);
  for (let k = 0; k < hits; k++) {
    const t = at + k * rand(0.42, 0.55);
    const g = gain(0, reverb);
    g.connect(gain(0.3, house));
    swell(g.gain, t, 0.004, 0.75, 0.22);
    const o = osc('sine', 118, g, t, t + 0.4);
    o.frequency.exponentialRampToValueAtTime(52, t + 0.16);
  }
}
function whisper(at) {
  const pan = ctx.createStereoPanner();
  pan.pan.value = pick([-0.85, 0.85]);
  pan.connect(gain(0.8, house));
  pan.connect(gain(0.25, reverb));
  let t = at;
  for (let k = 0; k < Math.floor(rand(4, 8)); k++) {
    const long = rand(0.09, 0.24);
    const g = gain(0, pan);
    swell(g.gain, t, long * 0.4, rand(0.05, 0.12), long * 0.7);
    hiss(filter('bandpass', rand(1500, 3600), 3.5, g), t, t + long * 1.3);
    t += long + rand(0.02, 0.12);
  }
}
// Sundar's anklet: five small bells, running.
function anklet(at) {
  const pan = ctx.createStereoPanner();
  pan.connect(reverb);
  const side = pick([-1, 1]);
  pan.pan.setValueAtTime(side * 0.9, at);
  pan.pan.linearRampToValueAtTime(-side * 0.7, at + 2.2);
  for (let step = 0; step < 6; step++) for (let j = 0; j < 4; j++) {
    const t = at + step * 0.34 + rand(0, 0.07);
    const g = gain(0, pan);
    swell(g.gain, t, 0.003, 0.028, rand(0.12, 0.3));
    osc('sine', rand(3900, 6800), g, t, t + 0.4);
  }
}
function heartbeat(at, level, out) {
  [[0, 1], [0.27, 0.65]].forEach(([d, k]) => {
    const g = gain(0, out);
    swell(g.gain, at + d, 0.015, level * k, 0.2);
    const o = osc('sine', 82, g, at + d, at + d + 0.35);
    o.frequency.exponentialRampToValueAtTime(41, at + d + 0.18);
  });
}

// A falling breath as the Watcher slips away.
export function playWatcher() {
  if (!ctx) return;
  const now = ctx.currentTime;
  const g = gain(0, house);
  g.connect(gain(0.5, reverb));
  swell(g.gain, now, 0.5, 0.4, 2.7);
  [[82, 38], [87, 40]].forEach(([from, to]) => osc('triangle', from, g, now, now + 3.3).frequency.exponentialRampToValueAtTime(to, now + 3));
  const band = filter('bandpass', 1400, 5, g);
  band.frequency.exponentialRampToValueAtTime(300, now + 2.8);
  hiss(band, now, now + 3.3);
}

function tick() {
  if (ctx.state !== 'running') return;
  const now = ctx.currentTime;
  if (now >= nextBeat) {
    if (speaking) heartbeat(now + 0.05, 0.16, hush);
    else if (dread > 0.25) heartbeat(now + 0.05, 0.3 + dread * 0.45, house);
    nextBeat = now + (speaking ? 1.6 : 1.25 - dread * 0.55);
  }
  // Nothing new begins while someone is talking.
  if (speaking) {
    nextPhrase = Math.max(nextPhrase, now + 4);
    nextStray = Math.max(nextStray, now + 5);
    return;
  }
  if (now >= nextPhrase) nextPhrase = now + sarangi(now + 0.05) + rand(7, 17);
  if (now >= nextStray) {
    pick([bell, creak, creak, knock, whisper, whisper, anklet])(now + 0.05);
    nextStray = now + rand(7, 18);
  }
}

// ── Mixing ──
function glide(param, value, tau, delay = 0) {
  const at = ctx.currentTime + delay;
  if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(ctx.currentTime);
  else param.cancelScheduledValues(ctx.currentTime);
  param.setTargetAtTime(value, at, tau);
}
function mix() {
  if (!ctx) return;
  if (speaking) {
    glide(slow.offset, -900, 0.35); // winds down…
    glide(house.gain, 0.035, 0.3); // …and all but stops
    glide(hush.gain, 1, 0.8);
  } else {
    // Wait a moment, so short gaps between lines stay quiet.
    glide(slow.offset, 0, 1.4, 1);
    glide(house.gain, HOUSE[scene], 1.5, 1);
    glide(hush.gain, 0.0001, 0.6, 0.8);
  }
}

export function setSpeaking(on) {
  if (speaking === on) return;
  speaking = on;
  mix();
}
// 'title' | 'house' | 'seance'
export function setSoundScene(name) {
  scene = name;
  mix();
}
export function setSoundDread(level) {
  if (!ctx || Math.abs(level - dread) < 0.01) return;
  dread = level;
  dreadGain.gain.setTargetAtTime(level * level * 0.5, ctx.currentTime, 0.5);
}
export function setAmbientMuted(value) {
  muted = value;
  if (ctx) glide(master.gain, muted ? 0 : MASTER, 0.1);
}
export const isAmbientMuted = () => muted;
