# E2: the cell engine

**Question:** which rule makes building a cell so good that you want another run? (R6)

Three versions of one idea: you put organelles to work in a cell and grow it until it can divide. Parts, stages, reset, speed and the plain shapes are the same everywhere. **Only the rule for how parts work together differs.**

| Version | Rule | Borrowed from |
|---|---|---|
| `chain`: "Set off" | A pulse runs through the cell. Each part works when it is reached, and some set off others. Order matters | Wingspan, Gizmos |
| `uncover`: "Uncover" | Parts wait in rows and cover income. Putting one to work uncovers what lies beneath it. Which row you open first matters | Terra Mystica |
| `kin`: "Kin" | Every part has traits. Parts count each other's traits. Who you keep together matters | Terraforming Mars |

## Fixed for all versions

- The nine parts in `parts.js` with their names and shapes. Every version uses all nine.
- The seven stages and the number of places in each. Growing into a stage adds a place. A reset opens at stage 5, "Ready to divide".
- **Two numbers:** *energy* pays for parts, *growth* fills the stages and decides the genes a reset pays. Part of the game is when to stop feeding the engine and start growing. No third number.
- Four to six genes. At least two of them change a rule or open a new option, so that the second run is played differently. The rest may speed things up.
- Nothing is placed on a map. The cell is one picture with a small number of places.
- Nothing ever stops producing, and nothing gets worse from being left alone. No repeated tapping, no timers to hit, nothing an autoclicker could solve.
- The effect of a choice is visible before it is made. Every rule can be understood on the screen, without a guide.
- Time in the lab is game time: a first run takes a sensible player 60 to 90 minutes, played at 10× or 60×.

## Files

A version is a folder with three files. `example/` is a boring but complete version to copy the form from.

### `rules.js`: no screen code, no `Math.random`, no `Date`

| Export | What it is |
|---|---|
| `id`, `name`, `idea`, `tryThis`, `saveVersion` | `idea` is the rule in one or two sentences for the player. `tryThis` suggests what to pay attention to. Raise `saveVersion` when the state changes shape |
| `start(lasting, seed)` | A new run. `lasting` is `{genes, owned, runs}`. The state is plain JSON and always has `t` (seconds), `energy`, `growth`, `stage` (0 to 6) |
| `tick(state, seconds)` | Moves time forward. Must give the same result for one long step as for many short ones, and be fast: eight hours at once is normal |
| `rates(state)` | Average `{energy, growth}` per second right now, bonuses included |
| `choices(state)` | Everything the player could do: `{id, part, kind, name, text, cost, ok, legal}`. `cost` is energy, `ok` means possible right now, `legal: false` means not possible even with enough energy. Include moves and swaps |
| `choose(state, id)` | Does it. Returns `false` if it isn't possible |
| `build(state)` | `{partId: amount}`, what the cell is made of. Used to tell builds apart |
| `payout(state)` | Genes for a reset now, a whole number. 0 before stage 5 |
| `nextStage(state)` | Growth needed for the next stage, or `null` |
| `genes(lasting)` | `{id, name, text, cost, owned, ok}` |
| `buyGene(lasting, id)` | Buys one |

### `view.js`

`mount(stage, game)` fills `stage` and returns `{update(), frame?(realSeconds, speed), destroy?()}`.

- `game` has `state`, `lasting`, `speed`, `choices()`, `rates()` and `choose(id)`. The view changes the game only through `choose`.
- `update()` runs about eight times a second and after every choice. `frame()` runs every frame, for movement only. At 60× movement must stay readable: show the rhythm, don't play it 60 times faster.
- Start every style rule with `.v-<version>`. Use the colours and buttons from `shared/lab.css` and the shapes from `parts.js` (`glyph`, `icon`). Plain on purpose: greys, one colour for "you can do this", no decoration.
- **The body is the engine.** The cell and its parts are the picture in the middle, and the parts are where you act. You see them work.
- The view gets about 336 x 470 px on the smallest phone and 366 x 670 on a normal one. Nothing scrolls. Touch targets are at least 44 px, text at least 12 px.

### `NOTES.md`

At most a page: what the rule became and why, the three or four builds you know work and what each is good at, what the numbers are based on, what you would try next, and anything you doubt.

## Checks

```
node lab/e2-engine/bot.mjs <version> [--quick] [--builds]
node .claude/skills/mobile-game-ui/scripts/check-screen.mjs "http://localhost:<port>/e2-engine/?only=<version>"
```

The simulated player is simple. It values a choice by what it adds right now, so it can miss a choice that pays off later. A target it misses is a reason to look closer. If a target conflicts with a better game, choose the better game and say so in `NOTES.md`.

## What an independent player found (2026-12-28)

| | Set off | Uncover | Kin |
|---|---|---|---|
| First reset, played by hand | 52 min | 98 min, partly the script waiting | 91 min |
| Best moment | Moving one part doubled energy | A merge that doubled the ribosome bonuses | Swapping in a golgi body: growth 5.8 to 10 |
| Dullest stretch | 35 to 51 min, levels only | 20 min or more in stage 4 | 19 to 53 min. For a strong player also the last 11 to 19 |
| Weighed decisions in a run | 7 | About 17 | 7, plus some 40 small "grow" taps |
| Second run | Same three parts | Truly a different puzzle | Nearly the same end cell |

- **The comparison wasn't quite fair.** Kin started with far more energy, and had words and colours where the others had grey symbols. Set off was shorter. Only Uncover dealt a new board.
- **Worth taking into Kin:** Set off's gain on every button, Uncover's new board in each run.
- **For all three:** genes run out after two to four resets, and then every day is the same.
- **Faults left as they are,** since the first verdict is in: Uncover shows only losses around stage 4 when the gain is two moves deep; Set off hides its free rebuild and promises the best place's number in the picker; large text breaks the panels.
