# The playable version

The first version of Evolution Idle meant to be played for more than an evening. It grew out of [experiment E10](../lab/e10-cards/README.md). Agreed rules are in [docs/GDD](../docs/GDD/GDD.md). What this version adds on its own is listed in [the playable version](../docs/GDD/features/playable.md) and is not agreed.

Plain web pages with ES modules. No framework, no build step, no libraries. The technical setup of the real game is undecided (K12).

| Path | Holds |
|---|---|
| `rules/` | The game without any screen. `cards.js` the cards and the world, `run.js` one run, `tree.js` the three trees, `meta.js` what survives a run, `habit.js` how good a position is. No DOM, no `Math.random`, no clock |
| `ui/` | The screens. `table.js` a run being played, `body.js` where parts sit, the cell around them and the threads between them, `pages.js` everything around it, `treeview.js` the trees, `living.js` the picture in the middle, `art.js` every picture and sign, `main.js` start and save |
| `bot.mjs` | The simulated player: whole careers, ways of playing, tuning. Its first lines list what it can do |
| `test.mjs` | Checks of the data and the rules, with thousands of random moves |

- **Look at it:** `python3 -m http.server 5200 --directory play`. `?seed=3` makes chance repeatable.
- **After changing rules or trees:** `node test.mjs`, then `node bot.mjs career 4 30`, then `node bot.mjs later` (about ten minutes), which rewrites `ui/later.js`, the states behind "Jump ahead" in the settings.
- **Previews never guess.** The table plays the move on a copy of the run and shows the difference.
- **Publishing** is `scripts/publish-lab.sh`. It gives every file one version name, so that a browser never mixes old and new ones.

## House style

**The printed box.** Made to look like a well printed card game, not like an app: flat inks, cut card, thick ink lines. No glow, no gradients, no thin outlines, no box around a box. This is a proposal ([U4](../docs/GDD/questions.md#u4)), not an agreed look.

- **Three depths, from light to dark.** The surface at the top (`--sky`) is out there: energy and encounters. The water in the middle (`--sea`) is what you are. The bed at the bottom (`--bed`) is yours: actions, decks, hand. Every water has its own three colours.
- **A colour means one thing.** Yellow `#ffd02b`: you can do this now. Green `#8fdc6a`, or `#1c7038` on light: it grows. Red `#c4281c`: it costs you. Blue `#2467b8`: out there. If something is yellow and does nothing when tapped, that is a bug.
- **White border: your card. Black border: a card of the world.**
- Ink `#17202e`, softer ink `#475467`, card `#fcfdf9`, pale `#e6ecec`.
- Suits: Food `#f98f36`, Thread `#f4799b`, Code `#9b90f4`, Bag `#4cbf97`. Their marks: triangle, wave, diamond, ring. Colour never stands alone. A card with two signs is split on the diagonal.
- Lettering: names and numbers in Londrina Solid, text in Alegreya Sans. Never below 13 px. Londrina has no multiplication sign, so write `x`.
- Numbers on top of a picture are white with an ink edge. They get no pill behind them.
- Pictures: ink outline 2.3 px in a 48 x 48 box, round ends, flat fills, slightly funny. Real biology, dry humour.
- A deck looks like a stack of cards and has its price printed on it. The hand is a fan. An action is a slot shaped like the card it wants.
- On the table, a card looks like a card only while it is one: in the hand, in a slot, or turning up at the top. Once it is part of something it is a round part with its number above, its dots on the left and what it earns below.
- Text contrast at least 4.5:1, in all nine waters. Touch targets at least 44 x 44 px. No hover. Reduced motion is respected. Phone first: 360 x 640 must work without scrolling.

## Contracts between the parts

**Pictures** (`ui/art.js`): `art(key)` returns an SVG string. Every card, world card and glyph has a key. `glyph(key)` is for signs in one colour (`currentColor`).

**The living picture** (`ui/living.js`): the middle of the board on the creature and the society, with the parts around it. The cell is drawn by `body.js`.

```js
const L = living(host)            // host: a positioned element, about 124 x 250 px on a small phone, larger on others
L.show({ layer, way, form, parts, weather, calm })
// layer 0 cell (unused now), 1 creature, 2 society · way 'hunter' | 'herd' | 'swarm' | 'rooted' (creature and society)
// parts: array of { k, s, v, p } or null, in the order of the places · weather: array of 'cold' | 'dry' | 'storm' | 'dark' | 'flood'
L.pulse(i, kind)                  // place i just did something: 'earn' | 'new' | 'up' | 'win' | 'hurt'
L.spot(i)                         // where part i is drawn, in pixels, for the thin line that points at it
L.still()                         // stop drawing (another screen is open); show() starts again
portrait(state, size)             // a still picture of a creature as an SVG string or canvas data URL, for the fossil shelf
```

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
