---
name: idle-game-design
description: Design and review mechanics for an incremental or idle game — prestige layers, resets, builds and loadouts, unlock trees, interplay between layers, active versus idle play, automation, pacing of new systems. Use when proposing, comparing or critiquing any gameplay system, currency, upgrade, unlock or run structure in this game.
---

# Idle game design

Agreed rules in `docs/GDD/` win over anything here. What each inspiration teaches is in `docs/research/inspirations.md`. Formulas are in [references/math.md](references/math.md).

## Start from the decision

An idle game is a series of choices with waiting in between. Before describing a mechanic, answer:

1. **What does the player choose?** Name the options.
2. **When is each option right?** If one is always right, it isn't a choice.
3. **What do they see that tells them?** If the answer is "a wiki", redesign it.
4. **What changes on screen afterwards?**
5. **What is different on the next visit?**

A mechanic that only makes a number grow is an upgrade, not a system. That is fine, but put it in a tree.

## Prestige layers

A layer earns its place when it does all four:

- **adds a verb** the layer below doesn't have;
- **changes the layer below**, by automating its chores or bending its rules;
- **uses what the layer below makes**, so that layer stays alive;
- **reads the same**, with the same gestures and panels as the others.

For each reset, write down what it wipes, what it keeps, what it pays, what it opens, and how the player knows it is time. Then check:

- The next run is noticeably different within its first minute, not just faster.
- The payout and the next unlock are visible before committing.
- Resetting too early is only slow, never a trap.
- The gain per minute peaks at a point the game can show.

**Shape over time.** The first clear is long, the second far quicker, then runs shrink and get automated. The next layer should arrive when runs start to feel long again, not before.

## Interplay between layers

- **No lonely systems.** A system uses something the player already makes and pays back into an older system. New resources are allowed, but each one has to earn its place.
- **Links go both ways.** Down: science changes a living creature. Up: the body limits which society can form.
- **Prefer links that change rules** to links that multiply. "Unlocks a third slot" beats "+20%".
- **Test for side games.** If a layer could be removed and only a multiplier would be missed, it isn't connected.

## Builds

A build is a set of choices that work together towards a goal. It needs:

- **A real limit.** A budget with upkeep forces trade-offs. Slots alone tend towards "best item per slot".
- **Parts that change rules,** so combinations matter more than sums.
- **Goals that ask for different builds.** If every goal wants the fastest run, there is one build.
- **Feedback before the run,** such as what it will be good and bad at.
- **Cheap experiments.** Save and reload builds, and make a bad one cost minutes.

Check for a dominant build: list three goals and the best build for each. If two are the same, change a goal or a part.

## Unlock trees

- Big nodes change a rule. Small levelled nodes sit on the path to a big one, and the path shows where it leads.
- Every node says what it does in numbers or in a plain rule.
- A node's price never depends on the order things were bought in.
- Give the tree a shape people remember. Regions with names beat an even web.
- Show what is affordable without hunting for it.

## Active and idle

- Reward attention with **better choices**, not with taps or with bonuses that only run while the game is open.
- Make the difference a playstyle where possible: some builds want visits, others want to be left alone.
- Automation is a reward. Automate a chore soon after the player has mastered it, and before it annoys them.
- Whatever runs while the player is here also runs while they are away.

## New systems

- One at a time. The next opens when the last is routine.
- Early on, something new every few minutes. Later, something new at every visit for the first week.
- No stretch of more than about three days without a new lever.
- Each new system names what it replaces or automates. If the answer is always "nothing", the game only ever gets heavier.

## Warning signs

| Sign | What it usually means |
|---|---|
| The game needs a tool to explain why things stopped | Visits are repairs, not choices |
| Balance has to be retuned for every map or variant | Too much variation sits in the input, too little in the choices |
| A tenth currency | Two systems doing the same job |
| Players reset on a timer | The reset is a chore; automate it or change it |
| New content fixes boredom in old content | The core loop isn't good yet |
| The best move is to do nothing for a week | A wall with no lever |

## Reviewing a proposal

Report in this order: the choice it creates, what it connects, how it could be broken or ignored, what it costs in screen space and new words, and the smallest example that would prove it. Say plainly if it isn't worth adding.
