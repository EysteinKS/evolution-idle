# The lab

**Status:** Agreed way of working, round one in progress · **Updated:** 2026-12-30

A set of small playable experiments that settle what can't be decided on paper. It serves the answers to [K10](questions.md#k10), [P1](questions.md#p1) and [P2](questions.md#p2).

## What an experiment is

One question, one page, two to four versions of the answer. You switch between them, play each for a few minutes, and say which one you would play again.

- **Same start for every version.** Same parts, same goal, same length. Only the rule under test differs.
- **Rules and looks are tested apart.** Rule experiments use plain shapes. Look experiments have no rules. Otherwise the prettiest version wins.
- **Time can be sped up.** Buttons for faster time and for "away for eight hours", so a week fits in one sitting.
- **Resets are part of the test.** A version counts only after the second and third run, since that is where runs must feel different.
- **A simulated player goes first.** It plays every version many times and removes broken ones before you spend time on them.
- **Made to be thrown away.** The rule and what we learned move on to the design document. The code does not move on to the game.

## What decides it

1. **You:** keep, change or drop each version, with a note. The main question is always "would you start one more run?"
2. **The simulated player:** how many builds are nearly as good as the best one, how much choices matter compared with random ones, the longest wait between two choices, and how much faster an active player gets (the target is two to three times, [K7](questions.md#k7)).

If no version is worth another run, the question goes back to the drawing board. We don't rescue it with more systems.

## Experiments

| Id | Experiment | Versions | Settles | Needs |
|---|---|---|---|---|
| E1 | **The look:** the same three screens in each style, one per layer: a cell at work, a creature, a piece of the science tree | Sunlit water, natural history plate, old painted plate, deep sea, pixel art; then one that combines the favourites | U4, then K12 | — |
| E2 | **The cell engine:** the same parts under three rules, with a reset | Parts set each other off, growing uncovers more, parts count each other | R6 | — |
| E3 | **Limits:** the winning engine under each limit, with a chosen or an empty start | Energy, slots, points | R7, R3 | E2 |
| E4 | **The next run:** five runs in a row, squeezed into minutes | Way of living, world, random parts, upgrades only; and three ways back to where you were | R5, I3 | E3 |
| E5 | **From cell to body:** finish a cell and see which creatures it opens | Traits open plans, goals open plans, both | C7 | E3 |
| E6 | **One habitat:** a species meets climate, food and rivals | One system, or your way of life decides the emphasis | C8, then L5 | E5 |
| E7 | **The unlock tree:** pan, zoom and buy on a phone | One tree per layer, several small trees; levels, unlocks or a mix | T1, T3 | — |
| E8 | **A society's ideas** | Ideas in few slots, a small civilisation, a timeline | S1 | E6 |
| E10 | **Three decks:** the card game, thin | One | D5, D17, D24, R11 | — |
| E11 | **A direction:** the same five moments drawn three ways, around the card pictures, suits and trees we keep | Black plates, field guide, in plain sight | U4 | — |
| E12 | **How a life ends:** ten ways to lose, each a small game of about ten turns with the same cell and visitors | Timers, cards, body, ice, hunger, waste, sick, crowd, age, a mix | R13, R14, D30 | — |
| E13 | **The whole game as a field guide:** the look the owner wanted more of, on every screen, with the rules of the playable version. A contents page opens each one | One | U4 | E11 |
| E14 | **Three layers, three endings:** a cell that is attacked, a creature that runs short, a society that chokes itself, and all three together with links both ways | Cell, creature, society, all three | R13, R14, C9, S6, L8, L9 | E12 |
| E15 | **The bodies:** how a cell, a creature and a society are drawn on the field guide's pages. Parts can be tapped on and off, and the body changes | Cut paper, works, colony | U6 | E13 |
| E16 | **Paper puppets:** the bodies again, as jointed cutouts from old engravings, in four rounds | Round one: three ideas for each layer. Round two: the best of them on real pages. Round three: they walk, limp and swap parts, and ages pass. Round four, the look workshop: six choices for each layer, seen at once in one large picture. Five of them got more options after the first answers | U6, U7, C10 | E15 |
| E17 | **Trouble that moves in:** six things that don't bite, each as a small cell game, and one with all of them | Sleep, thief, fog, lodger, virus, sunlight, all six | R15 | E14 |
| E18 | **Three games that share cards:** one life of 36 turns, with the cell every turn, the creature every third and the society every ninth | From the start, from the creature, or from the society. Four ways of life, seven ideas | L10, L14 to L17, C11, S7, L8, D3 | E14, E16, E17 |
| E19 | **Icons:** a workshop for the icons of cards and visitors, seen on real cards, slips and encounters | Eight ways for the cards and six for the visitors, then faces, colour and line | U8 | E16 |
| E9 | **What the cell does:** Kin plus the same four actions, steered in three ways. Each run starts in a puddle you pick, and a button jumps to the same cell inside a body | One thing at a time, split the effort, answer what turns up | M8, M4, M5 | E2 |

**E10 grew into [the playable version](features/playable.md) (2026-12-29),** at the owner's request, before a verdict on E10 itself. The verdict on the playable version replaces it.

**E10, three decks (2026-12-28).** The cards as agreed, with all three layers, thin: turns, one world deck, encounters, and a first deck and world built between runs. One version, not three, because the answers left few forks. It settles D5, D17, D24 and R11, and gives E4 and E5 something to build on. What it fills in and what the simulated player found is in [cards](features/cards.md#what-the-first-prototype-filled-in-not-agreed).

**E9 is finished but overtaken.** All three versions work and are kept in `lab/e9-actions/`, unpublished. The cards replaced the steering they compare.

**E1, first reactions (2026-12-28, from unfinished pictures):** the owner likes deep sea and natural history best, and sunlit water too. They would rather combine them than settle on a single mood. Proposed for the combined version, not agreed:

- **Life is in the water, knowledge is on paper.** Cells and creature live in the water. Upgrades, goals and the collection of past species are plates in a naturalist's book.
- **Light follows the place.** One drawn world, from sunlit surface to dark deep, depending on where the species lives.
- **What never changes:** the shapes of the parts, the lettering, the controls, and the colour that means "you can do this".

**E2, first verdict (2026-12-28):** Kin is the best so far, and could inherit from the other two. It isn't enough on its own for the cell stage. The proposal for more depth is in [the cell stage](features/cell.md). An independent player's findings are in [the E2 notes](../../lab/e2-engine/README.md).

## How a round runs

1. **Brief.** One page per experiment: the question, the fixed parts, what each version must show.
2. **Build.** One agent per version, in parallel, so each version gets its best form instead of being the leftover of a favourite.
3. **Test.** An agent that built none of them plays everything on a phone-sized screen, runs the simulated player and reports what is broken, dull or unfair.
4. **Fix and publish.** The versions go into one page in the lab.
5. **Verdict.** The owner plays and decides. The answer goes into [questions.md](questions.md), and the next round starts from it.

**Rounds:** E1 and E2 first, then E9, then E10. What comes next depends on the verdict on E10. E3 to E6 and E8 were planned for a game without cards. Their questions are now tried in [the playable version](features/playable.md), except how a creature lives, which needs a prototype of its own ([C8](questions.md#c8)).

## Technique

- Plain web pages without a framework or a build step, so an experiment is one folder.
- Each version's rules sit in a file of their own, without any screen code, so the simulated player and the page run the same rules.
- The technique for the real game ([K12](questions.md#k12)) is chosen after E1.

## Changelog

| Date | Change |
|---|---|
| 2026-12-28 | First proposal |
| 2026-12-28 | Agreed. Round one started: E1 and E2 |
| 2026-12-28 | First verdict on E2; E9 proposed, then rebuilt around actions |
| 2026-12-28 | E9 approved and started |
| 2026-12-28 | E9 finished and set aside. E10, three decks, built after the owner's second round of answers on cards |
| 2026-12-29 | E10 grew into the playable version |
| 2026-12-29 | E11, a direction, after the owner found the printed box too generic, and its panels short on personality and slow to read |
| 2026-12-29 | E12, ten ways to lose, after the owner proposed timers, health and running out of cards |
| 2026-12-29 | E13, the field guide on every screen, at the owner's request |
| 2026-12-29 | E14, three endings, after the owner liked the three in one for the cell and wanted the other stages to end in other ways |
| 2026-12-29 | E15, the bodies, at the owner's request |
| 2026-12-29 | E13 got its animations, at the owner's request, with a page that shows them one by one |
| 2026-12-30 | E13 became the look of the playable version, at the owner's request |
| 2026-12-30 | E16, paper puppets, after the owner linked to a moving paper cutout |
| 2026-12-30 | E17, trouble that moves in, after the owner asked for encounters that do more than hit |
| 2026-12-30 | E16, after round two the owner chose the town on the animal as the main direction for society ([U7](questions.md#u7)) |
| 2026-12-30 | E16, “Pick the looks”: old prints for the cell and the creature. No town on the animal, no cell in the creature, and neither of them in the society. A new round with finer choices ([U6](questions.md#u6), [U7](questions.md#u7)) |
| 2026-12-30 | E18, three games that share cards, built on the deal. The owner: “Three games in one seems fine. Will probably need some human testing for feedback.” So the idea stands, and whether people can follow it is not known. How to test it is in [its README](../../lab/e18-three/README.md#testing-with-people) |
| 2026-12-30 | The look workshop (E16, round four), after the owner asked for more granularity within old prints. 13 of 18 choices are settled |
| 2026-12-30 | More options in the look workshop for links, both grounds, ages and smoke. Several can be chosen for the ages. Ages, society ground and smoke are answered; links and the creature’s ground came later the same evening. All 18 are settled ([U6](questions.md#u6), [U7](questions.md#u7)) |
| 2026-12-30 | E19, the icon workshop, after the owner asked for something slightly less cutesy. Sharp pen for the cards, no faces. For the visitors a switch in the game between rock carving and half seen ([U8](questions.md#u8)) |
| 2026-12-30 | E18 got the look from both workshops, on the same rules, so that it is what people see when it is tested. What was filled in is in [its README](../../lab/e18-three/README.md#the-look) |
| 2026-12-30 | U8 is settled: “Pick D”, half seen for visitors and rock drawings for what the world asks. And E18 became the playable version: “Now, put it all together in the live game” ([the playable version](features/playable.md)) |
