# Evolution Idle: master design

**Status:** Idea · **Updated:** 2026-12-30

This page holds what applies to every system. [The brief](#the-brief) and [the answers so far](#agreed-so-far) are agreed. Everything marked "proposed" waits for answers in [questions.md](questions.md) or for a test in [the lab](lab.md).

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
- Mostly menus, and good looking. Screens that fit what the player is doing, not a set of scrolling pages. It looks like an old field guide, printed in flat inks (U4, agreed 2026-12-30).
- Design first: this document, then an interactive example of everything agreed, then a prototype on GitHub Pages.

## Agreed so far

Agreed 2026-12-28. The ids lead to the options and notes in [questions.md](questions.md).

**Cards** (the latest, and it changes some of what follows)

- The layers are played with cards, in at least four decks: cell, creature, science and world. What is agreed about them is in [cards and decks](features/cards.md#agreed-2026-12-28).
- It is played in turns, and nothing happens while it is closed. You may end a run whenever you like, but a life can also be lost. Each layer ends in its own way. (I5, I6, C9, S6, R13; since 2026-12-30)
- An action is a slot that takes a card and keeps working until the card can give no more. Actions and encounters are kept clearly apart. (D25, agreed 2026-12-29)
- A deck rarely shrinks during a run. Playing a card gives one back to your hand, except on an empty place and in an action. (D14, made clearer 2026-12-29)
- A pair you never tried shows a question mark, one that made nothing new a cross, and a known one its result. (D4, extended 2026-12-29)
- It can be tried in [the playable version](https://eysteinks.github.io/evolution-idle/play/). [Its page](features/playable.md) says what in it is agreed and what isn't.

**The player**

- You are life itself, carrying on as species come and go. (V1)
- What you should be proudest of is the engine you built. The creature is part of that engine. (V2)
- You guide a species as a whole, not a single animal. (C2)
- Real science with dry humour, perhaps a little alien. Real terms, loose rules. (V3, V4)
- Made for the owner first, then for players like them. (V5)

**Runs**

- A reset wipes everything and starts again from a single cell. What you buy between runs stays. (L2)
- The first reset comes after one to two hours. Several more follow before the first creature. (K4)
- Upgrades between runs can later automate parts of a layer or speed up catching up. (L2)
- Production never stalls. (K5)
- A reset pays into the tree of every layer you reached. That is how each layer has its own prestige. (L6)
- How long a run lasts depends on how far you go and on your upgrades. (R4)
- Builds exist to reach goals that unlock something lasting. Early builds specialise, later ones generalise, because later goals ask for more at once. Rewards and speed count too. (R1, R2, R8)
- Effects are shown before you buy, and no goal is secret or missable. (K11)

**Pace**

- About a week as cells, and science after about a month. Version one lasts half a year or more and reaches the singularity. (M2, S4, I2, S3)
- Four to eight short visits a day. Progress is the turns you play. (I1, I5)
- No repeated tapping, nothing an autoclicker could solve. (M3)
- New systems arrive one at a time. (K6)
- Numbers grow big, then start small again in the next layer. (I4)

**Layers**

- Within a run the layers are nested and all alive at once: cells inside the creature, creatures inside the society. (L1)
- In the cell layer you build a cell. No petri dish theme, except perhaps around the middle of the science layer. (M1)
- What you accomplish as cells decides which creature you get and sets the direction for the creature and science layers. (C1, C5)
- You then design the creature's start, and mutations shape it as it lives. Cells then help it adapt, but make no large changes to what it is. (C1, L3)
- Creatures differ by way of life: hunter, herd, swarm, rooted. (C3)
- One species at a time, and each leaves a fossil for later runs. It can be lost: it runs short, meets something larger, or loses its place. (C4, C9)
- The body opens and closes paths for the society. (S2)
- Science reaches back into the living creature mainly through new actions. (L4)
- There is room for a metaphysical layer, but no design yet. (L7)
- A species settles habitats, faces rivals and runs a food web. (C2)

**Three games that share cards** (agreed 2026-12-30)

- The layers are three games that share cards. **Cards go up. Rules and trouble come down.** In the cell you arrange, with the creature you adapt, and in the society you govern. (L10)
- **One card, three faces.** A card that is sent up turns over: Engulf 5 becomes Jaws 5, and later Cooking 5. The number and the sign stay, and what it does is new. It is gone from where it was. (L14, L15)
- What you find out higher up changes how the games below are played. (L15)
- **Three and three.** Three turns are a generation, and three generations are an age. The number is fixed and shown. (L16)
- **When a layer is lost, the rest goes up.** What a part can't take goes to the next part, and what a layer can't take goes to the layer above. Only the top layer can end the run. (L8)
- **Trouble.** Not everything out there bites. Some puts cards to sleep, steals one, moves in, slips in bad cards, or turns a part against you. It says beforehand what it will do. Beat it and it is undone, and it ends with the age. (R15)
- **Trouble comes from above too.** Each age brings its own, like cholera with towns, and so do your choices. (L17)
- The three decks work the same way: draw three, play one, and used cards are shuffled back in. (D31)
- One thing comes at all three layers, and each meets it in its own way: the cell gets a timer, the creature a demand, the society an offer. (L11)
- The higher the layer, the less often it has a turn. (L12)
- Once there is a creature, the cell minds itself, and calls you when something is about to go wrong or very right. (L13)
- **The creature** chooses who lives on, answers the place, meets one other, and wanders. (C8) Everybody plays the same game, and the way of life decides what you meet most. (C11) Its body is places with a job: head, back, belly and legs, and a card does something else in each. (C10) It ends when it runs short, meets something larger, or loses its place. (C9)
- **The society** holds ideas in few slots, shares out its people as a small civilisation, and goes through ages with one large choice each. (S1) It is one machine: work gives ideas and smoke, enough ideas end the age, and one of them is kept in a slot, where it changes a rule in all three games. (S7) It ends by its own smoke, or by another society. (S6)

**Screens**

- Nothing is placed on a map. (K3)
- Tabs for layers, upgrades and goals. (U1, U5)
- The body is the engine: you see the parts at work. (U3)
- The cell and the creature are cut from old engravings, as paper. Each layer is drawn by itself: no cell inside the creature, and neither of them in the society. Prints are black on cream, with the suit as a coloured edge, on all three layers. The cell has an engraved skin in pond water, the creature a big head and brass pins, and the people of the society have the creature’s head. The society stands on a pop-up book, under woodcut clouds, with new houses and a new ground in every age. The cell’s links are tubes of its own skin, from edge to edge. The creature stands on old layers with fossils. (U6, U7)
- Icons on cards are drawn with a sharp pen, and nobody smiles. Who turns up at the cell is only half seen in the dark. What the world asks for, and treasures, are rock drawings. (U8)
- Upright phone first. Scrolling is avoided, not banned. A view that is one thing fits on one screen. (K9, U2)
- Nothing shifts when something is tapped. What isn’t part of the change stays where it is. (Owner, 2026-12-30)

**Trees**

- About 100 nodes each, perhaps more, with a few either-or forks. (T2, T4)
- Some nodes cost another layer's currency. (T5)

## Where the answers pull against each other

Each one has a question or a lab experiment that settles it.

| Tension | Settled by |
|---|---|
| A reset wipes everything, but runs must not feel like the same game from the start every time | R5, I3 |
| Version one should last half a year and reach the singularity, but each loop is to be played before the next is added | P3 |
| No tapping, but an active player should be two to three times faster, so the gain has to come from choices | E2 in [the lab](lab.md) |
| Cards go up and rules come down (L15), but how much one good card is worth in the next game is still open | D24, E18 |
| Three games that share cards, but each new game is more to learn, and new systems should arrive one at a time | L10, K6 |
| All three decks work the same and never shrink, so a late deck has far more cards than anyone can know | D29 |
| The higher layers have a turn less often, but you choose which deck to draw from | L12, D3 |
| Half a year of play, but nothing grows while you wait, so it must come from things to discover | I2, D22 |
| The first creature after about a week, but the first playable version shows all three layers thinly | M2, P3 |

## Pitch (proposed)

Start as a single cell. Build an engine out of living parts, grow it into a body, then a species, then a mind that can rewrite its own body. Each run starts over from one cell, and what you have learned decides how far the next one gets.

**What makes it different:** three games played with the same cards, and one living thing. The cell you build decides which creature it can become, and the creature decides what kind of society it can form.

## Proposed pillars

A feature that fights a pillar gets cut.

1. **The engine is alive.** You build something whose parts set each other off, and you can see it work. Cells, creature and society are all parts of it. (V2, R6, U3)
2. **One life, three games.** Each layer plays by its own rules, but it is made of the one below and changes it in return. A layer that could be taken out without the others noticing is wrong. (L10, L1, L3, L4, C7)
3. **No two runs start the same.** Every reset opens a new part, rule or path, shown before you commit. (R5, L6, T3)
4. **One screen, one decision.** Each screen fits a phone and puts the next choice within reach. (U2, U5)
5. **Your time is respected.** Being away changes nothing, mastered stretches don't have to be repeated by hand, and nothing important is hidden. (I5, K11, I3)

## The layers

| Layer | Agreed | Still open |
|---|---|---|
| Micro | You build a cell, over several resets, and it decides which creature you get | What makes its engine work (R6), what limits it (R7), what makes runs differ (R5) |
| Creature | You guide one species, designed at the start and shaped by mutations | How a cell run opens it (C7), how its four kinds of turn fit together (C8) |
| Science | Grows out of language and culture; reaches back into living creatures | Where it starts (L5), how its ideas, people and ages fit together (S1) |
| Metaphysical | Maybe later, with room left for it | Everything |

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

The owner has kept the third and fifth (K11). The rest are suggestions.

- **No layer adds its own controls.** The same few gestures and panels work in all three. This is the main lesson from [Spore](../research/inspirations.md#spore).
- **No lonely systems.** A new system uses something you already make and pays back into an older one.
- **Every part says what it does.** Show the change before the purchase, the payout before the reset, and the condition before the unlock.
- **It waits for you.** Nothing happens while the game is closed, so no system may depend on time passing. (I5)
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
| Experiment | A page in the lab that compares versions of an undecided rule |

## Changelog

| Date | Change |
|---|---|
| 2026-12-28 | First draft from the brief |
| 2026-12-28 | First answers recorded; pitch, pillars and layer diagram redrawn around the engine and the full reset |
| 2026-12-28 | Remaining answers recorded; the lab proposed for what needs testing |
| 2026-12-28 | Cards agreed as the way to play the layers |
| 2026-12-28 | Turns agreed instead of time, with nothing happening while away. First card prototype |
| 2026-12-29 | Decks that don't shrink, and marks for pairs that are tried and untried. Records checked against everything the owner has written |
| 2026-12-30 | Three games that share cards, how creature and society play and end, and the look. The pitch and the second pillar reworded to match |
| 2026-12-30 | The society is drawn as a town on the animal. Taken back the same day |
| 2026-12-30 | The cell and the creature are cut from old engravings, and each layer is drawn by itself |
| 2026-12-30 | What "three games that share cards" means: cards go up, rules and trouble come down |
| 2026-12-30 | The look is settled: 18 small choices for the three layers, and the icons |
