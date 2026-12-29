# E14: three layers, three endings

**Questions:** what ends a cell, a creature and a society, and how do they make each other harder and easier? ([R13](../../docs/GDD/questions.md#r13), [R14](../../docs/GDD/questions.md#r14), [C9](../../docs/GDD/questions.md#c9), [S6](../../docs/GDD/questions.md#s6), [L8](../../docs/GDD/questions.md#l8), [L9](../../docs/GDD/questions.md#l9))

The owner, 2026-12-29: "The three in one sounds good for the cell stage. Maybe with the parts as health, leftover damage moving to the next part? I would also like for the two other stages to act differently in terms of losing conditions."

Four small games of ten to twelve turns. **The cell's rule is the owner's. The other endings, the links and all numbers are proposals.** `?game=cell|body|town|all&seed=n` opens a fixed game.

| Game | What ends it | What you weigh |
|---|---|---|
| **Cell:** something gets it | Every visitor has a number, a timer and a part it aims at. At zero it hits for what is left of its number, and the rest goes to the next part. No parts, or fewer than three cards, is the end. The ice is a very large visitor on turn 10 | Fight, mend, or let it hit |
| **Creature:** it runs short | Every part eats its number each turn, and pays that many instincts. Three hungry turns in a row is the end. A lean season comes, and you see three turns ahead | How large you dare to be. Parts can be eaten again |
| **Society:** it does it to itself | Every works is off, easy or hard. Hard gives twice the ideas and three times the smoke. Over the line is the end, and from halfway the trees clean half as much | How fast you dare to go |
| **All three** | A hit takes the part it aims at, then the next one, then goes up a layer. An empty cell is not the end once there is a body. Starving, smoke, or running out of cards is | Which layer pays |

**Links, one good and one bad each way.** Up: food from the cell and ideas from the body, but also what is left of a hit. Down: skin takes one off every hit for each part of the body, and medicine mends 2, but the body eats first, and smoke makes visitors larger.

## What the simulated player found

How often each way of playing gets through, 50 to 100 lives each:

| | Careful | At random | By one fixed habit |
|---|---|---|---|
| Cell | 84% | 1% | only fighting 53%, best card always out 23%, only mending 0% |
| Creature | 100% | 4% | eating itself when hungry 38%, always growing 0%, never growing 0% |
| Society | 100% | 0% | all easy, all hard and always trees 0% |
| All three | 74% | 0% | every habit 0% |

So thinking pays in all four, and no single habit carries any of them except fighting in the cell. Only a person can say whether they are fun.

## Not solved

- "Next part, then up" means that a huge hit never empties a whole cell once there is a body. Going all the way round first is harsher, but would seldom reach the body.
- Running out of cards happens mostly to players who only mend. Careful players never see it.
- In all three together the smoke hardly matters, since easy work is nearly always enough.
- The body and the society wake on a set turn here, not by anything you do.
- All three at once is crowded at 360 x 640.
