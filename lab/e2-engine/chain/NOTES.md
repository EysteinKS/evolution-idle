# Set off: notes

**The rule.** A pulse runs round the cell and every part works exactly once a round. A part that is set off works one step harder than the one before it: ×1, ×2, ×3. If nothing is left to set off, the chain ends, and the pulse starts a new one at ×1 with the next part that hasn't worked.

Why it became this:

- "Once a round" alone would make order pointless, since everything works anyway. The rising step gives it a point: **what comes last matters most**, so the same parts make an energy cell or a growth cell.
- The limit is the badge on each part. Nothing can loop, and nothing is left out.
- Only two parts simply pass the pulse on (mitochondrion, lysosome). In a trial where the vacuole did so too, a row of vacuoles beat everything.
- Levels belong to the kind, so moving or removing a part loses nothing. Moving is free. One part per stage can be turned into another kind, which stops the cell from being rebuilt all the time.

**Builds that work**, six parts, first run, played by a planner of mine that arranges well (36 to 45 minutes to stage 5; it is not in the repository):

| Order | Good at |
|---|---|
| M M C L R C, "pond scum" | Much energy. The lysosome joins the light side to the growth side |
| M C L N R R, "protein works" | Growth. One nucleus sets off all ribosomes at the end |
| M M M F V G | Both at once. The flagellum jumps the vacuole, the golgi body copies it and sends the pulse back |
| T M R C C C | No connector needed: the centriole starts in both directions. Hard to find, two of 120 orders make one chain |

(C chloroplast, M mitochondrion, R ribosome, F flagellum, L lysosome, N nucleus, T centriole, G golgi body, V vacuole.) With the same parts and levels, the best order makes two to seven times as much as the middle one. M C L N R R can make 160 growth and 36 energy, or 111 and 61 as M N L C R R.

**Numbers.** A level adds 50% (golgi body: copies ten points more) and costs 2.25 times the last one. A place costs 3.5 times the last one. All targets of the simulated player are met. Banning any one kind costs the planner at most about 12%, so no part is a must.

**For the simulated player.** `choices()` offers swaps only once after each purchase. A player may move as often as they like. Without this the simulated player flips between energy and growth for ever, because it counts both directions as a gain.

**Doubts**

- The move screen shows the result of every swap. That is fair, but it may turn the puzzle into picking the best number. Two-step ideas are not shown.
- Nearly every fast cell has a mitochondrion early in its chain. It comes closest to a habit.
- Swapping between an energy order and a growth order could feel like a chore. I have not measured how often it pays.
- *Second wind* makes a run about three times as fast. A joy once, but too strong for a real game.
- Nine rules are a lot. They arrive over four stages, but *Whole toolbox* hands over all of them at once.
- Late levels of weak parts add under 1%. Harmless, but dull buttons.

**Next I would try** a chain goal per run ("a chain of nine without mitochondria"), and a saved second order you can switch to with one tap.
