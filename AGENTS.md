# Instructions for AI coding assistants

Read [AI_CONTEXT.md](AI_CONTEXT.md) first for the background. This page is the
rules.

## Rules from the owner

- **Do not commit or push unless asked.**
- Agree on each roadmap step before starting it.
- Keep all eight ancestors, all eight pieces of evidence and the existing story.
  Fix contradictions; don't rewrite.
- Never put an API key in code, documents, logs or replies.
- A feature that only looks finished is not finished. Make it work.

## Commands

```bash
npm run dev      # play while working
npm test         # voice logic checks
npm run build    # must pass before you say you are done
npm run voices   # uses the owner's limited daily Groq allowance
```

Run `npm run voices` only after changing narration, histories or casting. If it
stops on a rate limit, that is expected. Run it again later; it carries on from
where it stopped.

## Before saying something works

1. Tests and build pass.
2. You played the changed part in a real browser, and looked at a screenshot for
   anything visual.
3. For graphics, you measured speed in a window of at least 1440 × 900.
4. You said plainly what you could not check. You cannot hear the sound, so ask
   the owner to listen.
5. [docs/PROGRESS.md](docs/PROGRESS.md) is up to date.

## Easy mistakes in this project

- **Two copies of a module.** After an edit, `npm run dev` may load a changed
  file twice, and tests that import modules directly see the wrong one. Restart
  the server first.
- **Voices in embedded browsers.** Some claim to speak and make no sound. Test
  voices in Chrome.
- **Ghost targets are invisible shapes.** The `interactables` list holds hidden
  capsules, not the figures you see. Move both together.
- **Shadows are frozen.** They are drawn once at the start. Anything new that
  moves won't cast a correct shadow.
- **Fog lives on camera layer 1**, so the floor's reflection can skip it.
- **The title and the game share one camera.** `ui/titleCamera.js` controls it
  until `endTitle()` runs.

## Where to put things

| You are adding | Put it in |
|---|---|
| Story text | `src/story/` |
| Something in the house | `src/world/` |
| A sound | `src/systems/audio.js` |
| A menu or panel | `src/ui/`, with its style in `src/styles/` |
| A decision worth remembering | `docs/DECISIONS.md` |

The full map is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

In development, the browser console has `__haveli`, with the camera, the game
state and `summonWatcher()`. It is removed from the finished build.
