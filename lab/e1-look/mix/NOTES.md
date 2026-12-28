# Alive and drawn

**Idea.** Life is in the water, knowledge is on paper, and one hand painted both. Every piece is painted once, in watercolour and ink. Above the waterline it is a living body: lit from above near the surface, lighting itself and its neighbours in the deep. Below the line it is a picture in a naturalist's book. Opening Science raises the page through the water, and whatever it passes is drawn. Going back lets the water in again.

**Palette and fonts.** Water: `#c6f5c0` to `#0f6f78` to `#05070f`. Paper `#efe6d0`, ink `#2a1a10`. Bodies: plum, orchil, ochre, amber, copper green. Lights: amber, sea-milk, rose. Vermilion `#c43d25` means "you can do this now" and nothing else. Grenze 600 for names and numbers, Alegreya Sans for sentences.

**What was hard.** Controls that feel right on bright water, dark water and paper. The answer was not to put them on water: they are always ink on the page, and only the header and the depth line float. Next hardest was a page in the dark. It is lit by the animal above it, like a book by a candle.

**The rules that keep the two worlds together.**
1. Paint a thing once. Water and paper may change its light, never its shape, its lines or its place on the screen.
2. The line round a body is ink by day and light by night. It is always there.
3. The waterline decides, point by point. Never fade between two versions of a picture.
4. Everything you press or read as a sentence is on paper, in the same place, in the same two typefaces.
5. Pencil means not yours. Pencil with a thin wash means you could have it. Full paint means yours.
6. Vermilion is only for "now". If a picture needs red, use orchil, plum or amber.
7. What is chosen is circled by hand.
8. Alive things move, drawn things hold still. When something happens, light runs through the living one and wet paint through the drawn one.
9. In the dark, light has an owner: a lamp, a jaw, a spot. No glow without a body that makes it.

**A hundred parts, creatures of many combinations.** A part is one short function: outline, washes, strokes, line, and which spots shine. Water, night, pencil and page come free. A creature is a bent spine with parts hung on it, and the three mutations show that parts can be added afterwards. What does not come free is character. Eyes, jaws and posture need an artist for each family of body, and joints need rules (what covers what at the neck).

**How it is drawn, and what that means for the game.** A worker paints each piece in code into two textures: paint, and form (relief, line, glow). WebGL 2 lights and bends them. Script time here is 0.4 to 0.6 ms a frame (1.6 to 2.8 ms with the processor slowed four times). First paintings are ready in 1.3 to 2.4 s; pencil shows sooner. The game could keep this, or an artist could paint the pieces by hand and export the same two textures. Graphics time on a real phone is not measured, as this machine has no graphics chip.

**What I doubt.**
- The cell in the deep is beautiful but its flesh nearly disappears; I would not make that its home.
- Half the screen is always paper. It is calm, but the water gets less room than in a pure underwater look.
- The rise is under a second, yet people switch tabs often. A tap skips it. It may need to be shorter after the first few times.
- "See its page" adds little until the book holds something the living screen does not.
- Upgrades and Goals are tabs only, so the claim that they fit on the same pages is untested.
