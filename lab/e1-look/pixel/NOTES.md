# Pixel art

**The idea.** The whole phone is one upright picture: light at the top, life in the middle, old ground at the bottom. The sea is the colour of a sunset, not blue and not black. Everything you can press lies in the ground: parts sit in hollows, the "do it" button is a gold stone, the tabs are five stones that lock into each other. The same tired eye looks at you from all three scales: the nucleus is an eye that follows its own engine, the drifter has it, and so do the small people on the science stacks. The tree is three sea stacks at dusk, with a place for each discovery. What you know is lit and lived in, the rest is a silhouette.

**Palette and type.** 36 fixed colours in seven ramps and a white that lean yellow in light and violet in shadow (`palette.js`). Light, dusk and shade are steps along a ramp, never a blend, so nothing leaves the palette. Dither uses only three patterns. Three typefaces are drawn for this grid (`font.js`): one for reading (capitals 21 px high), one for labels (15 px), one for big numbers. No web fonts.

**How it is drawn.** One art pixel is 3 CSS pixels, rounded to whole device pixels: even at 2x, 2.625x, 2.75x and 3x. A small software renderer holds one byte per art pixel and copies the result to one canvas, 30 times a second; water and sky are repainted less often. Small things are grids of letters (`organs.js`, `places.js`). Squash and stretch leaves out or doubles whole rows at chosen seams. Large bodies are outlines through hand-placed points, filled again for every pose, so nothing is rotated or scaled. Real, invisible buttons lie on top for touch, keyboard and screen readers.

**Cost.** Median script time per picture on the busy build machine: cell 1.6 ms, creature 1.4 ms, tree 1.0 ms. With the processor slowed four times, as a stand-in for a weak phone: 8 to 11 ms, above the 4 ms goal. It has not been tried on a real phone. Moving the drawing to WebGL or a worker is the way out if it is needed.

**For the real game.** No engine or library is needed, and the drawing code also runs without a browser, which makes checking pictures quick. The whole look is under 100 kB of source.

**A hundred parts, many creatures.**
- Parts: well. One grid of about 26 x 15 letters each, perhaps an hour of drawing with corrections, and the game adds light, shade, "too expensive" and springiness by itself. With more than ten or so parts in a cell on a small phone they would have to shrink or group.
- Creatures: well for one family. Bodies, fins, jaws and skins are separate shapes with their own points, and the three mutations already change the animal live. Very different body plans (herd, swarm, rooted) each need a new skeleton of points and an artist's eye. Free combinations will sometimes look clumsy.
- A tree of 100 places: only by panning over a longer coast. This piece is full at 14.

**What was hard.** Text. On a coarse grid 360 px is only 120 dots wide, so two lines of description are the limit and long names nearly fill their stone.

**Doubts.**
- Sentences must stay short for the life of the game. Translation would be painful.
- Text is part of the picture, so it ignores the phone's own text size.
- Dither shimmers a little when the water moves. Lovely to some, restless to others.
- The warm palette is strong. After months it may want other seas and hours of the day; swapping ramps makes that cheap, but it is not tried here.
- Lines for the parts and discoveries that the brief gave no text for are placeholders.
