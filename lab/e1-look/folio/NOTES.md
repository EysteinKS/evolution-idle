# Old plate

**The idea.** A naturalist's sheet from around 1600, painted from life, and the paint is still wet. *What lives is painted; what you don't have yet is only pencil.* When a part is set off, a brushstroke of colour runs to the next one, whose paint gets wet, blooms and dries again. Buying something makes colour run into its pencil drawing.

**Palette.** Paper `#f1ebdc`, brown ink `#5b381c`, blue-black rules `#2c3344`. Pigments named after real ones: ochre, lead-tin yellow, sap and copper green, umber, azurite, madder. A madder-red dab always means "you can do this now", and nothing else in the interface uses it. The paint does: gills, nucleolus and lips are red too.
**Fonts.** Fondamento for names and numbers, IM Fell English for descriptions. Smallest text 13 px. Fondamento has no tabular figures, so each digit sits in a box of fixed width.

**How it is drawn.** No image files. Each piece is painted once at load by a small watercolour model: layers of pigment that darken each other, grain, dark drying edges, blooms, strokes that follow the form, and a quill line slightly out of register. Two or three background workers do this. WebGL 2 then bends the finished pieces and does the wetting and the washes.

**For the real game** this means a painter at load time plus a small WebGL layer, with ordinary HTML text and buttons on top. The same animation code would also take paintings made by a human artist. Without WebGL 2 there is only a message, no fallback.

**Measured** in headless Chromium on a shared 4-core machine that draws WebGL in software: everything painted after 1.4–2.4 s, pencil drawings earlier. Script per frame 0.6–1.0 ms on average, worst about 5 ms. With the main thread slowed four times: 2.5–3.8 s, 2–3.5 ms on average, worst 11 ms. That slowdown does not reach the workers or the graphics. **Not tried on a real phone**, so load time, smoothness and battery there are unknown.

**What was hard.** Keeping patches from looking pasted on; labels on top of moving paint; clear colours that are not shrill; loading fast enough.

**A hundred parts.** Technically fine: a small part takes 5–20 ms to paint, and its pencil version comes from the same code. The work is in the drawing. Each part is 10–30 lines that need several rounds of looking. The cell itself is nearly full with eight labelled parts on a small phone; more would need numbers only, or zooming.

**Creatures of many combinations.** Promising, only partly shown. Body, jaw, fins, tail, gills, eyes and lantern are separate pieces, and scales, rings and a second row of teeth lie over the body. But they are drawn to fit *this* body. Other body shapes need agreed joints, and the seams (gill to neck, tail to trunk) need paint that covers them.

**Doubts.**
- It is quiet. Beside a brighter style it may look less like a game at first glance.
- Painted against pencil is clear in the shop, less so in the tree, where things you can't afford yet have a faint tint.
- The old faces have character but read more slowly than a modern one, above all in long texts.
- On tall phones there is empty paper around the creature and above the shop.
- Late stages (science, machines) in this hand are untested beyond the small tree objects.
