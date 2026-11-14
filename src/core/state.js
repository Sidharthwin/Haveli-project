// ═══════════════════════════════════════════════════════════
// GAME STATE — the single shared mutable state object.
// Every module imports this instead of touching globals, so there
// is exactly one source of truth for "what is happening right now".
// ═══════════════════════════════════════════════════════════
export const gameState = {
  running: false,      // false until the player clicks "Enter the Haveli"
  paused: false,       // true while a séance panel is open
  diyasLeft: 5,        // questions remaining for the current séance
  history: {},         // per-character chat history { key: [{role, content}] }
  secretsFound: 0,
  activeChar: null,    // key of the spirit currently being communed with
};

// IDs of evidence already collected (prevents duplicates).
export const foundIds = new Set();
