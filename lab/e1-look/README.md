# E1: the look

**Question:** in which world would you like to spend half a year? (U4)

Five styles of the same three screens. No rules, no real numbers. The pictures should move a little and answer a touch, so that they feel like a game and not a poster.

| Version | Direction |
|---|---|
| `water`: "Sunlit water" | See-through life in open water, light from above. No laboratory in sight |
| `plate`: "Natural history" | Fine ink drawings with labels, like old plates or the cards in a good board game |
| `mix`: "Combined" | Life is in the water, knowledge is on paper. One painted world that turns into a page when you open Science. Added after the owner's first reactions |
| `folio`: "Old plate" | A hand-painted sheet from around 1600: watercolour over faint drawing on old paper, numbered specimens, names in brown ink. Added at the owner's request while the others were being drawn |
| `deep`: "Deep sea" | Glowing life in the dark |
| `pixel`: "Pixel art" | Real pixels on a coarse grid, few colours, drawn with care |

## What the game is

An incremental idle game about growing life from cells to creatures to a society that can rewrite its own biology. The player is **life itself**. They should be proudest of the engine they built, and **the body is the engine**: parts sit where they work, and you see them set each other off. Real biology terms with loose rules, dry humour, perhaps a little alien. Personality matters. No petri dish, no microscope, no laboratory.

It has to look good for half a year, be readable at a glance, and work for all three layers. Mostly menus: the look has to carry buttons, prices and tabs, not only pictures.

## The three screens, the same content in every style

One page per version, `<version>/index.html`, which shows a screen by `#cell`, `#creature` or `#tree` (default `#cell`, and it listens for `hashchange`).

**`#cell` The cell at work**
- Top: Energy `12.4k`, `+86/s`. Growth `64%` towards "Ready to divide".
- Middle, the biggest thing on the screen: one cell with seven parts: nucleus, two mitochondria, chloroplast, ribosomes, vacuole, flagellum. One empty place. Something visibly passes from part to part and sets them off.
- Tapping a part selects it and shows its name with one line. Mitochondrion: "Gets more out of every meal. Never lets you forget it."
- Bottom: three parts to add. Lysosome `4.1k`, "Eats the leftovers. Somebody has to." Golgi body `9.8k`, "Packs things. Ships things. Asks for nothing." Centriole `31k`, too expensive, "Pulls the cell apart when it is time. Relax."

**`#creature` The creature**
- Top: "Lantern-jawed drifter", species 14. Way of life: hunter. Population `48.2k`.
- Middle: the creature itself, made of visible parts: jaws, a lure or feeler, large eyes, fins, gills, a strong tail. Invent it, make it slightly alien, give it character. It moves. Tapping a part names it.
- Its habitat, "Warm shallows", with three demands: climate (met), food (met), rivals (not met).
- Bottom: a mutation to choose, one of three. "Second row of teeth: rivals think twice." "Thicker skin: warmth stays in, opinions stay out." "Better night eyes: hunts while others sleep."

**`#tree` A piece of the science tree**
- Top: Insight `37`.
- Fourteen nodes or so with links: Fire, Tools, First word, Stories, Writing, Counting, Farming, Medicine, Herbs, Maps, Glass, Lenses, Breeding, Gene editing. Some are owned, some can be bought, some can be reached, some are locked. Gene editing is the big one at the end.
- One either-or fork: Stories **or** Counting before Writing.
- Tapping a node opens a panel at the bottom with effect, price and a button. First open: Medicine, `12`, "Change one thing about a living creature. Ask first."

**On all three:** a bar at the bottom with the tabs Cells, Creature, Science, Upgrades, Goals.

## Demands

- Fits 360 x 640 up to 430 x 932 without scrolling, with room for a 52 px bar above it that belongs to the lab. On wide screens it is shown in a phone-sized frame, so it never gets wider than 430.
- Text at least 12 px with a contrast of at least 4.5:1, touch targets at least 44 px, tabular figures.
- State is never shown by colour alone. Respect reduced motion.
- Drawn in code: SVG, canvas or WebGL, whatever the style is best in. No image files, no libraries. One or two fonts from Google Fonts are fine, with a fallback.
- Smooth on an ordinary phone: aim for under 4 ms of script per frame, and stop when the page is hidden.
- Everything stays inside the version's folder.

`<version>/NOTES.md`, at most a page: the idea in one paragraph, the palette and fonts, what was hard, how well it would carry a hundred parts and creatures made of many combinations, how it was drawn and what that means for the technique of the real game, and what you doubt.

## Known faults (independent test, 2026-12-28)

- **Large text (130%) at 360 px** overlaps or runs off the screen in Deep sea, Ink plate and Sunlit. Pixel art ignores the phone's text size.
- **Pixel art:** words cross their buttons on some screen densities. `check-screen.mjs` can't see it, because the text is part of the picture.
- **Deep sea:** light still pulses with reduced motion on.
- **Weakest screens:** Body in Deep sea and Ink plate, Tree in Pixel art and Sunlit.
