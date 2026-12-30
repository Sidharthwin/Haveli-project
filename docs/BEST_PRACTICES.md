# Best practices

How to change the game without breaking it. Most of these come from something
that went wrong once.

## Before you call something finished

1. Run `npm test` and `npm run build`.
2. Play the part you changed, in Chrome. A successful build proves very little
   about a game.
3. Check that the browser console shows no errors.
4. Update [PROGRESS](PROGRESS.md).

## Story

- Keep story text in `src/story/`, never inside code.
- After changing the introduction, a history, or who voices whom, run
  `npm run voices`.
- Check dates and family relationships against `characters.data.js`. Two
  contradictions have slipped in already.
- Hari Das, Kamla and 1857 are the heart of this. Use them with care, not as
  decoration for a scare.

## Graphics

- Look at every room after changing light or colour. A fix in one room often
  ruins another.
- Be careful with these, which cost the most: lights that cast shadows, edge
  smoothing, glow, and the total number of lights. Fog and reflections were
  nearly free when measured.
- Use `addFlame()` for new flames. It shares lights, so more flames don't slow
  the game down.
- Measure speed in a full-size window. A small one hides problems: the game once
  ran at 61 frames a second in a small window and 23 in a large one.
- Avoid flashing light. It is unpleasant, and dangerous for some people.

## Sound

- Nothing should compete with a voice. Start speech through `speak()` in
  `speech.js`, which hushes the background for you.
- Sound cannot start before the first click. Browsers block it.
- Listen on laptop speakers as well as headphones. Deep notes vanish on laptops.

## Text on screen

- Never add letter-spacing to Hindi. It breaks the line that joins the letters.
- Keep small text bright enough to read against a dark scene.
- Every button must work from the keyboard.

## Keys and secrets

- Keys go in `.env`, which git ignores. Never paste one into code, a document or
  a chat.
- Don't upload a `dist/` folder that was built while your key was in `.env`.

## Working in the code

- One job per file, and a short note at the top saying what it is.
- Let `main.js` connect parts, instead of having them reach into each other.
- Comments should explain why. The code already says what.
- When testing in the browser with `npm run dev`, restart it after editing if
  something seems to exist twice. Live reload can leave an old copy running.
