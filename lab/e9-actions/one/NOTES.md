# One thing: notes

**The steering.** You don't pick "Eat", you pick *whom*. Each action shows up to three things in sight: visitors in this water, parts about to be miscopied, other waters and the obstacle, the bag. Every card says what it could do to this cell and how long it takes. Tapping an action only looks; tapping a card goes. Progress stays on the card, so switching costs nothing, except when you turn round halfway to another water.

**Leaving it alone.** When the cell can't go on, it falls back on what it did before. So you choose the filler first and the good part last. That replaced a separate night plan. The screen shows what comes "after that". With three results waiting it stops copying; if eating is all that is left, it digests catches by itself, at half their worth.

**Why it stays a choice**
- Visitors differ in kind, size and time, and a water gets eaten out. Somebody new turns up every 14 minutes, also where you are not.
- A catch is a part, a lot of energy ("Burn it") or a lot of growth ("Build with it"). Which is best changes with free places and with what you are saving for.
- The same copy is worth something else in another water or another cell.

**Plans that work** (best first reset out of 60 random tastes, first puddle)

| Cell | Does mostly | Best |
|---|---|---|
| Hunter | eats, copies between meals | 48 min |
| Library | eats and copies | 50 min |
| Mail room | stores, travels | 51 min |
| Larder | stores, pushes | 51 min |
| Light cell | copies, basks | 64 min, but 46 in the sunny ditch |

Over six seeds one rule of thumb needs 66 minutes on average (53 to 92). Only copying takes 78, only moving 81, only eating 97, only storing 157.

**Inside a body** the same cards hold swallowed swimmers and tissues. It was at its best when the cell did not fit: my light cell had no Food in a lean season and coped at 60%. A miscopy offered Food: keep it (growth +71%, energy −40%, now a mail room) or lend it (copes 79%). Later seasons were easy.

**What the numbers rest on.** `bot.mjs`, my own searches, and three runs by real taps: a hunter, a mail room (reset at 66 min) and, with genes in the restless inlet, a light cell (62 min). Storing runs at 0.55 effort, because at full effort it beat everything. The light cell's bonus is therefore 22%, not 40%.

**Outside the targets**
- One action against the best: 1.60 (target 1.4). Storing alone is weak on purpose: it is what you leave running.
- Always there against five visits: 4.2 (target 1.5 to 3). Three waiting results fill up fast. My own check gives 3.6 for five visits and 1.5 for eight.
- In the bot's own single run, eating alone (77 min) ties with all four (79 min). Over six seeds it does not.

**Doubts**
- Late in a run the best and the worst card are often only minutes apart.
- Luck is large: the same player needs 53 or 92 minutes.
- The light cell in the sunny ditch nearly plays itself.
- At 10x a card lasts 10 to 60 seconds. That may feel like babysitting; at real speed it should not.

**Dropped:** a bonus for staying at one thing (it punished looking around), combos between actions (a rotation to memorise), a repeating list (that is Split).

**Next.** Let a bigger bag of results come with a stage or a gene, for people with few visits. Make rare visitors worth crossing the water for. The targets already look like a hand of cards, so this is a cheap place to try that idea.
