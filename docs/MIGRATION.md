# Migration Notes — Phase 1 (single file → Vite + ES modules)

Date: 2026-11-14

## What the original was

One 3,032-line `index.html` (preserved at `legacy/index.original.html`)
containing all CSS, all narrative data, the Three.js scene, player controller,
séance/dialogue system, evidence system, audio, and the intro sequence, using
Three.js r128 and particles.js from CDNs.

## What changed

**Nothing about the game itself.** Same story, same eight characters, same
eight evidence items, same haveli geometry, same intro, same sounds, same
visuals. The code was reorganized, not rewritten.

### Architecture

- **Vite** is now the dev server / bundler. Three.js comes from npm
  (`three@0.160.1`) instead of a CDN `<script>` tag. particles.js still loads
  from a CDN because it predates ES modules (candidate for replacement in a
  later phase).
- JavaScript was split into focused modules under `src/` (see README for the
  map). The composition root is `src/main.js`: it is the only file that knows
  about every module, and it wires input callbacks to UI actions so that, for
  example, the input module never imports UI code.
- All narrative content lives in `src/story/*.data.js` as pure data with no
  logic, so story edits can never break game code.
- CSS was split into four stylesheets imported by `main.js` (Vite bundles
  them).
- All inline `onclick="..."` attributes were replaced with
  `addEventListener` calls — required for modules (no globals), and better
  practice anyway.
- The start overlay, previously injected as a giant JS template string, is now
  ordinary markup in `index.html` with its styles in `intro.css`.

### Three.js r128 → 0.160

Modern Three.js changed its default lighting units and color pipeline. To keep
the game looking exactly as before, `src/core/engine.js` sets:

- `THREE.ColorManagement.enabled = false`
- `renderer.outputColorSpace = LinearSRGBColorSpace`
- `renderer.useLegacyLights = true`

These are the legacy-compatibility switches. Phase 3 (lighting/visual rework)
should migrate to the modern physically-based pipeline and re-tune every light,
then remove all three lines.

### Bugs fixed during migration

1. **Groq AI never fired.** The legacy code called
   `generateCharacterResponse(CHARS[key].prompt, q)` — passing the prompt
   *text* where the character *key* was expected, so the character lookup
   failed and every answer silently fell back to the keyword engine. Fixed:
   the key is passed.
2. **Hardcoded API key.** `GROQ_API_KEY` sat in page source. It now comes from
   `import.meta.env.VITE_GROQ_API_KEY` via a git-ignored `.env` file. (Still
   frontend-readable at runtime — the real fix is the Phase 6 backend.)
3. **Missing favicon** caused a 404 on every load. Added a diya-flame SVG.
4. `renderer.setPixelRatio` is now capped at 2 to avoid rendering 9+ megapixel
   frames on retina displays.

### Dead code removed (documented, not lost — it's in `legacy/` and git history)

- `speakSpirit()` and `CHAR_VOICES` (~90 lines): per-character TTS, already
  disconnected by the earlier "remove character TTS" commit; nothing called it.
- Unused `pause`/`speed` fields in narrator beats are retained in the data file
  (they document intended pacing) but, as in the legacy code, the actual pacing
  comes from TTS duration / text length.

---

# Phase 2 + 3 Notes (player systems + world) — done 2026-11-14

## Phase 2 — Player & camera

- **Velocity-based movement** (`src/player/controller.js`): acceleration
  24 m/s², deceleration 16 m/s², max 4.2 m/s, all frame-rate independent.
  Head-bob now scales with actual speed.
- **Collision** (`src/player/collision.js`): the player is a circle tested
  against box colliders (walls, pillars, furniture, door posts) and circle
  colliders (the fountain). Per-axis resolution gives natural wall sliding.
  World-building code registers colliders as it builds geometry.
- **Pause menu** (`src/ui/pauseMenu.js` + `styles/menu.css`): Esc opens it;
  because browsers consume Esc while the pointer is locked, the menu also
  opens on pointer-lock loss (`onPointerLockLost` in `core/input.js`) —
  except when the lock was released for a séance. Has Resume, a working
  ambient-sound toggle, and a controls reference.

## Phase 3 — World & environment

- **Modern lighting pipeline**: removed all three r128 compatibility
  switches. Output is sRGB with ACES tone mapping (exposure 1.25); point
  lights use physical falloff, with legacy intensities scaled once by
  `FLAME_SCALE` in `world/lighting.js` to preserve the balance between
  flames. Ambient + faint cool hemisphere fill keep corners readable.
- **Set dressing per character** (`world/furniture.js`): Ratan's gaddi with
  bolsters and standing lamps under the great portrait; Savitri's shrine
  with diya, bell and marigolds; Vikram's law desk with letters, books and
  a candle; Meera's veena at the fountain (plus lotus discs); Arjun's
  armchair, bottles and a fallen bottle; Kamla's clay diya by the sealed
  door with rubble; Devraj's two full bookshelves and a blueprint on the
  reading table; Priya's letter table with lamp. Solid pieces register
  colliders.
- **Architecture detail** (`world/haveli.js`): ceiling beams, carved pillar
  rings, rugs in every room, ancestral portrait gallery, flanking torches
  for the great portrait, geometry helpers extracted to `world/builders.js`.
- **Dust motes** (`world/dust.js`): 350 faint drifting particles.
- **Groq model updated**: `llama-3.3-70b-versatile` was decommissioned by
  Groq; dialogue now uses `openai/gpt-oss-120b` (a reasoning model —
  `reasoning_effort: 'low'`, larger token budget). Verified live in-game.
- Dev-only hook `window.__haveli` (stripped from production builds) lets
  automated tests position the camera for screenshots.

## Phase plan (remaining)

- **Phase 4 — Gameplay:** quest/objective system, puzzles (deciphering,
  evidence connections, the sealed cellar), inventory, save/load
  (localStorage).
- **Phase 5 — UI & audio:** main/pause/settings menus, footsteps, door and
  discovery sounds, volume controls.
- **Phase 6 — AI backend:** server endpoint holding the Groq key, prompt
  hardening, rate limiting, loading/error states.
- **Phase 7 — Optimization & QA:** geometry instancing, draw-call reduction,
  full test pass, README update.
