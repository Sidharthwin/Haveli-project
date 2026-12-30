# Progress

Last updated: 29 December 2026. Update this page whenever something is finished
or found broken.

## At a glance

| Part | State |
|---|---|
| First page, introduction and mission card | Done |
| Walking, looking, walls and furniture that block you | Done |
| The eight rooms and their ghosts | Done |
| Conversations and finding evidence | Works, but secrets unlock too easily |
| Voices | Done, except four recordings |
| Background sound | Done, needs a listen on real speakers |
| Graphics | Done |
| The ending | **Not started** |
| Saving your game | Not started |
| Safe to publish online with live AI | **No**, the key would be exposed |

## What was done

**14 November 2026**
- Split the original one-file game into small modules.
- Added smooth walking, collisions, a pause menu, furniture and better lighting.

**29 December 2026**
- Voices: recorded the introduction and most of the ancestors' histories, added
  spoken live answers, and a backup voice for when the service is unavailable.
- Graphics: stone, marble and wood surfaces, ghost figures, fog, moonlight, wet
  floors, film-style colour, and the Watcher.
- First page: a slow camera moving through the real haveli behind the title.
- Sound: a new night soundscape that winds down when anyone speaks.
- These documents.

## Known problems

1. **Four recordings are missing**: Devraj's and Priya's histories. The backup
   voice reads them for now. Run `npm run voices` once Groq's daily limit resets.
2. **Secrets unlock too easily.** Typing a word like "1857" in your own question
   is enough, whatever the ghost says.
3. **Two contradictions in the family tree.**
   - Laxmi is called Hari Das's *poti* (a son's daughter), but the introduction
     says his line survived through a daughter.
   - Devraj is introduced as a grandson, yet calls Ratan his great-grandfather.
4. **Finding all eight secrets does nothing** beyond filling the counter.
5. **Refreshing the page loses everything**, because nothing is saved.

## Not checked yet

- Slow laptops. The automatic switch to Low graphics exists but has never been
  tried on one.
- Phones. The first page fits a phone screen, but there are no touch controls
  for walking.
- Safari and Firefox.
- A live answer spoken in a Groq voice inside the game. The daily limit was used
  up during testing, so only the backup voice was heard there.
