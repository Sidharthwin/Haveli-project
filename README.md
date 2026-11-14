# HAVELI — Beneath the Surface

A 3D historical mystery exploration game. You inherit an ancestral haveli in
Rajasthan, commune with the spirits of four generations of the Chaudhary
family, and uncover a betrayal buried since the Uprising of 1857.

Built with Three.js, Vite, and vanilla ES modules. No framework.

## Run it

```bash
npm install        # first time only
npm run dev        # starts the dev server (usually http://localhost:5173)
```

Open the printed URL in your browser. `npm run build` creates a production
build in `dist/`; `npm run preview` serves that build locally.

## Optional: live AI dialogue

The spirits answer with a built-in offline dialogue engine by default. To let
them answer with live AI instead:

1. Copy `.env.example` to `.env`
2. Paste your Groq API key (from https://console.groq.com/keys) into it
3. Restart the dev server

The `.env` file is git-ignored and must never be committed. Note: until the
backend endpoint arrives (Phase 6 of the modernization plan), the key is still
visible to anyone using your local build — keep it for development only.

## Controls

| Input | Action |
|---|---|
| WASD / Arrow keys | Move |
| Mouse (click canvas for pointer lock, or click-drag) | Look |
| E | Commune with a nearby spirit |
| Enter / Ask | Ask the spirit a question (5 per séance) |
| Esc | Close the séance panel · pause menu |
| Evidence tab (right edge) | Open the evidence journal |

## Project structure

```
index.html            page shell: HUD, panels, intro markup
src/
  main.js             composition root — wires everything together
  core/               engine (renderer/scene/camera), input, shared game state
  world/              procedural haveli, materials, lighting, spirit particles
  player/             movement controller, interaction raycasting
  systems/            dialogue (Groq + offline engine), evidence, audio
  story/              all narrative data: characters, evidence, responses, narrator
  ui/                 HUD, séance panel, evidence journal, detail modal, intro
  styles/             base / hud / panels / intro stylesheets
legacy/               the original single-file version, kept for reference
docs/MIGRATION.md     what changed in the modularization and why
```

See [docs/MIGRATION.md](docs/MIGRATION.md) for the full migration notes and
the phase-by-phase modernization plan.
