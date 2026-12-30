# E18: three games that share cards

**Question:** do the cell, the creature and the society feel like three different games, and still like one life? ([L10](../../docs/GDD/questions.md#l10), and the deal in [L14](../../docs/GDD/questions.md#l14) to [L17](../../docs/GDD/questions.md#l17), [C11](../../docs/GDD/questions.md#c11), [S7](../../docs/GDD/questions.md#s7), [R15](../../docs/GDD/questions.md#r15), [L8](../../docs/GDD/questions.md#l8))

One life of 36 turns, about ten to fifteen minutes. You can also start at the creature or at the society: `?start=1` or `?start=2`. `?seed=n` opens a fixed life. `?way=hunter|herd|rooted|swarm` is the way of life the skipped part was played for.

| Game | When | What you do | What it gives | How it is lost |
|---|---|---|---|---|
| **Cell:** arrange | every turn | One card: into a ring of five, or against somebody out there. Filling an empty place is free, anything more costs food | Food, 1 for each neighbour of the same sign | It is eaten. What it can't take goes up |
| **Creature:** adapt | every 3rd turn | One of the young lives on, on the head, the back, the belly or the legs, and keeps half of what was there. The world asks one place for a number, and one sign counts double | Every part takes 1 off each hit on the cell | Three bad generations in a row, hungry or not ready |
| **Society:** govern | every 9th turn | Build one work, share out the people, keep an idea | Food for the animal, less asked of it, ideas, or less smoke | Too much smoke, or too few people left |

**What is agreed and tried here:** one card with three faces that keeps its number and sign. Cards go up, and are gone from where they were. Ideas change a rule in all three games. Each age brings its own trouble, and every idea brings one more. What a layer can't take goes up, and only the top one can end the run. The cell minds itself and calls you. Three and three.

**What was filled in to make it work, and is not agreed:** all numbers and all seven ideas. That only links make food. That a young one keeps half of what it replaces. That a hungry, cold or beaten generation counts the same. That signs feed, carry, think and clean in the society. That one of you dies for each number the animal is short against the ice. That worn cards recover when the deck is shuffled, and all cards grow by 1 with each age.

The pictures are the old prints from [E16](../e16-paper/README.md). How they are used is still being chosen.

## What the simulated player found

How many of 40 to 60 lives get through the ice:

| Way of playing | Gets through |
|---|---|
| Careful in all three games | 52% |
| Leaves the cell to itself all the time | 10% |
| Never sends a card up | 18% |
| At random | 0% |
| Hunter / herd / rooted / swarm | 53% / 35% / 65% / 50% |

- All three games are needed: leave one out, and the life is usually lost at the ice.
- The first version of the creature stopped evolving. A young one of 4 could never replace a part that had grown to 13. That is why it now keeps half of what was there.
- While every part made food, arranging the ring didn't matter. Now only links do.
- Taking an idea whenever it is offered: steam 80%, medicine 71%, sails 65%, cooking 63%, writing 58%, walls 55%, printing 40%, in 20 to 24 lives each. Steam is probably too good and printing too weak.

## Testing with people

The owner, 2026-12-30: "Three games in one seems fine. Will probably need some human testing for feedback." A proposal, not agreed:

- Three to five people who don't know the game, one at a time, on their own phone. Ten minutes, "From the start". Say nothing, and note where they stop or tap something that isn't a button.
- Then ask: What were you trying to do? Which of the three did you like best, and which did you forget about? What made you lose or win? Did you send a card up, and why? Would you play again?
- It works if most of them, unasked, can say that cards move up, and can name one thing in one game that changed another. If they play only the cell, the three are too much at once, and the creature should come later in the first runs.

## Not solved

- The herd is the weakest way of life. A choice between two roads is worth less than it looks.
- “Three” in three and three has not been tested against other numbers.
- “The rest goes up” seldom happens before the ice, because the animal takes a little off every hit.
- Combining cards, trees and what you keep between runs are not in it.
- A simulated player can't tell whether it is fun, or too much to keep in mind.
- Not tried on a real phone.

Nothing on the page shifts after a tap, except the chosen card, which lifts a little. Visitors keep their column, and cards their place in the hand, for as long as they are there.
