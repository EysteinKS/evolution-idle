# Uncover: notes

## The rule

- Three rows, each with four small spots, two middle ones and one big one. Every spot holds a waiting part, and every part sits on a bonus you can see from the start.
- Putting a part to work opens its bonus. Two small parts merge into a middle one, two middle ones into a big one. One of the two must come from the same row.
- The two you use go back to their rows and **cover their bonuses again**, last one first. A merge therefore costs two bonuses, gives one, and frees a place.
- With a full cell you can swap a small part for another.

| Problem | Answer |
|---|---|
| "Always the cheapest" | Price depends on size only. All three rows cost the same, so you choose by what lies there |
| One best opening for ever | The first run is laid out by hand. From the second on, the bonuses are dealt anew, all visible. Playing 14 dealt runs with the first run's habits took about 1.35 times as long as adapting (median) |
| Nothing left to do in a full cell | Merging is how you make room. The cell breathes: fill, merge, fill |
| When to stop feeding the engine | Merging energy parts into growth parts late in a run is that decision |

Genes: two for speed (Quick metabolism, Born bigger), four that change play (Digging, Loose start, Omnivore, Gene splicing). Digging is a new thing to spend on, kept out of the first run on purpose.

## Builds that work in the first run

| Build | Parts at the reset | Good at |
|---|---|---|
| Swarm | 3 or 4 ribosomes, nucleus, mitochondrion | The fastest first reset, but it stops buying early and has little energy left for a long run |
| Swimmers | 2 flagella, centriole, mitochondria | Extra place, steady, many merges |
| Sunlight | Chloroplast, 2 mitochondria, a lysosome, golgi | Slow start; energy turns into growth, so it keeps paying in long runs |
| Packers | 2 golgi, ribosomes, a chloroplast or nucleus | Balanced, few dips |

## What the numbers are based on

- The shared simulated player, plus a stronger throwaway one that also swaps and looks for good orders (not in the repository). The stronger one resets the first run after about 50 minutes. Without the chloroplast, the nucleus or the centriole it still needs 47 to 53, so no big part is a must.
- **Purchases until the first reset: 22, target 25.** The simulated player never swaps. The stronger one makes 18 to 27. Places run out before ideas do.
- **Random against best: 1.29, target 1.4.** Any merge is progress, so bad play is slow, not stuck. Against the stronger player it is about 1.5.
- **"Longest wait: 1 min" flatters this version.** Putting a part back is free, so something is always possible. The real gap between two purchases is about 20 minutes for the simulated player (saving for the first big part) and 9 to 13 for the stronger one.

## Doubts

1. The stretch before the first big part, about minute 13 to 33, may drag.
2. Twenty-one bonuses at once is a lot for a first look. Symbols help, but some need a tap to understand.
3. Small parts themselves hardly matter late. You keep them for their bonus.
4. A dealt run can be kinder than another: 35 to 52 minutes for the stronger player.
5. After about 40 purchases everything useful is at work, and only the reset is left.
6. Whether covering a bonus again feels like a clever trade or a loss is for a person to say. No simulation can.

## What I would try next

Digging from the first run, to fill the stretch before the big part. Letting the player choose between two deals before a run. A fourth row that opens later.
