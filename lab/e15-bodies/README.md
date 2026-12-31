# E15: the bodies

**Question:** how should the living thing itself be drawn, in a book that already looks like [E13](../e13-guide/)?

The owner, 2026-12-29: "a new subagent specifically for how cells, creatures and societies could look, with options for direction, while trying to be synergistic with the new design". Earlier: "abstract the cards when placing on the cell, creature or society (visually)", and "Maybe a bit alien as well. Personality is nice."

**Nothing here is agreed.** The pages, inks, signs, lettering, card pictures and part discs are E13's and stay as they are. Only what stands behind the discs changes.

| Version | Idea | Built on |
|---|---|---|
| A, "Cut paper" | **From outside.** Flat shapes, no outlines, straight lines and patterns. Every part is something you can see on the animal. A town is a hill with houses and the animals that live there | Charley Harper's pictures in *The Giant Golden Book of Biology* (1961), and what he called [minimal realism](https://coolhunting.com/culture/charley-harpers-animal-kingdom/) |
| B, "Works" | **From inside.** A black body, cut open. A part is a room, a chain is a pipe, the staff are cells, and the cell you began as runs the boiler. A town is the same thing, dug into the ground | Fritz Kahn's poster *Der Mensch als Industriepalast* ([1926](https://rheinland.museum-digital.de/object/22098)): the human as a chemical works |
| C, "Colony" | **From its parts.** There is no body, only organs, strung together in good order. A town is a plan seen from above, and the people decide how many sides it has | Ernst Haeckel's *Kunstformen der Natur*, the plates of siphonophores (7, 17, 37, 77), and [the animals themselves](https://ocean.si.edu/node/107757): colonies where each member does one job |

## What is wrong today

The pages are printed, flat and sure of themselves. The cell on them is a black lump with two eyes, the creature is a cartoon with an outline, on an island, and the society is a pile of clip art. Three drawings by three people, none of whom made the book.

## Compared

| | A, "Cut paper" | B, "Works" | C, "Colony" |
|---|---|---|---|
| Good at | An animal you know at once. The clearest when small | Shows why it earns. The same drawing at all three sizes, so you see the cell in the creature | The strangest one. Drawn with the same pen as the cards. No two builds look alike |
| Its best | The creature | The society and the cell | The creature |
| Weak at | The cell. The parts on it have little to do with those on the animal. Houses get crowded | 12 of the 28 creature parts only show as a room, not from outside. The rooms repeat the picture on the disc | The society. A mine and a fire are both an orange triangle. Hard to love at first sight |
| To draw 28 kinds of creature | 4 bodies, and a shape by hand for every part. 28 houses on top of that | 4 outlines, 16 things to stick on | 21 organs, 4 ways to string them |

**My pick is B**, as a proposal. It explains the engine, it is the cheapest to grow, and it is the only one where cell, creature and society are clearly the same life. C has the most striking creatures. If personality counts for more than explaining, take C.

## The page

`index.html`. Three directions at the top, four moments at the bottom, always the same life in front of you.

- **Cell:** 1, 4 or 8 parts, and "Hit it" for a part that has lost health (the idea from E14).
- **Creature:** the four ways of living. **Tap a card to put a part in, tap a disc to take it out.** The body is drawn again from what is there.
- **Society:** the six peoples, small and grown, with some smoke or lots.
- **Small:** the "Life" page, the fossil shelf, the end page and the tabs.

A state can be linked: `?d=c&m=creature&way=rooted&parts=wings,ears.24,fur` (`d` a, b or c; `m` cell, creature, society or small; also `stage`, `hit`, `path`, `grown=0`, `smoke=0.95`). `sheet.html?d=a&w=creature` shows 24 builds at once, `&w=society` twelve towns.

## My own filling-in, not agreed

- What each part looks like on a body, and where it goes.
- A higher number makes a bigger organ. Two signs give two inks.
- What each people builds: farmers a field, builders a tower, travellers a harbour or a road, storytellers a fire in the middle, warriors a wall, muddlers nothing straight.
- How a hurt part looks: torn paper (A), a room under water (B), the print wearing off (C).
- Movement: a slow idle, and one quick pop when a card lands. All of it stops with reduced motion.
- The encounters, numbers and names on the pages are examples.

## Not solved

- The shelf has 28 fossils: four ways times six peoples, and none. Here only the way and the build change the body. **What a people does to the look of its animal is not drawn.**
- With six parts of high numbers, C's hunter and rooted organs cover each other.
- In A, an animal can disappear against a hill of its own colour (a herd of storytellers).
- Lots of smoke hides much of the town in C. That may be the point, but the parts can't be read then.
- E13 is only read, never changed. If its `kit.js`, `body.js` or `art.js` change, look at this again.

## Files

`a.js`, `b.js`, `c.js`: one direction each, with the same functions (`cell`, `creature`, `society`, `hurt`, `fossil`). `lib.js`: inks, shapes and sums. `board.js`: the game's board, with any direction behind it. `main.js`, `page.css`: the page.
