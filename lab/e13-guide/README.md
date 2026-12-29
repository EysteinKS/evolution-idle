# E13: the whole game as a field guide

**Question:** does this look carry everything the game has to say? ([U4](../../docs/GDD/questions.md#u4))

The owner, 2026-12-29: "please do further refinement of the Field Guide look, seeing how it presents all information in the game." The direction comes from [E11](../e11-direction/README.md). The card pictures, the suits and the trees stay, as asked.

`index.html` is a contents page with a picture of every screen. A tap opens that situation, and you can play on from there. Nothing done from a picture is saved. `play.html` alone is the game from the first cell, with a save of its own. The rules are the ones in `play/`, read directly, so there is one set of rules and two looks.

## What the look does

- **A page's ink says what it is about.** Blue is out there. Black is inside you. White is a decision of yours. Yellow is time and this life. Red is challenges and endings.
- **Every page answers one question,** and the answer is the largest thing on it. "Worth going on?" says so in a word, and shows what every turn has paid.
- **Shown before it is said.** Playing on a part shows both cards, the place in the body and what comes back to your hand, one column for each thing you can do. Something out there stands next to its measuring rod, and your card is laid against it.
- **The book has tabs** along the edge: Life, Trees, Goals, Shelf. They stay in the same place on every page.
- **The bottom edge is always the same:** back on the left, the choice on the right, with what it costs or gives.
- **Somebody wrote this,** dryly. The tone is in the subtitles, never in the rule itself.

Built on field guides with a voice and flat inks: the Golden Guides, *The Giant Golden Book of Biology* (pictures by Charley Harper), identification keys, and the book in *Return of the Obra Dinn*.

## How it moves

The owner, 2026-12-29: "I also want a subagent to work on cool snappy animations and transitions." `motion.html` shows every motion as a small game you can tap, at full or quarter speed. A proposal, like the rest.

- **Everything is paper or ink.** Paper slides, folds and is put down. Ink is struck or wiped on. Nothing glows, bounces or fades in slowly.
- **Things come from where they were.** A page is cut out of what you touched, and folds back into it. The card you play flies from your hand, and what comes back is seen coming.
- **Three lengths:** a strike (90 ms), a move (160 ms), a page (260 ms). The count at the end of a turn takes about 900 ms, however large the turn is.
- **Never in the way.** The game is saved before anything moves. Any tap ends all motion and counts at once. With reduced motion switched on, things simply change.

Leans on *Balatro* and *Slay the Spire* for the rhythm of a count, *Into the Breach* for showing cause and effect, pop-up books, and the titles of Saul Bass.

Measured with a scripted player: ten quick turns take about 10 seconds, against 19 before. With the processor slowed down four times, most motions stay under 25 ms a frame. Late lives still stall for up to 400 ms while the game works out what habit would play.

## My own filling in, not agreed

The five inks and their meanings, all titles and jokes, the fossils in their layers, the spotting discs for goals, and the names of the tabs.

## Files

| File | What |
|---|---|
| `see.js` | The contents: every screen, the question it answers, and how to get there |
| `states/` | Lives the simulated player has lived, one for each situation. Made by `states.mjs` |
| `shots/` | The pictures on the contents page |
| `ui/kit.*` | Shared pieces: plates, discs, keys, tabs, the foot. `kit.html` shows them all |
| `ui/motion.js`, `ui/moves.js`, `ui/moments.js` | What moves, and when. `motion.html` shows it |
| `ui/table.*`, `ui/pages.*` | Playing, and everything between lives |

## Changed since the first round

- Far-off tree nodes show a question mark until something next to them is bought ([T6](../../docs/GDD/questions.md#t6)). The same is done in the playable version.

## Known weaknesses

- With three layers and seven things out there, the smallest phone (360 x 640) is full. It is readable, not calm.
- Icons on the smallest cards in the action places are tiny.
- No sound and no gestures.
- The motion has not been tried on a real phone.
