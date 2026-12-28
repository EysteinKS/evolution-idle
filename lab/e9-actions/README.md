# E9: what the cell does

**Question:** which way of steering a cell would you want for half a year? (M8, and with it M4 and M5)

Kin won the first round, but placing and upgrading parts isn't enough for a week of cells. So the cell now **does** things. Everything about that is the same in all versions. **Only how the player steers differs.** The reasoning is in [the cell stage](../../docs/GDD/features/cell.md).

| Version | Steering |
|---|---|
| `one`: "One thing" | The cell does one thing until you choose something else |
| `split`: "Split" | All four actions run at once. You divide the cell's effort between them |
| `meet`: "Answer" | Visitors come to you, and what the cell is made of decides the answers you have |

## The same in every version

All of it lives in `cell.js`, and the cell and its parts panel are drawn by `picture.js`. **Don't edit them from a version.** If something in them is wrong or in the way, say so in your report.

- **Kin's engine.** Nine parts with one or two of four traits. Parts count the traits of other kinds. Only a relative can take over a place. New: a part can carry **one extra trait**.
- **Four actions, one per trait.** `strength(s, trait)` is the sizes of the parts that carry it, added up. `pace(s, action)` compares it with par for the stage. So a cell that earns well isn't always one that does things well.

| Action | Trait | Opens at stage | Result |
|---|---|---|---|
| Eat | Food | 2 | A catch: digest it now, or keep it as a part with its own genes, even a kind you can't buy yet |
| Store | Bag | 2 | Fills the bag. Open it when you like, for energy (which keeps twice as well) or growth |
| Copy | Code | 3 | A mistake or two to choose from: a part gets one extra trait |
| Move | Thread | 3 | Another water, which favours another trait. Also wears down the obstacle. Behind it: one more place and new water |

- **Results wait for you,** up to three. After that the cell digests them itself. Nothing expires and the parts always keep earning.
- **Identity** bends one action and has one cost (`IDENTITIES`). It follows from the parts.
- **Puddles.** From the second run on you pick one of three. Each has its own waters, visitors and obstacle, one easy action and one hard one.
- **Inside a body** (`s.body`, reached with the page's own button): waters are tissues, seasons ask for one trait at a time, and `coping(s)` multiplies growth. Copy can lend a trait to the creature, the bag can feed it. Same actions, same controls.
- Stages, reset, genes, speed buttons and saving belong to the shared page (`../shared/play.js`).

## A version

A folder with `rules.js`, `view.js` and `NOTES.md`. The three `rules.js` are there already in their simplest form and work with the simulated player. They are a starting point: the version's owner should make its way of steering as good as it can be, as long as every point above still holds. `example/` shows the least screen that works.

**`rules.js`** re-exports `cell.js` and adds or replaces `id, name, idea, tryThis, saveVersion`, `start(lasting, seed, pick)`, `choices(s)`, `choose(s, id)` and `plan(s, wish)`, which the simulated player uses to steer. Its own state goes in `s.steer` (plain JSON), and it tells the cell what to do through `s.effort`: shares of 1 per action, or `{meet: x}`. `tick`, `rates`, `payout` and the rest come from `cell.js`. No screen code, `Math.random` or `Date`; use `random(state)`.

**`view.js`**: `mount(stage, game)` returns `{update(), frame?(realSeconds, speed), destroy?()}`. `game` has `state`, `lasting`, `speed`, `choices()`, `rates()`, `choose(id)`. The view changes the game only through `choose`. Use `picture()`, `partsPanel()`, `mark()` and `BASE` from `picture.js`, and the colours and buttons from `../shared/lab.css`. Plain on purpose: this is a test of rules, not of looks.

## What the screen has to do

- Fit about 336 x 470 px on the smallest phone and 366 x 670 on a normal one, without scrolling. Touch targets at least 44 px, text at least 12 px. The cell stays the biggest thing.
- **Show at a glance:** what the cell is doing and how far it has come, what waits for you, who it is (identity, what that gives and costs), where it is and what that favours, and what is in the way.
- **Show the effect before the choice.** Every option says what it gives. Previews: `after(state, choiceId)`.
- **Make the results the best moment.** Something was caught, a mistake was made, you arrived. It should be a small, clear decision with a bit of character, not a list to clear.
- **Teach one thing at a time.** The first minutes are only parts. An action turns up when it opens, with one sentence.
- Make inside a body feel like the same cell somewhere else.
- Real terms, loose rules, dry humour in few words.

## Checks

```
node lab/e9-actions/bot.mjs <version> [--quick] [--genes]
node .claude/skills/mobile-game-ui/scripts/check-screen.mjs "http://localhost:<port>/e9-actions/?only=<version>"
```

The simulated player is a weak one and noisy. It settles results by what they give soon, and steers only through `plan`. Use it to find what is broken, not to prove that something is fun. If a target conflicts with a better game, choose the better game and say so in `NOTES.md`.
