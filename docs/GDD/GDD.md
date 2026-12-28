# Evolution Idle: master design

**Status:** Idea · **Updated:** 2026-12-28

This page holds what applies to every system. [The brief](#the-brief) and [the first answers](#agreed-so-far) are agreed. Everything marked "proposed" waits for answers in [questions.md](questions.md).

## The brief

Agreed 2026-12-28.

- An incremental idle game inspired by Spore, Cells to Singularity, CIFI, Idle Obelisk Miner and Realm Grinder.
- You create creatures: limited at first, later able to form language, culture and science.
- Three layers: micro, creature and science. A metaphysical layer may come later.
- The micro layer is at first only the way to the creature layer. Every later layer interacts heavily with the others.
- In time, the science layer can change the biology of a creature that is still alive.
- Each layer has its own prestige. Resets buy meta-upgrades that speed up parts of the game, raise rewards or open new parts of it.
- Large unlock trees for every layer.
- Interesting play within each layer and within each prestige.
- Builds: a run can be set up for a goal, to earn new unlocks.
- Mostly menus, and good looking. Screens that fit what the player is doing, not a set of scrolling pages. The graphics style is undecided.
- Design first: this document, then an interactive example of everything agreed, then a prototype on GitHub Pages.

## Agreed so far

Agreed 2026-12-28. The ids lead to the options and notes in [questions.md](questions.md).

**The player**

- You are life itself, carrying on as species come and go. (V1)
- What you should be proudest of is the engine you built. The creature is part of that engine. (V2)
- You guide a species as a whole, not a single animal. (C2)

**Runs**

- A reset wipes everything and starts again from a single cell. What you buy between runs stays. (L2)
- The first reset comes after one to two hours. Several more follow before the first creature. (K4)
- Upgrades between runs can later automate parts of a layer or speed up catching up. (L2)
- Production never stalls. (K5)
- Builds exist to reach goals that unlock something lasting. Early builds specialise, later ones generalise. (R1, R2)

**Layers**

- Within a run the layers are nested and all alive at once: cells inside the creature, creatures inside the society. (L1)
- In the cell layer you build a cell. No petri dish theme, except perhaps around the middle of the science layer. (M1)
- What you accomplish as cells decides which creature you get and sets the direction for the creature and science layers. (C1, C5)
- You then design the creature's start, and mutations shape it as it lives. Cells may help it adapt, but make no large changes to what it is. (C1)
- A species settles habitats, faces rivals and runs a food web. (C2)

**Screens**

- Nothing is placed on a map. (K3)
- Tabs move you between layers. (U1)

## Where the answers pull against each other

Each one has a question that settles it.

| Tension | Settled by |
|---|---|
| A reset wipes everything, but earlier idle games lost their appeal when every run felt like the same game from the start | R5, I3 |
| A reset wipes everything, but the brief asks for a prestige per layer | L6 |
| Cells may last a week or two, but the brief has them mainly as the way to creatures | M2 |
| Cells may keep the creature alive, but visits must not turn into repairs, and nothing stalls | L3 |
| Later builds generalise, but builds should stay different from each other | R8 |

## Pitch (proposed)

Start as a single cell. Build an engine out of living parts, grow it into a body, then a species, then a mind that can rewrite its own body. Each run starts over from one cell, and what you have learned decides how far the next one gets.

**What makes it different:** the layers are one living thing at three scales, not three games. The cell you build decides which creature it can become, and the creature decides what kind of society it can form.

## Proposed pillars

A feature that fights a pillar gets cut.

1. **The engine is alive.** You build something whose parts set each other off, and you can see it work. Cells, creature and society are all parts of it. (V2, R6, U3)
2. **One life, three scales.** Each layer is made of the one below and changes it in return. No layer is a separate game. (L1, L3, L4, C7)
3. **No two runs start the same.** Every reset opens a new part, rule or path, shown before you commit. (R5, L6, T3)
4. **One screen, one decision.** Each screen fits a phone and puts the next choice within reach. (U2, U5)
5. **Your time is respected.** Being away is never punished, mastered stretches don't have to be repeated by hand, and nothing important is hidden. (K8, K11, I3)

## The layers

| Layer | Agreed | Still open |
|---|---|---|
| Micro | You build a cell, over several resets, and it decides which creature you get | How long it lasts (M2), what makes its engine work (R6), what cells do later (L3) |
| Creature | You guide one species, designed at the start and shaped by mutations | How a cell run opens it (C7), how habitats, rivals and food fit together (C8), what sets two apart (C3) |
| Science | Grows out of language and culture; reaches back into living creatures | Where it starts (L5), how it plays (S1), what it can change (L4), when you first get there (S4) |
| Metaphysical | Maybe later | Whether to leave room for it now (L7) |

If the recommended answers hold, a run looks like this:

```mermaid
flowchart BT
  M[Cells] -- decide the body plan --> C[Creature]
  M -- help it adapt --> C
  C -- population, senses, a brain --> S[Science and culture]
  S -- gene editing changes what it is --> C
  M & C & S -- pay at the reset --> U[Upgrade trees]
  U -- new parts, automation, catch-up --> M
```

## Proposed guardrails

Several of these are habits from an earlier project. They stay only if K11 says so.

- **No layer adds its own controls.** The same few gestures and panels work in all three. This is the main lesson from [Spore](../research/inspirations.md#spore).
- **One in, one own, one out.** A new system uses something you already make, makes at most one thing of its own, and pays back into an older system.
- **Every part says what it does.** Show the change before the purchase, the payout before the reset, and the condition before the unlock.
- **It works while you are away.** A system without defined offline behaviour is not finished.
- **Simulate before tuning.** Run lengths come from a simulated player, not from guesses.
- **Save by lifetime.** Every piece of state is marked with the reset that clears it, from day one.

## Glossary

Working names.

| Term | Meaning |
|---|---|
| Layer | One of the scales the game is played at: micro, creature, science |
| Run | From a single cell to the next reset |
| Reset (prestige) | Ending a run on purpose for a lasting reward. It wipes all layers |
| Build | The set of choices a run is played with |
| Engine | The parts you have put together that make things, and set each other off |
| Example | A small interactive page that shows one agreed rule working |

## Changelog

| Date | Change |
|---|---|
| 2026-12-28 | First draft from the brief |
| 2026-12-28 | First answers recorded; pitch, pillars and layer diagram redrawn around the engine and the full reset |
