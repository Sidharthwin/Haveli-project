# Architecture

How the game is put together. For what each tool is, see
[TECH_STACK](TECH_STACK.md).

## The short version

It is a web page with a 3D scene behind it. There is no server of our own.
`src/main.js` starts everything: it builds the house, connects the buttons, then
redraws the picture about 60 times a second.

```
index.html          the page: title, menus, conversation panel
src/
  main.js           starts everything and runs the loop
  core/             the 3D engine, keyboard and mouse, game state, film effects
  world/            the house: rooms, light, fog, reflections, ghosts
  player/           walking, bumping into things, noticing a ghost
  systems/          sound, speech, conversations, evidence
  story/            every written word, with no code mixed in
  ui/               first page, conversation panel, pause menu
  styles/           how the page looks
public/voice/       recorded narration
scripts/            the tool that makes those recordings
tests/              automatic checks
legacy/             the original one-file game, for reference
```

`main.js` is the only file that knows about all the others. The input code, for
example, doesn't know menus exist; `main.js` tells it what to call.

## From the first page to the game

1. The page opens on the live house. `ui/titleCamera.js` moves the camera
   through four slow shots.
2. The first click starts the sound, because browsers forbid sound before one.
3. `ui/intro.js` plays the narration, then shows the mission card.
4. "Step Inside" fades to black, moves the camera to the entrance and gives the
   player control.

## What happens when you ask a question

1. `ui/seancePanel.js` takes the question and puts out one lamp.
2. `systems/dialogue.js` asks Groq. With no key, or if that fails, it picks a
   written answer from `story/responses.data.js`.
3. The answer is typed out and spoken at the same time.
4. `systems/evidence.js` looks for certain words. If it finds one, the secret is
   added to the journal and the ghost turns from blue to gold.

## How a line gets spoken

Text is cut into short pieces. For each piece the game tries, in order:

1. a recording in `public/voice/`
2. Groq, if there is a key
3. the browser's own voice

If Groq refuses, the game stops asking for a while. Closing the conversation
cancels anything still loading.

The decisions are in `systems/speechCore.js`, which uses no browser features so
it can be tested. `systems/speech.js` does the actual playing.

A recording's file name is worked out from its words and voice. Change either
one and the old recording is ignored, so an outdated line can never play.

## The background sound

`systems/audio.js` creates all of it from scratch, with no sound files. It has
two parts:

- **The house:** a clashing low drone, wind, a distant sarangi, and occasional
  creaks, knocks, whispers, a bell, and a child's anklet.
- **The hush:** slow breathing and a faint heartbeat.

When someone speaks, the house drops in pitch as if slowing to a stop and nearly
disappears, and the hush takes over. The house returns about a second after the
last word, so short gaps between lines stay quiet. A heartbeat and thin high
strings grow when a ghost is close.

## How the picture is made

| File in `src/` | What it does |
|---|---|
| `world/textures.js` | Paints stone, marble, wood, rugs and portraits in code |
| `world/haveli.js`, `world/furniture.js` | Place walls, arches and objects |
| `world/ghosts.js` | Sculpts the ancestors and controls the Watcher |
| `world/lighting.js` | Moonlight and flames |
| `world/atmosphere.js` | Mist, moonbeams, visible flames, your lantern |
| `world/reflection.js` | The wet floor |
| `core/postfx.js` | Glow, colour, grain, and the High and Low settings |

Two choices keep it fast. Only the eight nearest small flames give off real
light. And because nothing solid in the house moves, shadows are worked out once
at the start and reused.

## Where things are remembered

`core/state.js` holds what is happening now: whether the game is running or
paused, who you are talking to, and what you have found. Refreshing the page
clears it. Only the voice and graphics settings are kept, in the browser.
