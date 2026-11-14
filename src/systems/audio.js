// ═══════════════════════════════════════════════════════════
// AUDIO MANAGER — two responsibilities:
//  1. Procedural ambient soundscape (drones + wind) via Web Audio.
//  2. Narrator text-to-speech with a "deep haunted voice" effect
//     chain (EQ, compression, delay), with a graceful silent
//     fallback when TTS is blocked or offline.
// ═══════════════════════════════════════════════════════════

// ── Ambient soundscape ──
const AMBIENT_VOLUME = 0.15;
let ambientCtx = null;
let ambientMaster = null;
let ambientMuted = false;

export function setAmbientMuted(muted) {
  ambientMuted = muted;
  if (ambientMaster) {
    ambientMaster.gain.setTargetAtTime(
      muted ? 0 : AMBIENT_VOLUME,
      ambientCtx.currentTime,
      0.1
    );
  }
}

export function isAmbientMuted() {
  return ambientMuted;
}

export function startAmbient() {
  if (ambientCtx) return;
  ambientCtx = new (window.AudioContext || window.webkitAudioContext)();
  const masterGain = ambientCtx.createGain();
  masterGain.gain.value = ambientMuted ? 0 : AMBIENT_VOLUME;
  masterGain.connect(ambientCtx.destination);
  ambientMaster = masterGain;

  const createDrone = (freq, type, lfoFreq) => {
    const osc = ambientCtx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ambientCtx.currentTime);

    const lfo = ambientCtx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(lfoFreq, ambientCtx.currentTime);

    const gainNode = ambientCtx.createGain();
    gainNode.gain.setValueAtTime(0.3, ambientCtx.currentTime);
    lfo.connect(gainNode.gain);

    const filter = ambientCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, ambientCtx.currentTime);

    osc.connect(gainNode);
    gainNode.connect(filter);
    filter.connect(masterGain);

    osc.start();
    lfo.start();
  };

  // Harmonious, ethereal drones (A2 / E3 / A3 / E4)
  createDrone(110, 'sine', 0.1);
  createDrone(164.81, 'sine', 0.12);
  createDrone(220, 'triangle', 0.05);
  createDrone(329.63, 'sine', 0.08);

  // Gentle wind: filtered noise with a slowly sweeping bandpass
  const bufferSize = ambientCtx.sampleRate * 2;
  const noiseBuffer = ambientCtx.createBuffer(1, bufferSize, ambientCtx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;
  const noiseSource = ambientCtx.createBufferSource();
  noiseSource.buffer = noiseBuffer;
  noiseSource.loop = true;

  const noiseFilter = ambientCtx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.setValueAtTime(300, ambientCtx.currentTime);
  noiseFilter.Q.setValueAtTime(1.0, ambientCtx.currentTime);

  const noiseLfo = ambientCtx.createOscillator();
  noiseLfo.type = 'sine';
  noiseLfo.frequency.setValueAtTime(0.08, ambientCtx.currentTime);
  const noiseLfoGain = ambientCtx.createGain();
  noiseLfoGain.gain.setValueAtTime(400, ambientCtx.currentTime);
  noiseLfo.connect(noiseLfoGain);
  noiseLfoGain.connect(noiseFilter.frequency);

  const noiseVol = ambientCtx.createGain();
  noiseVol.gain.setValueAtTime(0.015, ambientCtx.currentTime);

  noiseSource.connect(noiseFilter);
  noiseFilter.connect(noiseVol);
  noiseVol.connect(masterGain);

  noiseSource.start();
  noiseLfo.start();
}

export function resumeAmbientIfSuspended() {
  if (ambientCtx && ambientCtx.state === 'suspended') ambientCtx.resume();
}

// ── Narrator TTS ──
let currentAudio = null;
let audioContext = null;
let audioSource = null;
let speechToken = 0;

function initNarratorContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
}

/**
 * Speak a narrator line with the deep processed voice.
 * @param {string} text
 * @param {() => void} onEnd called when playback finishes (or, if TTS
 *        fails, after a reading-time fallback delay).
 */
export async function speakNarrator(text, onEnd) {
  speechToken++;
  const myToken = speechToken;

  stopNarrator(false);

  // StreamElements TTS (Amazon Polly "Brian") — deep UK male voice.
  const url = `https://api.streamelements.com/kappa/v2/speech?voice=Brian&text=${encodeURIComponent(text)}`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('TTS fetch failed');
    const blob = await response.blob();
    if (myToken !== speechToken) return; // superseded by a newer line / skip

    const blobUrl = URL.createObjectURL(blob);
    currentAudio = new Audio(blobUrl);

    // Slower playback (with pitch shift) for gravitas.
    currentAudio.preservesPitch = false;
    if (currentAudio.mozPreservesPitch !== undefined) currentAudio.mozPreservesPitch = false;
    if (currentAudio.webkitPreservesPitch !== undefined) currentAudio.webkitPreservesPitch = false;
    currentAudio.playbackRate = 0.78;

    initNarratorContext();
    audioSource = audioContext.createMediaElementSource(currentAudio);

    // ── Emotional deep-voice chain ──
    const trebleCut = audioContext.createBiquadFilter(); // remove harshness
    trebleCut.type = 'highshelf';
    trebleCut.frequency.value = 5000;
    trebleCut.gain.value = -8;

    const midWarm = audioContext.createBiquadFilter(); // body at 300–800Hz
    midWarm.type = 'peaking';
    midWarm.frequency.value = 500;
    midWarm.Q.value = 0.8;
    midWarm.gain.value = 6;

    const bassNode = audioContext.createBiquadFilter(); // deep foundation
    bassNode.type = 'lowshelf';
    bassNode.frequency.value = 220;
    bassNode.gain.value = 18;

    const compressor = audioContext.createDynamicsCompressor(); // tame the bass, lift whispers
    compressor.threshold.value = -24;
    compressor.knee.value = 12;
    compressor.ratio.value = 12;
    compressor.attack.value = 0.01;
    compressor.release.value = 0.25;

    const delayNode = audioContext.createDelay(); // haunting thickness
    delayNode.delayTime.value = 0.06;
    const delayGain = audioContext.createGain();
    delayGain.gain.value = 0.45;

    const masterGain = audioContext.createGain();
    masterGain.gain.value = 1.4;

    // source → trebleCut → midWarm → bass → compressor → master → out
    //                                       compressor → delay → master
    audioSource.connect(trebleCut);
    trebleCut.connect(midWarm);
    midWarm.connect(bassNode);
    bassNode.connect(compressor);
    compressor.connect(masterGain);
    compressor.connect(delayNode);
    delayNode.connect(delayGain);
    delayGain.connect(masterGain);
    masterGain.connect(audioContext.destination);

    currentAudio.onended = () => {
      if (myToken === speechToken) onEnd?.();
    };

    await currentAudio.play();
  } catch (err) {
    console.warn('TTS Audio Playback blocked or failed:', err);
    if (myToken === speechToken) {
      setTimeout(() => onEnd?.(), text.length * 80 + 500);
    }
  }
}

// Stop narrator playback and invalidate pending fetches (used by Skip).
export function stopNarrator(invalidate = true) {
  if (invalidate) speechToken++;
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (audioSource) {
    audioSource.disconnect();
    audioSource = null;
  }
}
