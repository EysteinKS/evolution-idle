# Sunlit water

**The idea.** Sunlight is the thing being passed around. It comes in at the top of every body, gathers in a bright edge at the bottom, and leaves in that body's colour: violet below the nucleus, green below the chloroplast. In the cell, a drop of light is caught by the chloroplast and handed on as sugar, sparks (ATP, with its three phosphates), a note (RNA) and beads (protein); each part wakes when it arrives, and the nucleus watches. The creature has swallowed some sunlight and keeps it in its jaw. Ideas are drawn in the sand of the sea floor, like the nests some pufferfish build. Light runs along the furrows and pools in what you know. If you choose Stories, the tide washes Counting out. Buttons are sea glass, and a price you can't pay yet is a piece of glass filling up.

**Palette.** Glare `#fff5c7`, spring green `#cce8ad`, turquoise `#2ba896`, deep `#04252b`; sand `#f5d19a`; amber, plum, coral and leaf green for the bodies; gold `#ffd35c` only for "you can act here". Dark ink `#04302f` on the light at the top, foam `#fff8dc` on the glass below.

**Type.** Averia Serif Libre for names and numbers, Averia Sans Libre for text. The letters look worn smooth by water. The figures are not quite tabular, so fast counters would need fixed boxes.

**How it was drawn.** WebGL 2, no libraries. Every part is a flat canvas drawing plus a baked relief (how thick, how round, what lights up). One shader then gives all of them the same sun, bending, rim and moving light. The net of light is computed from a waving surface, not painted. Parts are bent on small meshes, and the creature's trunk follows a spine. Words are ordinary HTML on top.

**Measured.** Script per frame, median: cell 0.6 ms, creature 0.3 ms, tree under 0.1 ms without the graphics driver; 0.4 to 2 ms with it, with one frame in twenty up to 4 ms. Preparing a screen took 0.2 to 0.6 s once, on a busy test machine with software rendering. **Not measured on a real phone.** The page lowers its resolution if frames get slow.

**What was hard.** Keeping the cell from looking like a dish (a thick double rim did that at once). Keeping text readable on moving light. Travelling light that shows up on an already bright body: it needed dark outlines.

**A hundred parts.** Good. A part is 5 to 15 lines of drawing, and light, movement and "I just fired" come for free. The limits are picture memory (by calculation about 28 MB for the cell's sheet, the same for the creature's) and small sizes: below 40 px the parts turn into sweets.

**Creatures from many combinations.** Good in principle. Head, jaw, eyes, gills, fins, tail and lure are already separate pieces on fixed points, and the three mutations are added live. The joins are the risk: skin colours must match where pieces overlap, so skins would have to be painted per creature from a shared recipe. A very different body (rooted, swarm) needs its own skeleton.

**For the real game.** This means a small renderer of our own, WebGL 2 as a requirement (without it this page shows only words and a note), and art made by drawing code. Pictures by an illustrator would work too, if each comes with a relief.

**What I doubt.**

- It is bright and rich. After months, the cell screen may want a calmer setting.
- Coloured glass for each category is pretty, but a list of thirty rows would be loud.
- The sand suits about 14 ideas. A hundred need panning, and each purchase redraws the sand (about 0.3 s here); that should be done per region.
- The selected part has a pale outline that is easy to miss on the jaw.
