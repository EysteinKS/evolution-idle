# E11: a direction

**Question:** which of these would you recognise as this game, and no other? ([U4](../../docs/GDD/questions.md#u4))

The owner about the printed box, 2026-12-29: "the game starts to look too much like a generic mobile game." And: "I do like the appearance of the trees and the card icons and how the suits look. But otherwise the different modals and menus might lack a bit of personality and UX refinement for efficient information delivery."

So the card pictures, the suits and the trees stay. **Everything around them is open:** the table, the panels, the menus, the big moments, the lettering, and who is talking. The same five moments three times, each built on real projects. Pictures you can open on a phone, not a game.

| Version | Direction | Built on |
|---|---|---|
| `plates`: "Black plates" | Bright cards on a dark world of white engravings | Ernst Haeckel, *Kunstformen der Natur* (1899–1904), above all the plates he had printed on black: 31, 41, 61, 71 and 91. *Cultist Simulator* and *Book of Hours* (flat bright icon cards on a dark table), *Inscryption*, *Return of the Obra Dinn* |
| `guide`: "Field guide" | A pocket guide to a life that is happening to you, with an author who has opinions | Golden Guides and *The Giant Golden Book of Biology* (1961, pictures by Charley Harper), identification keys in real field guides, the book in *Return of the Obra Dinn*, *Strange Horticulture* |
| `chart`: "In plain sight" | No panels at all where it can be helped: every choice shows its result on the body itself | *Into the Breach* (you see what will happen before you do it), *Mini Metro*, the wall charts of biochemical pathways that Gerhard Michal began in 1965, player boards in eurogames |

## What is wrong today

Pictures of today's screens are given to whoever draws. Besides the look:

- Panels **describe** results in sentences instead of showing them. The part you tapped isn't pictured.
- The panel covers the body you are about to change.
- Growth, energy now and income a turn share one column without saying which is which.
- "This run" is a wall of text. It should answer one question: is it worth going on?
- Every panel looks and sounds the same, whoever you meet.
- The generic marks: thick even outlines around everything, a chunky display font, a glossy yellow button with a lip, a badge on every corner, blushing cheeks. Together they are the look of a thousand games. They may not come back here.

## What the game is

A turn-based incremental card game with roguelite resets, played upright on a phone. You are **life itself**: a cell, then a creature on top of it, then a society. **The body is the engine**, like a player board in a eurogame: cards become parts, neighbours with the same sign link into chains, and you see it work. Real biology with loose rules, dry humour, perhaps a little alien. Personality matters, and comes from the drawing and the words, not from cute faces. No petri dish, no microscope, no laboratory.

**What stays:** the pictures in `shared/art.js` (`art(key)` gives an SVG string drawn with `--ink` lines and a `--wash` fill, `suit('F')` gives a sign), bright flat suit colours behind them, and the four signs: **Food** triangle, orange `#f98f36`. **Thread** wave, pink `#f4799b`. **Code** diamond, violet `#9b90f4`. **Bag** ring, green `#4cbf97`. Shades may be tuned, not swapped. A card with two signs is split on the diagonal.

## The five screens

Every version shows the same facts. **How they are arranged, grouped and drawn is free**, and should follow from the direction. Don't repaint today's screen. Cut words wherever a picture or a number in the right place says it.

**`#table`: a turn in the cell, with a card chosen**
- Turn 14, age 3 (2 turns left of it). Energy **126**, +68 a turn. 41 genes, which you keep.
- **Encounters** come to you, from out there, and ask for a number: Something hungry **12** (`hungry`), Bag helps, eats 10% of your energy each turn. A lost stranger **8** (`stranger`), Thread helps, has a gift. Cold **10** (`cold`), Food helps, weather: Food earns half.
- **The cell:** "Crowded cell", 292 of 500, next: a gift and a new action. Six parts and one empty place, in a ring. Each has a number, its signs, turns settled (0 to 5 dots) and what it earns: False foot **7** Thread+Bag, 3 dots, +13 (`foot`). Skeleton **9** Thread, 3 dots, +15 (`skeleton`). Spindle **4** Code+Thread, 5 dots, +8 (`spindle`). Skeleton **9** Thread, 5 dots, +15. *An empty place.* Nucleus **7** Code, 5 dots, +7. Nucleus **11** Code, 5 dots, +10.
- The four Thread parts are one chain, +6 each. The two Nuclei are another, +2 each. The links must be seen.
- **Actions** are yours and ask for a sign: Eat (Food), Store (Bag), Drift (Thread; a Fibre 5 is at work in it, 4 turns left), and a fourth you don't have yet. Encounters and actions must never be mistaken for each other.
- **Your hand:** **Enzyme 6** Food (`enzyme`), chosen, "Cuts food into smaller food." **Bubble 4** Bag (`bubble`), "An inside and an outside. A good start." **Ribosome 5** Code (`ribosome`), "Reads genes aloud, in protein."
- What the Enzyme could do is shown in place: the empty place (+6), Eat (+18 energy now, 3 turns), Cold (6 + 4 for its sign = 10, a close win), Something hungry (6 short), and the Spindle (three ways, see below; a pair never tried, `?`).
- The deck: 5 of 14 left, the next draw costs 8. End turn, +68.

**`#part`: the Enzyme over the Spindle. Three ways, one is confirmed**

| | Now | For good | Comes back to your hand |
|---|---|---|---|
| **Swap, and send it up** | income 68 → 52, since the chain of 4 breaks into 2 and 1 | growth 292 → 311, and a Spindle's grown-up form joins the creature deck | Snippet 2 (Code) |
| **Swap, and copy** | income 68 → 52 | a copy of Skeleton 9 joins your deck | Spindle 4 |
| **Combine** | income 68 → 69, the chain holds | `?` never tried. At worst the Spindle grows by 1 | Enzyme 3 |

**`#meet`: the Enzyme against Something hungry**
- 6 against 12. Bag would help by 4, this card has no Bag. "A bigger cell. It has seen you too."
- **Wear it down:** it shrinks 12 → 6 and stays. The Enzyme comes back as 5.
- **Feed it:** it grows 12 → 18 and eats on. Beat it later for a card, more energy, and +4 on the winner. The Enzyme comes back as 3.
- It eats 7 energy at the end of this turn, and grows when the age ends in 2 turns.

**`#run`: a look at this run.** The question it answers: is it worth going on?
- "Crowded cell", turn 14, age 3, in the Crowded pond ("Everybody is somebody's lunch": the world draws two cards at a time).
- Start over now and keep **41 genes**: 33 from growth, 8 from goals. Genes by turn so far: 0 0 1 2 4 6 9 12 16 21 27 33 38 41. The gain per turn is falling. Your best run kept 118.
- Within reach: at 500 growth (9 turns at this pace) a gift and a fourth action. A creature is more than one life away.
- Found this run: 4 new pairs. Your deck: 14 cards, 6 in the body, 1 at work.
- Start over, Your decks, How it works, back to the table. The game's other places are Trees, Goals and Shelf.

**`#end`: a life ends.** An idea for a rule, not an agreed one. The big moment: can the direction carry a mood?
- "The Great Dying" (the Permian extinction, 252 million years ago). It asked for **60**. You had 41.
- "Nine in ten species did not make it. You were in good company."
- What is left of you: a fossil of the cell, or what this direction makes of one.
- You keep **112 genes** and three new pairs for the book. One button: "Begin again".

## Demands

- One file per version, `<version>/index.html`, showing a screen by hash (`#table` is the default, listen for `hashchange`), with what it needs beside it in the same folder or in `shared/`. No libraries. Google Fonts are fine, with a fallback.
- Fits 360 x 640, 390 x 844 and 430 x 932 without scrolling. On wide screens, a centred phone-sized frame.
- Text at least 13 px, contrast at least 4.5:1, touch targets at least 44 px. State never by colour alone.
- It is a picture of a direction: tapping the Spindle, Something hungry, the genes and so on may open the matching screen, and nothing else needs to work. A little motion is welcome if it says something. Respect reduced motion.
- `<version>/NOTES.md`, half a page: what was taken from which project, who is talking, how each panel gets its information across faster than today, palette and fonts, and what you doubt.
