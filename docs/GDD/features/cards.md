# Cards and decks

**Status:** Idea · **Updated:** 2026-12-28 · **Example:** none yet, only [example cards](card-examples.md)

The heart of the game, since 2026-12-28. The first section is agreed. The rest is a proposal, and the questions that decide it are on [the owner's board](../questions.md#up-next).

## Agreed 2026-12-28

- **At least four decks:** cell, creature, science and world.
- Energy pays to draw three cards and play one. The deck never plays itself. The order is random, and the deck is shuffled when it is empty.
- **A card can go** on your cell, onto a part to combine with it, into an action slot for its effect, or into an encounter. More places may come ([D16](../questions.md#d16)).
- A card has a type, stats, and effects that depend on where it is used.
- **Cards can be used up to create new ones,** for the same layer and for the one above.
- **The creature deck builds the creature first,** and then helps and commands it.
- What you built and did in one layer fills the next layer's deck beyond its basics. Layers can add cards to each other's decks during play.
- Combinations are learned by playing and kept in an encyclopedia.
- Resets stay, and may lean towards a roguelite.

**Leaning, not agreed**

- Less of an idler, more of an incremental game in turns, without managing time ([I5](../questions.md#i5), [I6](../questions.md#i6)).
- The deck should never shrink during play ([D14](../questions.md#d14)).
- Strength alone may be too one-sided. Perhaps something like rock, paper, scissors ([D15](../questions.md#d15)).

## Goal

> Every turn is a few small, real choices: which of these three, and where. Over months you learn what life can be made of. Serves pillars 1 to 3.

## A turn (proposed)

1. **The parts in your cell make energy.**
2. **You draw three and play one,** as often as you can pay. Each draw costs more than the last, so a small cell plays one card and a large one six. That is how growth is felt.
3. **The world moves.** Weather runs out, visitors act, and what you did may make the world draw.

Numbers in effects are written as turns or shares, such as "two turns of energy" or "double this part". They don't go stale as the numbers grow.

## What is on a card (proposed)

| | Attribute | What it is for |
|---|---|---|
| On the face | **Name and picture** | |
| | **Suit**, one or two | Food, Thread, Bag, Code. Parts count each other's suits ([Kin](cell.md)), encounters compare them |
| | **Strength**, 1 to 9 | Size as a part, force as an action, number in an encounter |
| | **Type** | Part, deed, habit, find or burden. For the world: ground, visitor or weather |
| When you look closer | **An effect for each place** | One line each |
| | **Known combinations** | From the encyclopedia |
| | **What it leads to** | Its grown-up version in the next layer |
| | **A mark**, at most one | A small twist from a copying mistake: *twin* counts as both suits, *clingy* stays in the hand, *asleep* counts double in the next layer |

**Left out on purpose:** a price (the draw is the only price), rarity and levels.

| Type | What it does |
|---|---|
| **Part** | Settles in and works every turn |
| **Deed** | Happens once and comes round again |
| **Habit** | Sits in one of a few places, changes a rule and has a cost. This is what identity was |
| **Find** | Weak alone, made for combining |
| **Burden** | In the way until you find its use. Oxygen is poison until you have a mitochondrion |

## Encounters: a circle of four suits (proposed)

**Skin stops teeth, teeth catch legs, legs outrun poison, poison gets through skin.** Bag beats Food, Food beats Thread, Thread beats Code, Code beats Bag. Across the circle, or in the same suit, the higher number wins. A card with two suits counts as the one you choose.

It holds in every layer. In a society, full stores outlast hunger, hunger stops armies, roads outrun rulers, and ideas get through walls.

An encounter is a row of rival cards. You see them, and you place a card opposite each. Win most places and you win.

**Why not only strength?** Simulated: three rounds, three cards to choose from, rivals tuned so that careful play wins about two places of three. Counted in hands where the choice mattered.

| System | The highest number was right | Places won by careful play | By always playing the highest |
|---|---|---|---|
| One number | 100% | 2.06 | 2.06 |
| Attack and defence | 100% | 2.06 | 2.06 |
| The right suit adds 4 | 93% | 2.02 | 1.88 |
| Circle, plus or minus 4 | 87% | 2.24 | 1.97 |
| **Circle decides, then the number** | **59%** | **2.40** | **1.50** |

The simulation knows nothing of what the card could have done elsewhere, which makes the real choice harder still.

## The world deck (proposed)

**One world for all layers, and size decides who meets a card.**

| Size | Who meets it | Example |
|---|---|---|
| Tiny | The cells, first in the water and later inside the body | A germ, something bigger than you |
| Large | The creature | A rival, prey |
| Everyone | All layers, each in its own way | Iron, drought, an ice age |

- In the cell stage the deck holds tiny cards and things for everyone. Each new age shuffles bigger cards in.
- That keeps the cells alive: when a germ is drawn, only cell cards can fight it.
- **What one layer does, the next one lives with.** Oxygen from the first cells rusts the iron out of the sea, and your society digs it up as ore.
- **Hoping for iron:** a reset unlocks it, and from then on it can be in your world deck. Five cards are drawn at the start and more when you make the world draw. A card drawn doesn't come back until the deck is empty, so iron always turns up in the end. With 18 cards it is among the first five in 28% of runs.
- **Treasure brings trouble.** For every two good cards you add between runs, you also choose a troublesome one ([D10](../questions.md#d10)).

## What happens to a part (proposed)

**Push out:** the cell has about six places. When it is full, a new card pushes out a part of your choice. The part does its deed on the way out, stronger for every turn it has sat there, and returns to the deck. So the deck never runs dry, and each play asks two things: what do I want in, and what do I want to go off? ([D12](../questions.md#d12))

**Using cards up:** two cards become one better, and a plain card in a suit you choose fills the gap. The deck keeps its size and gets better ([D14](../questions.md#d14)).

## Resets as a roguelite (proposed)

- **The egg.** You pack a few cards, and they are your next opening hand. An animal does restart as a single cell, running on what its mother left there.
- **Lay it in time.** Every age is harder. Lay the egg and everything in it comes along, or die out and keep only what you have discovered ([R10](../questions.md#r10)).
- **What lasts:** the encyclopedia, the kinds of cards you can start with, the world cards you have unlocked, and the trees.

## Cards between layers

| From | To | For example |
|---|---|---|
| Cell | Creature | A flagellum leads to fins, an old virus to placenta |
| Cell | Science | Yeast leads to beer and bread, mould to antibiotics |
| Creature | Cell | A bite sends an infection |
| Creature | Science | Night life leads to astronomy, herds to laws |
| Science | Creature | Fire shrinks the jaws, a granary brings a cat |
| Science | Cell | Antibiotics clear out every guest, also the ones you liked |

## What it puts in doubt

These answers were given for an idle game. They stand until I5, I6 and R10 are answered.

| Agreed | In a game of turns |
|---|---|
| Full speed while away, up to a day ([K8](../questions.md#k8)) | Nothing happens while away |
| An active player is two to three times faster ([K7](../questions.md#k7)) | Progress is the turns you play |
| It never dies out by itself ([C6](../questions.md#c6)) | It could, but only in a turn you play |
| Half a year or more ([I2](../questions.md#i2)) | Must come from things to discover, not from waiting. Six visits of three minutes a day is about 55 hours in half a year |

**Replaced:** buying and growing parts, steering actions ([M8](../questions.md#m8), E9), and puddles. **Kept:** Kin's suits as the engine, and the unlock trees.

## Risks

- **You know your card before reading the hand.** The most important thing to test.
- **Too many places.** Only places that take the card light up, and the first turns have two of them.
- **It stops being an engine.** The owner wants to be proudest of the engine ([V2](../questions.md#v2)), so the cell stays the biggest thing on the screen.
- **Discovery against openness.** Effects are shown before you choose ([K11](../questions.md#k11)), but combinations are to be discovered ([D4](../questions.md#d4)).
- **Many effects to read.** One card has up to five lines. The face shows only suit and number, and a place shows its line when you hold the card over it.

## Where the ideas came from

The owner's outline, a first proposal, and [five theorycrafters](../../research/deckbuilding-ideas.md), one of whom found that the first proposal drained the deck.

## Changelog

| Date | Change |
|---|---|
| 2026-12-28 | The owner's outline, a first proposal, a world deck, and the theorycrafters' findings |
| 2026-12-28 | First points agreed. Rewritten for turns, with a circle of suits, sizes for world cards, and the egg |
