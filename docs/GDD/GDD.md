# Evolution Idle: master design

**Status:** Idea · **Updated:** 2026-12-28

This page holds what applies to every system. Only [the brief](#the-brief) is agreed so far. Everything marked "proposed" waits for answers in [questions.md](questions.md).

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

## Pitch (proposed)

Start as a single cell. Grow a body, then a species, then a mind that can rewrite its own body. Every creature you design is a build, and every extinction leaves you with something the next one can use.

**What makes it different:** the layers are one living thing at three scales, not three games. The cell you built is in the creature's body, and the body decides what kind of society it can form.

## Proposed pillars

A feature that fights a pillar gets cut.

1. **One life, three scales.** Each layer is made of the one below and changes it in return. No layer is a separate game. (L1, L3, L4, C5)
2. **The creature is the build.** Choices about the body change the rules you play by, not just the numbers. (C1, C3, R1)
3. **Every reset opens something.** A new part, rule or path, shown before you commit. (L2, T3)
4. **One screen, one decision.** Each screen fits a phone and puts the next choice within reach. (U1, U2)
5. **Your time is respected.** Being away is never punished, and nothing important is hidden. (K8, K11, C6)

## The layers

| Layer | From the brief | Still open |
|---|---|---|
| Micro | First contact with the game; leads to creatures | What you do there (M1), how long it lasts (M2), what it becomes later (L3) |
| Creature | Where creatures are made, from simple to thinking | How you make one (C1), what it does (C2), what sets two apart (C3) |
| Science | Grows out of language and culture; reaches back into living creatures | Where it starts (L5), how it plays (S1), what it can change (L4) |
| Metaphysical | Maybe later | Whether to leave room for it now (L7) |

If the recommended answers hold, the layers connect like this:

```mermaid
flowchart BT
  M[Cells] -- tissues, energy --> C[Creature]
  C -- population, senses, a brain --> S[Science and culture]
  S -- medicine, breeding, gene editing --> C
  C -- automates --> M
  S -- automates --> C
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
| Run | The time between two resets of the same layer |
| Reset (prestige) | Ending a run on purpose for a lasting reward |
| Build | The set of choices a run is played with |
| Example | A small interactive page that shows one agreed rule working |

## Changelog

| Date | Change |
|---|---|
| 2026-12-28 | First draft from the brief |
