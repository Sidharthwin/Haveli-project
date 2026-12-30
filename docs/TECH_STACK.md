# Tech stack

What the game is built with, and why each piece is there.

| Tool | Its job | Why this one |
|---|---|---|
| JavaScript (ES modules) | All the game code | Runs in any browser. No framework to learn |
| [Three.js](https://threejs.org) 0.160.1 | Draws the 3D house | The usual choice for 3D on the web |
| [Vite](https://vitejs.dev) 5 | Runs and builds the game | Fast, and needs almost no setup |
| Web Audio | Background sound and voice effects | Built into the browser |
| Speech Synthesis | The backup voice, and the Hindi line | Built into the browser, and free |
| [Groq](https://groq.com) | Live answers and natural voices | Fast, with a free plan |
| Google Fonts | Playfair Display, IM Fell English, Noto Serif Devanagari | They suit the period and cover Hindi |
| Node's own test runner | Automatic checks | Nothing extra to install |

Three.js is the only package that ships with the game.

## Groq models

| Used for | Model |
|---|---|
| Ghosts' answers | `openai/gpt-oss-120b` |
| Voices | `canopylabs/orpheus-v1-english` |

The free plan limits we ran into on voices, in December 2026:

- 1,200 characters a minute
- 3,600 characters a day, or roughly 14 spoken answers
- 100 requests a day

Past those limits the backup voice takes over.

## Before upgrading Three.js

Stay on 0.160.1 unless there is a reason to move. Newer versions change how
light and shadow behave, so every room would need checking by eye.

## What needs the internet

Fonts and Groq. Without them the game still runs, with plainer lettering and
written answers.
