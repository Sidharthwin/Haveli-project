// ═══════════════════════════════════════════════════════════
// CINEMATIC NARRATOR — the intro story, told beat by beat.
// Each beat: { text, style ('' | 'gold' | 'big' | 'hindi'),
//              pause (legacy timing hint, ms), speed (ms/char),
//              divider (show ornamental line after this beat) }
// ═══════════════════════════════════════════════════════════
export const NARRATOR_BEATS = [
  // ACT 1 — THE LOSS
  { text: "Your grandmother is dead.", style: '', pause: 800, speed: 38 },
  { text: "She left you her haveli in Rajasthan.", style: '', pause: 2200, speed: 32 },
  { text: "And a note... written the night before she died.", style: '', pause: 3800, speed: 30 },
  { text: '"The haveli holds a debt. Find it. Pay it."', style: 'gold', pause: 5800, speed: 28, divider: true },

  // ACT 2 — THE HAVELI
  { text: "This haveli has stood for one hundred and forty years.", style: '', pause: 2000, speed: 28 },
  { text: "Four generations of the Chaudhary family were born within these walls.", style: '', pause: 3600, speed: 26 },
  { text: "Four generations kept the same silence.", style: 'gold', pause: 5200, speed: 32, divider: true },

  // ACT 3 — THE BETRAYAL
  { text: "1857. India's first war of independence.", style: '', pause: 2000, speed: 34 },
  { text: "The whole country was rising.", style: '', pause: 3400, speed: 34 },
  { text: "Your ancestor — Thakur Ratan Singh — chose a different path.", style: '', pause: 4800, speed: 26 },
  { text: "He gave six names to the British.", style: 'gold', pause: 6400, speed: 36 },
  { text: "Six freedom fighters. Six homes raided at dawn.", style: '', pause: 7800, speed: 30 },
  { text: "One man dragged into the public square and hanged.", style: '', pause: 9200, speed: 28 },
  { text: "His name was Hari Das.", style: 'big', pause: 11000, speed: 42, divider: true },

  // ACT 4 — THE SECRET GRACE
  { text: "But the traitor's wife could not sleep.", style: '', pause: 2200, speed: 32 },
  { text: "Savitri Devi — Ratan's wife — found Hari Das's widow.", style: '', pause: 3800, speed: 28 },
  { text: "Her name was Kamla. She was starving. She was hunted.", style: '', pause: 5400, speed: 28 },
  { text: "Savitri hid her in the cellar beneath this very haveli.", style: 'gold', pause: 7200, speed: 26 },
  { text: "For two years.", style: 'big', pause: 8600, speed: 45 },
  { text: "Fed her from her own plate. Called her sister.", style: '', pause: 10000, speed: 30 },
  { text: "Eventually... helped her escape.", style: 'gold', pause: 11800, speed: 32, divider: true },

  // ACT 5 — THE BURIAL
  { text: "The family buried it all.", style: '', pause: 2000, speed: 36 },
  { text: "Sealed the cellar. Burned the letters. Erased the names.", style: '', pause: 3400, speed: 28 },
  { text: "But Kamla's daughter survived.", style: 'gold', pause: 5000, speed: 32 },
  { text: "Her descendants are alive in Ajmer.", style: '', pause: 6400, speed: 30 },
  { text: "Today.", style: 'big', pause: 7600, speed: 55 },
  { text: "They do not know what happened here.", style: '', pause: 9200, speed: 30 },
  { text: "They do not know why their ancestor disappeared.", style: '', pause: 10800, speed: 28, divider: true },

  // ACT 6 — THE MISSION
  { text: "Your grandmother knew the truth.", style: '', pause: 2200, speed: 30 },
  { text: "She was afraid to speak it.", style: '', pause: 3600, speed: 34 },
  { text: "So she left it to you.", style: 'gold', pause: 4900, speed: 36 },
  { text: "जो दफ़न है वो भूला नहीं", style: 'hindi', pause: 6500, speed: 40 },
  { text: "What is buried... is not forgotten.", style: 'gold', pause: 8200, speed: 32 },
];
