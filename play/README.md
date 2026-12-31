# The playable version

One life as three games played with the same cards: a cell, a creature, a society. It grew out of [experiment E18](../lab/e18-three/README.md). Agreed rules are in [docs/GDD](../docs/GDD/GDD.md). What this version adds on its own is listed in [the playable version](../docs/GDD/features/playable.md) and is not agreed.

Plain web pages with ES modules. No framework, no build step, no libraries. The technical setup of the real game is undecided (K12).

| Path | Holds |
|---|---|
| `rules/` | The game without any screen. `cards.js` the cards and the world, only words and numbers. `life.js` one life, `tree.js` the three trees, `meta.js` what survives a life, `mind.js` how good a move is, for "Auto" and for the simulated player. No DOM, no `Math.random`, no clock |
| `ui/` | The screens. `table.js` a life being played, `sheets.js` the views it opens (a card against somebody, a card on a part, where the food comes from, the calendar), `slips.js` the alerts over the tabs, `lessons.js` what the first life is told, `draw.js` the three pictures in the middle, `pages.js` everything around a life, `treeview.js` the trees, `art.js` every picture and sign, `kit.js` the shared pieces of the look, `motion.js` and `moments.js` what moves and when, `main.js` start and save |
| `ui/paper/` | The paper cutouts, from the [look workshop](../lab/e16-paper/README.md). Where the prints come from is in [SOURCES.md](ui/paper/SOURCES.md) |
| `ui/icons/` | The icons, from the [icon workshop](../lab/e19-icons/README.md) |
| `bot.mjs` | The simulated player: single lives, whole careers, how the choices compare. Its first lines list what it can do |
| `test.mjs` | Checks of words, pictures and trees, then random lives against what must always hold (`test-rules.mjs`) |
| `test-body.mjs` | Puts together every card in every place and 2000 mixed creatures, and lists what doesn't fit: feet off the ground, a pin beside its paper, a part that is hidden, too large or off the page. No browser needed |
| `test-tap.mjs` | Plays whole lives in a browser, by tapping. The moves are the simulated player's, the taps are real |

- **Look at it:** `python3 -m http.server 5200` from the root of the repository, then `/play/`. `?seed=3` makes chance repeatable.
- **After changing rules or trees:** `node play/test.mjs`, then `node play/bot.mjs career 4 44` (some minutes: run it in the background), then `node play/bot.mjs later` (some minutes too), which rewrites `ui/later.js`, the states behind "Jump ahead" on the help page.
- **After changing a screen:** `node play/test-tap.mjs`, also with `--from 12` and `--size 360x640`, and the checks under "Nothing shifts" below. `--shot folder` keeps a picture of everything new it meets.
- **After changing a cutout, its pin or how a creature is put together:** `node play/test-body.mjs` (20 seconds), then look at some. Where the joints are is in `BODY` in `ui/paper/creature.js`, and a print that was not drawn level gets a line in `TURN`.
- **A state is never changed, only replaced.** Every move in `life.js` takes a life and returns a new one. So the table can play a move on the side and show the difference, and previews never guess.
- **Publishing** is `scripts/publish-lab.sh`. It gives every file one version name, so that a browser never mixes old and new ones.

## House style

