# Deep sea

**The idea.** The dark is not empty, it is asleep. Nothing in this world has a lamp above it: every light belongs to something alive, and light is the only information. Lit means working, a flash means it was just set off, a hollow ring means it is waiting. Water full of sleeping plankton lights up wherever something moves, also under your finger. This happens on real warm shores at night, which is how "Warm shallows" fits.

**One language for everything.** Three kinds of matter: flesh, threads and beads. A cell part, a tooth, a coral and a button are all made of them. The growth bar is the comb row of a comb jelly. The ring of lamps round a part for sale shows how much of its price you have. The creature's eye is built like the cell's nucleus. Science is a coral: a discovery is a polyp that opens when known, reaches out when affordable, and is a bud when not. Sugar travels as a ring of six, ATP as a head with three beads, a note as a wavy strip.

**Palette.** Water `#070607`. Flesh is oxblood, the colour deep-sea animals wear to be invisible. Living light is sea-milk `#80EDBD` and bone `#F6EEDB`. Ember `#FFAB4A` means energy and "you can act here". Leaf green belongs to the chloroplast and sea grass only. The spectrum appears only in comb rows, as one narrow running band.

**Type.** Grenze for names, numbers and tabs: narrow, a little toothy, tabular figures. Alegreya Sans for sentences.

**How it is drawn.** WebGL2, no libraries, one canvas under ordinary HTML text and buttons. Every bead also shines into a small light map (a quarter of the screen's size), and flesh is lit only by that map, so a flash in one part really lights its neighbours. Geometry is built once per screen. Each frame, JavaScript writes 16 numbers per part and the graphics chip does the rest: about 0.5 ms of script per frame on a slow, shared test machine. It has not been measured on a real phone.

**A hundred parts.** Good. A part is 5 to 20 lines of shapes with an order for the light to run through, and gets lighting, flashing, wobble and small icons for free. A lit and an unlit state never need two drawings.

**Creatures from combinations.** Good for bodies along a spine: fins, combs, lamps, gills and tails attach at a position and bend with the body. Heads are harder. This head was fitted by hand, and jaws, eyes and lids would need agreed joints before they can be mixed freely.

**What was hard.** Keeping it from looking like outer space or a neon dashboard; keeping the blacks black; and keeping names readable when a wave of light passes behind them, which is why tree labels lie on dark scales.

**Doubts**
- It is one mood. Half a year of dark red may feel heavy, and farming or writing look a little odd at the bottom of the sea. Each layer may need its own water.
- Bright sun on a phone eats the faintest details. Text and buttons hold (at least 4.5:1), sleeping buds and unlit plates may not.
- Everything glows, so "important" needs discipline: ember only for actions, the spectrum only for progress.
- The battery cost of a full-screen canvas needs a test on a real phone.
- Without WebGL2 only the words and buttons remain.
