# Haveli: Beneath the Surface

A first-person ghost story that runs in the browser.

Your grandmother has died and left you the family haveli in Rajasthan, with a
note: *"The haveli holds a debt. Find it. Pay it."* Eight of your ancestors are
still inside. Talk to them, and piece together what the family did in 1857 and
has hidden ever since.

The game is playable from the first page through to finding all eight secrets.
**The ending is not built yet.** See [PROGRESS](docs/PROGRESS.md).

## Play it

You need [Node.js](https://nodejs.org) 18 or newer, and Chrome.

```bash
npm install
npm run dev
```

Open the address it prints. Headphones help.

| Control | What it does |
|---|---|
| W A S D or arrow keys | Walk |
| Mouse (click the game first) or click and drag | Look around |
| E | Talk to the ghost in front of you |
| Enter | Ask your question (five per conversation) |
| Esc | Close the conversation, or pause |

The pause menu can turn off background sound and voices, and switch graphics
between High and Low.

## Live answers (optional)

Without any setup, ghosts answer from lines written into the game. To let them
answer freely with AI:

1. Copy `.env.example` to `.env`.
2. Put your [Groq API key](https://console.groq.com/keys) in it.
3. Accept the terms for the [voice model](https://console.groq.com/playground?model=canopylabs%2Forpheus-v1-english)
   if you also want those answers spoken in a Groq voice.
4. Restart `npm run dev`.

> **Do not put a build made with your key online.** The key ends up inside the
> game's files, where anyone can read it. This is safe only on your own computer
> until the key moves to a server ([ROADMAP](docs/ROADMAP.md)).

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Run the game while working on it |
| `npm test` | Check the voice logic |
| `npm run build` | Make the finished version in `dist/` |
| `npm run preview` | Try that finished version |
| `npm run voices` | Record any narration that is missing or changed |

## Read more

| Document | Answers |
|---|---|
| [REQUIREMENTS](docs/REQUIREMENTS.md) | What must the game do? |
| [PROGRESS](docs/PROGRESS.md) | What works today, and what doesn't? |
| [ROADMAP](docs/ROADMAP.md) | What comes next? |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | How do the pieces fit together? |
| [TECH_STACK](docs/TECH_STACK.md) | What is it built with? |
| [DECISIONS](docs/DECISIONS.md) | Why is it built this way? |
| [BEST_PRACTICES](docs/BEST_PRACTICES.md) | How do I change things safely? |
| [AGENTS](AGENTS.md) and [AI_CONTEXT](AI_CONTEXT.md) | What should an AI assistant know first? |

[MIGRATION](docs/MIGRATION.md) is the older record of how the original
single-file game was split up. The original is kept in `legacy/`.