**A field guide.** A cheap, clever science book from about 1960, printed in few flat inks. The owner chose it on 2026-12-30 ([U4](../docs/GDD/questions.md#u4)). It was worked out in [E13](../lab/e13-guide/README.md), which shows every page and every motion.

- **A page's ink says what it is about.** Blue `#63b7e6`: out there. Black `#17161c`: inside you. White `#fcfcfa`: a decision of yours. Yellow `#ffd43a`: time and this life. Red `#ef5237`: challenges and endings. Small yellow marks mean you can do this now.
- **Every page answers one question,** and the answer is the largest thing on it. Show it before you say it.
- **The bottom edge is always the same:** back on the left, the choice on the right, with what it costs or gives. Between lives, tabs stand along the right edge.
- Suits: Food `#f98f36`, Thread `#f4799b`, Code `#9b90f4`, Bag `#4cbf97`. Their marks: triangle, wave, diamond, ring. Colour never stands alone. A card with two signs is split on the diagonal.
- Lettering: names and numbers in Besley, text in Libre Franklin. Never below 13 px. The dry remarks are in italic Besley, and never hold a rule or a number.
- Flat inks only. No glow, no gradients, no soft shadows, no round corners on cards.
- **Icons** are drawn with a sharp pen: pointed nib, black shade, the suit's colour beside the line, and nobody smiles ([U8](../docs/GDD/questions.md#u8)). Who turns up at the cell is only half seen, in the dark. What the world asks for, and treasures, are rock drawings.
- **The three pictures in the middle** are cut from old engravings, black on cream, with the suit as a coloured edge ([U6](../docs/GDD/questions.md#u6), [U7](../docs/GDD/questions.md#u7)). Each layer is drawn by itself: no cell in the creature, and neither of them in the society.
- On the table, a card looks like a card only while it is one: in the hand. Once it is part of something it is a cutout, with a slip that says what it is and its number.
- **Everything is paper or ink when it moves.** Paper slides, folds and is put down. Ink is struck or wiped on. Things come from where they were. A strike takes 90 ms, a move 160 ms, a page 260 ms (`ui/motion.js`). Any tap ends all motion and counts at once, and the game is saved before anything moves.
- Text contrast at least 4.5:1. Touch targets at least 44 x 44 px. No hover. Reduced motion is respected. Phone first: 360 x 640 must work without scrolling, and so must 360 x 570, a phone browser with its bars out.
- **Nothing shifts.** After a tap, everything it was not about stands where it stood, and every view fits on one screen. Rows have a fixed height, `Kit.room()` keeps room for the longest text, and what comes and goes lies on top. What is meant to move has `data-moves`. Check it with [`check-shift.mjs`](../.claude/skills/mobile-game-ui/scripts/check-shift.mjs):

  ```
  python3 -m http.server 5200        # from the root of the repository
  node .claude/skills/mobile-game-ui/scripts/check-shift.mjs "http://localhost:5200/play/?seed=7" --ready 'html[data-ready]' --walk 60 --favour ".card,.lit,[data-way],.leaf .go,.big"
  ```

  With `--eval` it can begin from a save.

## Contracts between the parts

**Pictures** (`ui/art.js`): `pen(key)` a card, `half(key)` a visitor, `rock(key)` what the world asks, and `art(key)` whichever there is. All return an SVG string. `glyph(key)` is for signs in one colour (`currentColor`).

**The pictures in the middle** (`ui/draw.js`): `cell(ring)`, `beast(body, way, askKey, turn)` and `town(T, age, body)` return what `stage()` in `ui/paper/paper.js` draws. `seats()`, `spotsOf()` and `flags()` say where the slips go. `figure()` is a still picture, for fossils.

**A life** (`rules/life.js`): `start(options)` begins one. `choices()` lists the ways a card can be played on something. `tell()`, `ahead()`, `preview()`, `born()` and `site()` say what a move would do. `play()`, `endTurn()`, `sendUp()`, `generation()`, `lift()`, `build()`, `staff()`, `keep()` and `rule()` do it. `G.at` is the layer whose turn it is.

**The tree screen** (`ui/treeview.js`)

```js
// a tree (rules/tree.js)
{ id: 'cell' | 'creature' | 'society', name, cur: 'genes' | 'instincts' | 'ideas', shape: 'rings' | 'branches' | 'web',
  branches: [{ id, name, s }],            // s: the suit colour it leans on, or ''
  nodes: [{ id, b,                        // b: index of its branch
    from: [[parentId, levels], ...],      // opens when ANY parent has that many levels; [] = open from the start
    kind: 'small' | 'card' | 'key',       // levelled step · unlocks a card · changes a rule (big)
    n, icon, max,                         // name, art or glyph key, number of levels
    or: otherId | undefined,              // either-or: buying one shuts the other
    goal: goalId | undefined }] }         // also needs this goal
// the screen
const V = treeView(host, { trees, api })
// api: { level(id), state(node) -> 'max' | 'can' | 'poor' | 'locked' | 'shut', price(node) -> { n, cur }, needs(node) -> [{ text, id? }],
//        now(node) -> text at this level or '', next(node) -> text at the next level, buy(node, times) -> number bought, money(cur) -> number,
//        spent(treeId), reset?(treeId) }
V.open(treeId?)  V.refresh()  V.close()
```
