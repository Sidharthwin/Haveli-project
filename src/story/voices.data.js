// ═══════════════════════════════════════════════════════════
// CASTING — who sounds like what. Six Groq Orpheus voices
// (autumn, diana, hannah · austin, daniel, troy) cover nine
// roles, told apart by speed and echo. `gender` and `pitch`
// guide the browser fallback. Changing `voice` or `direction`
// means re-running scripts/generate-voices.mjs.
// ═══════════════════════════════════════════════════════════
export const VOICES = {
  narrator: { voice: 'daniel', rate: 0.9, echo: 0.25, gender: 'male', pitch: 0.8 },
  hindi: { browserOnly: true, lang: 'hi-IN', gender: 'female', pitch: 1 },
  ratan: { voice: 'troy', rate: 0.86, echo: 0.3, gender: 'male', pitch: 0.7 },
  savitri: { voice: 'hannah', rate: 0.9, echo: 0.25, gender: 'female', pitch: 0.9 },
  vikram: { voice: 'austin', rate: 1, echo: 0.18, gender: 'male', pitch: 1 },
  meera: { voice: 'diana', rate: 0.95, echo: 0.25, gender: 'female', pitch: 1.1 },
  arjun: { voice: 'troy', rate: 1.02, echo: 0.18, gender: 'male', pitch: 0.9 },
  kamla: { voice: 'autumn', rate: 0.86, echo: 0.45, direction: '[whispering]', gender: 'female', pitch: 0.95 },
  devraj: { voice: 'austin', rate: 0.9, echo: 0.15, gender: 'male', pitch: 0.85 },
  priya: { voice: 'hannah', rate: 1, echo: 0.15, gender: 'female', pitch: 1.05 },
};
