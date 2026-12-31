# E19: icons

**Question:** how should the icons on the cards and the visitors look, if they are to be less cute and still belong to this game?

The owner, 2026-12-30: "I would want something slightly less cutesy. See if we can find something close to our current look, and maybe some options for new direction, playing both with the UI or with the cutout design."

**Answered 2026-12-30:** sharp pen for the cards, faces for nobody, colour beside the line, line as drawn. For the visitors first old print, then a switch in the game between rock carving and half seen, and in the end both: half seen for visitors, rock drawings for what the world asks and for treasures. Recorded in [U8](../../docs/GDD/questions.md#u8).

## The page

`index.html`. One real situation at the top: visitors, a picture with slips, and a hand of cards. Below it one question at a time, and only that thing changes. "All icons" shows all 22 at two sizes, and "Together" shows the three layers with everything chosen. Any card direction goes with any direction for visitors. Where a choice changes nothing, the page says so.

15 cards, five for each layer, and seven visitors: hungry, quick, enormous, numbing, lodger, thief, virus.

## The questions

Answers are stored under these ids, in the collection `answers`. `choice` holds the option's name. Every question also has "None of these".

| Id | Options | My pick |
|---|---|---|
| `ICON-CARDS` | Today, Same pen, Sharp pen, Two inks, Signs, Engraved, Woodcut, Old print | **Sharp pen** |
| `ICON-VISITORS` | As the cards, Today, Rock carving, Half seen, Woodcut, Old print | **Rock carving** |
| `ICON-FACES` | Everybody, Only visitors, Only eyes, Nobody | **Only visitors** |
| `ICON-COLOUR` | Beside the line, In the line, White paper, Only black, On black | **Beside the line** |
| `ICON-LINE` | Fine, As drawn, Heavy | **As drawn** |
| `ICON-NOTE` | A free note | |

- **Close to today:** Same pen is the smallest step, with today's line but the real thing drawn: a skull, a helix, an ammonite. Sharp pen is one step further, with a pointed nib and black shade.
- **From the UI:** Two inks, Signs.
- **From the cutouts:** Engraved, Woodcut, Old print. For visitors also Rock carving and Half seen.

**Why these picks.** The cute part is mostly the smiles and the round shapes, not the line or the colours. So Sharp pen keeps what the owner said they like and changes what is drawn. Rock carving makes a visitor look like something from elsewhere, also without the blue. Signs is the runner-up, and the best of all at 24 px.

My picks overlap in one place: rock carvings have no faces, so "Only visitors" then means that nobody has a face.

## What I had in mind

I looked at the old books in [SOURCES.md](SOURCES.md) while I drew. **The rest is from memory.** I checked the facts in text afterwards, but I didn't have pictures of them beside me. No icon is copied from a game or an icon set.

- **Signs:** [Isotype](https://plato.stanford.edu/entries/neurath/visual-education.html), the picture charts by Otto Neurath and Gerd Arntz from the 1920s and 1930s.
- **Two inks:** Charley Harper's pictures in [The Giant Golden Book of Biology](https://charleyharperprints.com/articles/golden-book-of-biology/), 1961.
- **Woodcut:** Thomas Bewick's [white lines cut out of a black block](https://emuseum.toledomuseum.org/objects/43169/a-general-history-of-quadrupeds), 1790, and older books of beasts.
- **Rock carving:** the pecked figures at [Tanum](https://smarthistory.org/rock-carvings-tanum) in Sweden, and rock paintings of running people and animals from Africa.
- **Engraved:** small stock pictures on seed packets and in printers' catalogues.
- **The things themselves:** textbook drawings of an enzyme with its pieces and of a virus that lands on bacteria, and the round mouth of a lamprey for Hungry.

## What is weak

- **Old print at 24 px.** Sails, stories, snippet and steam are hard to tell apart. Five of them are stand-ins, the virus most of all.
- **Engraved** turns grey on the slips.
- **Two inks** loses its pale parts on the slips, most of all long legs and cilia.
- **Woodcut** leaves only a frame of the suit's colour, so the suits are weaker in a hand.
- **Half seen:** Enormous is one big eye, and could be taken for the Eyes card.
- **Rock carving:** Hungry could be any beast with a big mouth, and the lodger (an animal inside an animal) has to be learnt.
- **Sharp pen:** the shade under the bird looks a little like ribs.
- **Some choices do nothing together.** Rock carving and Half seen have no faces. Two inks, Old print and Rock carving have no line to make thicker. A woodcut has no second colour.

## The rest of the icons, for the three games

Added after the answers, for [E18](../e18-three/README.md): 27 cards with the sharp pen, and eight more from outside, each both as a rock carving and half seen. The workshop page doesn't show them. `sheet.html?game` does, by layer and suit. The 22 drawings the owner chose from are unchanged.

- **Cell:** starch, chloroplast, flagellum, fibre, receptor, nucleus, membrane, spore
- **Creature:** gut, teeth, fins, claws, brain, song, fur, skin
- **Society:** farming, fire, wheel, roads, telescope, printing, granary, walls
- **Without a suit of their own:** medicine, swarm, smoke
- **From outside:** many, cold, rays, and what the world asks: rival, night, winter, river, lean

`icon('sharp', 'spore', { face: 'none', small: 1 })` returns the drawing for a slip. For visitors it is `'rock'` or `'dark'`. A direction without a drawing for a key returns `''`. Two inks, Signs, Today and Old print don't have the new ones.

Things in them that are real: starch grows in rings that are not in the middle, many spores of early land plants carry a mark with three arms, and a rock carving in the north of Norway shows somebody on skis, with long ears. That one, the figures with a sun for a head, and the Bronze Age disc with the moon and stars gave me the manner for winter, rays and night. I had no pictures of them beside me, so this is from memory too.

**Weak:**

- **Smoke** can be read as a tree in a pot when it is small.
- **Fur** is a shaggy animal, and at 24 px mostly a hairy heap.
- **Fibre** is a frayed rope. It says thread, but not muscle.
- **Roads** is a black field at 24 px, and the milestone looks like a gravestone.
- **Rays** as a rock carving is a sun with a small body. At 24 px it could be a germ. The first try had a ring for a head and looked like the virus, so the sun is solid now.
- **River**, half seen, is a crocodile's back above the water. At 24 px it is only waves.
- **Many** is small in both. You see that there are many, not what they are.

## The last icons, for the whole game

Added for [the playable version](../../docs/GDD/features/playable.md), after the owner chose rock carving for what the world asks and half seen for visitors. The drawings that were there are unchanged.

- **Sharp pen, ideas:** geneedit, computer, laws, coins, star (the singularity)
- **Sharp pen, actions, goals and the rest:** eat, drift, copy, guard, bones, eggs, place (an empty place in the ring), life (a whole cell from outside)
- **Rock carving and half seen:** air (the second great extinction), comet (the third)
- **Only rock carving, what the world offers:** pool, iron, clay, salt, light, reef, amber

The star is a black hole with a bright ring, wider than its own frame. Air is a volcano, because eruptions are the usual suspect for the largest extinction there was. Bones lie in a slab with the neck bent back, as fossils often do. The cell in the actions has a bean for a kernel: with dots beside it, it became a face, and then a skull. All of this is from memory too.

**Weak:**

- **Salt** is square crystals with steps in them, as salt grows. At 24 px it is a pattern of squares, or a maze.
- **Drift** is a cell between lines of current. At 24 px it could be an eye.
- **Star** is a planet with a ring to anybody who doesn't know pictures of black holes.
- **Guard** is a wall in pieces round a cell, with something sharp bouncing off. The sharp thing is lost at 24 px.
- **Iron** is an axe. It says what iron becomes, not what it is.
- **Air** says volcano, not bad air. The dead animal at its foot, in the rock carving, is only a comb at 24 px.
- **Light** and **rays** are both a sun as rock carvings. One rises over people, the other has a body.
- **Eat**, **copy**, **guard** and **drift** share one cell on purpose, so what happens to it has to tell them apart.

## Checked, and not checked

`check-screen.mjs` is clean at 360×640, 390×844 and 430×932, and `check-shift.mjs` at those and at 360×570: nothing moves on a tap, nothing scrolls, no text is cut. Text is 13 px or more and buttons 44 px or more. Black on each suit's colour is at least 6.6 to 1.

**Not checked:** a real phone, daylight, people who don't see all colours, whether somebody new can tell what the icons are, and storing answers in the real database. That was only tried with a stand-in.

## Tools

- `sheet.html` shows every icon in every direction. `?d=same,sharp&s=84,24&f=all&w=1.3&c=night` picks directions, sizes, faces, line and colour. `?game` shows what the three games need, and `?k=fire.F,cold.W` only those, on that colour.
- `tools/cut-prints.py` cuts the old prints, from books that are not in the repository.
- `tools/bake-scenes.cjs` bakes the pictures behind the slips out of E16.
- `tools/build.mjs <folder>` makes a copy of the page that stands on its own.
