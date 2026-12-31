---
name: idle-balance
description: Check and tune the pacing and balance of this idle game with a simulated player — time to each unlock, run length, first reset, dominant builds, dead stretches. Use when setting or changing costs, rates, multipliers, payouts or unlock conditions, when a stretch feels slow or too fast, or when comparing builds.
---

# Balancing an idle game

Feel comes from playing. Timing comes from simulation. Use both, and don't let one stand in for the other.

## Before you start

Find the target for what you are checking in `docs/GDD/`. Then find the data: config, a simulation, a playtest.

**If either is missing, the result is "not assessed", and you name what is missing.** Don't estimate it and don't report a pass. Finding no problems because there was nothing to check is not a clean result.

## Simulate

- Run the real game logic, not a copy of the formulas.
- Use simple players that act on visible information:
  - **Visitor:** opens the game a few times a day and buys what pays back fastest.
  - **Idler:** once or twice a day.
  - **Active:** stays, and acts as soon as something is affordable.
- For builds, play each build towards each goal and compare.
- Log the time of every unlock, purchase and reset.
- Keep a run short enough to use often. Jump between events instead of ticking.

## What to look at

| Check | Look for |
|---|---|
| First 15 minutes | Something new every one to three minutes |
| First reset | Inside the agreed window, and the second run clearly faster |
| Waits | The longest gap between two meaningful choices, by phase |
| Run length | The agreed shape for each layer, over at least ten runs |
| Dead stretch | Any span of more than about three days with nothing new |
| Dominant build | One build best at every goal |
| Dead option | A part, node or path no simulated player ever takes |
| Runaway | Growth that keeps accelerating with no wall |
| Active and idle | The ratio between the active and the idle player, against the agreed one |
| Order | The same purchases in a different order should end in about the same place |

## Tune

1. Change one thing at a time and rerun.
2. Prefer changing **when** something unlocks to changing how strong it is.
3. If a number needs a special case for one variant, question the variant.
4. If three rounds of tuning don't fix it, the rule is wrong, not the number. Take it back to the design.

## Report

State the verdict first (healthy, needs tuning, broken, or not assessed), then the measured numbers next to their targets, then the smallest change you suggest and what it did when you tried it. Name what the simulation can't tell: whether it is fun.
