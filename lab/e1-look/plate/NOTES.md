# E1, plate: "Natural history"

**The idea.** Everything is a hand-coloured engraving, and two rules carry it. *Everything alive leaves rings in the ink:* the ground is ruled like the water around an island on an engraved chart, and the rings swell and run outwards when a part is set off. *Colour is life:* a thing you can't have yet is bare ink on white, and the wash floods in when it becomes yours. Each layer has its own ground: white paper with a black cell, a coral wash for the shallows (another habitat would get another wash), black for the sciences. Cards, prices, scale bar and tab bar are printed on the same plate by the same press.

**Palette.** Ink `#12141c`, cool paper `#f1f5f6`, vermilion `#f2452a`, viridian `#0c9c78`, Prussian blue `#1f4fb5`, violet `#7a55c7`, rose `#f58aa6`, ice `#9fdcee`. Yellow `#ffcc0d` means energy or "you can act here". It strays only into small lights, such as the lantern and the lure.
**Font.** Bodoni Moda, with the optical size set by hand so that small text keeps its thin strokes. Falls back to Didot or Times.

**State by shape.** Can afford: solid yellow band. Too dear: hatched band, uncoloured picture. In the tree: coloured flower, white flower with rings, shut bud, dark seed in a dotted ring.

**What was hard.** Lines must stay one width wherever the ground bends, or they turn into zebra stripes. Labels on 360 px. Keeping a tree readable when every node is its own drawing.

**How it is drawn.** WebGL 2 without libraries. Shapes are written as curves; `ink.js` turns them into meshes that carry a hatching direction and a rough surface normal, and the shader cuts the light into lines of varying width, breaks them towards the light and crosses them in the dark. Everything hangs on "bones", so a frame is one buffer of numbers and two draw calls. Text is ordinary HTML on top. Script per frame: median 0.2 ms, 0.2 to 0.7 ms with the processor slowed four times. Single frames went higher (95th percentile up to 3 ms, 7 ms when slowed) on a busy shared machine. Opening a screen took 90 to 210 ms.

**A hundred parts.** Hatching, tint, light, selection and the uncoloured version come free, so a part costs only its curves: 5 to 20 lines of code. A creature is a list of organs and joints, so combinations work technically, but good proportions need rules for size and overlap. The three mutations already change the body. A hundred distinct flowers is the real drawing work; families of petals would help.

**For the real game.** It needs this renderer or one like it, and a small viewer for drawing parts. Without WebGL 2 there is only a message.

**Doubts.**
- Graphics load has not been measured on a real phone. The page lowers its resolution if frames run late.
- It is a loud look. Half a year may call for quieter plates in between.
- Long leader lines get crowded above about eight labels.
- Bodoni is elegant, but not the easiest face at 12 px.
- With reduced motion everything stands still, so the pulse isn't seen travelling.
- The extra dry lines and the prices beyond the brief are placeholders.
