# Decisions

The choices that shaped the game, and what each one costs us. Add new ones at
the top. If a decision changes, keep the old entry and say what replaced it.

## Background sound is made in code
*29 December 2026*

The old background was pleasant, which was the problem. The new one is generated
live, so it can slow down, change pitch and react to what is happening. A
recorded track could only get louder or quieter.

**The cost:** it is harder to adjust than swapping a file, and it won't sound
like a real orchestra.

## The background nearly stops when someone speaks
*29 December 2026*

Turning music down under speech is normal. Here the house seems to hold its
breath, which is more frightening and makes every word clear.

## The first page is the real game
*29 December 2026*

The title sits over the actual 3D haveli instead of a picture. It sets the mood
at once and never goes out of date. It also let us drop an outside script that
only drew sparks.

**The cost:** the house has to be built before the page appears, which takes a
moment.

## Graphics before the ending
*29 December 2026*

The ending was next in line, but its new scenes would have been built in the old
look and then redone.

## Everything you see is drawn in code
*29 December 2026*

No downloaded models or textures means no licences to track and a small game.

**The cost:** the ghosts are stylised. Lifelike people would need 3D models made
elsewhere.

## Fixed lines are recorded, live answers are not
*29 December 2026*

The introduction and histories never change, so they are recorded once. That
saves the small daily voice allowance for answers nobody can predict.

**The cost:** after editing those lines, someone must run `npm run voices`.

## Three ways to speak a line
*29 December 2026*

The first voice service worked when tested outside a browser but refused the
game itself, and the narrator went silent without anyone being told. Now every
line has a recording, a live voice and a browser voice to fall back through.

## Written answers stay, even with AI
*14 November 2026*

The game must work without a key or a connection, so the written answers were
kept as a backup.

## Split into modules, with no framework
*14 November 2026*

The game was one file of about 3,000 lines. Small files are easier to change
safely. A framework would add weight without helping, because most of the work
is 3D.

## The key stays in the browser for now
*14 November 2026, temporary*

It keeps development simple. It is **not** safe to publish this way. Step 3 of
the [ROADMAP](ROADMAP.md) replaces it.
