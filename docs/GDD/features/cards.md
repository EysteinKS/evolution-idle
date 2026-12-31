# Cards and decks

**Status:** Idea, being tried · **Updated:** 2026-12-29 · **Example:** [the playable version](playable.md), and [33 example cards](card-examples.md)

The heart of the game, since 2026-12-28. The first section is agreed. After it comes what the prototype had to fill in, which is not agreed.

## Agreed 2026-12-28

**The game is played in turns**

- Nothing happens while it is closed ([I5](../questions.md#i5)). A turn has as many draws as you can pay for ([I6](../questions.md#i6)).
- The first playable version has all three layers, thin ([P3](../questions.md#p3)).

**Decks**

- At least four: cell, creature, science and world. You choose which one to draw from ([D3](../questions.md#d3)).
- Energy pays to draw three cards and play one. The rest are discarded, and an empty deck is shuffled from its discards ([D2](../questions.md#d2)). The deck never plays itself.
- Parts, actions and what the gene shop sold are all cards. The unlock trees stay ([D1](../questions.md#d1)).
- The first deck is built between runs from the kinds of card you have unlocked. Nothing else is carried over: no egg, no pressed run ([D6](../questions.md#d6), [D13](../questions.md#d13)).
- The creature deck builds the creature first, and then helps and commands it. What you built, what you did and the milestones you reached in one layer fill the next layer's deck, also during play.

**A card**

- Has a type, a number, suits, and effects that depend on where it is used.
- Can go on the cell, onto a part to combine, into an action, into an encounter, up to the next deck, or into the world. It can also be given to a rival or held back ([D16](../questions.md#d16)). Places to hold cards are unlocked between runs.
- **Pushes out a part when the cell is full.** You choose which, and it does its deed on the way out ([D12](../questions.md#d12)).
- **Is changed rather than lost, so a deck rarely shrinks.** Playing a card gives one back to your hand, except when it is laid on an empty place or is at work in an action. What a card becomes depends on how it was used ([D14](../questions.md#d14)). Which one comes back is open ([D28](../questions.md#d28)).
- May be bad, but then it has a use ([D7](../questions.md#d7)).

**Combinations**

- What a combination makes is not shown until you have found it. When you pick up a card, every part it can go onto shows a question mark if you never tried that pair, a cross if it made nothing new, and the result if it did. Placing a card previews the effect, and every placement is confirmed ([D4](../questions.md#d4)).

**The world**

- One world deck. Size decides who meets a card, and cards are general enough for every layer: "something hungry", not "wolf" ([D9](../questions.md#d9)).
- You build it, and treasure brings trouble. What you do in a run may add to it ([D10](../questions.md#d10)).
- It is drawn at the start and when you make it draw ([D11](../questions.md#d11)).

**Actions** (agreed 2026-12-29)

- An action is a slot that takes a card, and the card keeps working there until it can give no more. It is kept clearly apart from encounters ([D25](../questions.md#d25)). How a card is used up is open ([D26](../questions.md#d26)).

**Encounters**

- Not full combat, but something that fits more than fighting. The number decides, and the right suit helps ([D15](../questions.md#d15)).
- You can make a rival stronger, as in Munchkin. It counts towards goals, and it is a way to strengthen or change the card that then beats it ([D16](../questions.md#d16)).

**Runs**

- You may end a run whenever you like, and the world gets harder until going on isn't worth it. A life can also be lost, in a different way in each layer ([R13](../questions.md#r13), [C9](../questions.md#c9), [S6](../questions.md#s6), changed 2026-12-30). What you unlock makes you stronger and opens new ways to play. A comet and the like can be challenges ([R10](../questions.md#r10)).
- A goal is a milestone with a condition ([R9](../questions.md#r9)).

## Goal

> Every turn is a few small, real choices: which of these three, and where. Over months you learn what life can be made of. Serves pillars 1 to 3.

## What the first prototype filled in (not agreed)

This is how E10 played. [The playable version](playable.md#filled-in-not-agreed) has changed some of it, most of all what it takes to send a card up.

| Rule | How it is tried |
|---|---|
| **Earning** | A part earns its number, plus 2 for every other part in its suit. Parts on the body and in the society multiply it |
| **The price of a draw** | The first cell draw each turn is free. Then each draw costs 2.6 times the last, and larger decks cost more |
| **Deeds follow the suit** | Food eats (energy now), Thread drifts (the world draws), Code copies, Bag stores (a cheaper draw with one more card). Learned once, true in every layer |
| **Dots** | A part gets one dot for each turn it has sat there, up to five. They make its deed stronger |
| **Up** | Only a part that has lived in the cell can go up. It counts its number and its dots, and a plain card stays behind ([D24](../questions.md#d24)) |
| **Waking the next layer** | Send up 36 to get a creature, 180 for a society, and more for the singularity |
| **Combining** | Every pair does something. Most make the part 1 or 2 bigger and eat the card. 31 special pairs make one of 23 new cards |
| **Which suit helps** | Bag against something hungry, Food against something quick, Thread against something poisonous, Code against something in the way: 4 more |
| **Winning** | By 0 to 2: the card grows by 2. By 5 or more: it gets lazy and loses 1. Too weak: the rival shrinks by your number, and your card loses 1 |
| **Feeding** | The rival grows by your card's number and keeps it. Beat it, and the winner grows by 3 for each card fed, and those come back 4 stronger |
| **Generations** | When the cell deck is shuffled, the world draws |
| **Ages** | Every six turns, everything out there grows and draws cost half as much again |
| **Oxygen** | Joins the cell deck in the second age. Poison, until it meets a mitochondrion |
| **Genes** | Paid for what you sent up, with less for each extra bit |

## What the simulated player found

Numbers from `lab/e10-cards/bot.mjs`. It plays one move ahead, so people may do better or worse.

- **The strongest card isn't always right.** With three cards where one is clearly highest, it was the right one in 62% of draws. It was 96% while cards could go up straight from the hand.
- **Easy wins cost, close wins pay.** That rule, together with suits counting for more, is what brought it down. It keeps the agreed "number, with help from the suit". The circle of suits isn't needed.
- **Every place is used.** Encounters and sending up take a quarter each, the rest is spread out.
- **Other ways of playing do worse:** always the highest card gives 34 genes in a first run against 43, never meeting the world gives 8, and random play 5.
- **All four suits can carry a first run,** Code best and Food weakest.
- **Pace:** a first run is about 28 turns and 75 cards, with a creature around turn 11. A society comes within reach on the second or third run. **This is fast on purpose:** the agreed pace is a first creature after about a week ([M2](../questions.md#m2)).
- **Four things broke on the way** and were fixed: free draws that found more free draws, copies merged back into their original, a deck too small to send anything up, and one suit that beat the others.

## What an independent tester found in E10

An agent that had not built it played a first run to turn 18 and eight turns of a second, partly by hand and partly with a helper script. They would play one more run, because the first upgrades visibly changed things, but doubted a fifth: the small tree would be used up. Best were trying unknown pairs, one part growing over three close wins, and choosing between eating a part now and sending it up. They counted about one real choice a turn. What didn't work, and what [the playable version](playable.md) does about it:

| Found | Now |
|---|---|
| A fast second tap hit the button that had just appeared | Taps are ignored for a third of a second after every move |
| "Deed", "ground", "visitor" and the five dots explain nothing | The screens say what happens instead of naming it, and a page explains the dots |
| Feeding was never worth it, and the simulated player agreed | A fed enemy makes the winner stronger, and three stars make it great |
| Things joined the deck or the world without a word | Every arrival is said out loud |
| The preview was wrong in two cases | Previews now play the move on a copy of the run and show the difference |
| Saving energy in a Granary could grow without end | Interest is at most one turn's income |
| Nothing said what earns genes | "This run" shows it, and so does the preview of sending up |
| In the first four turns you just take the biggest number | Still partly true. Watch this one |
| A pair that makes nothing special vanished without a word | The preview says which card is used up, and by how much the other grows |

## The brainstorm ideas one by one

The owner asked for each idea in the light of the other answers. They are questions of their own, with an example each.

| Idea | What it would add here | Suggested |
|---|---|---|
| **Copies drift** ([D19](../questions.md#d19)) | A copied card changes a little at every shuffle, and some wake up as creature cards | Keep |
| **The bill for what you gave up** ([D20](../questions.md#d20)) | Throw a card away for a lot now, and a trouble only that suit can solve joins the world deck | Keep |
| **Rob the dead** ([D21](../questions.md#d21)) | A rival you have fed drops a small hand, and you keep one card | Only for fed rivals |
| **Fusing** ([D22](../questions.md#d22)) | Join any two cards: one gives what it does on the board, the other its deed | Late, from the tree |
| **Only cells can fight it** ([D23](../questions.md#d23)) | A plague as strong as your society, which only cell cards can reach | Keep |
| **A run becomes a card** | Falls away: the owner didn't want a pressed run ([D13](../questions.md#d13)) | — |

## Cards between layers

| From | To | For example |
|---|---|---|
| Cell | Creature | A flagellum leads to long legs, a quiet virus to a placenta |
| Creature | Science | Skin leads to houses, memory to writing |
| Creature | Cell | A bite sends an infection |
| Science | Creature | Fire shrinks the jaws, a granary brings a cat |
| Science | Cell | Antibiotics clear out every guest, also the ones you liked |

The prototype only has the first two.

## What this replaced

- Full speed while away ([K8](../questions.md#k8)) and an active player being two to three times faster ([K7](../questions.md#k7)): progress is now the turns you play.
- Buying and growing parts, steering actions ([M8](../questions.md#m8), E9), and puddles.
- **Still standing:** half a year or more ([I2](../questions.md#i2)). It must now come from things to discover, not from waiting. Six visits of three minutes a day is about 55 hours in half a year.

## Risks

- **You know your card before reading the hand.** The most important thing to test.
- **Too many places.** Only places that take the card light up, and the first turns have two of them.
- **It stops being an engine.** The owner wants to be proudest of the engine ([V2](../questions.md#v2)), so the cell stays the biggest thing on the screen.
- **Discovery runs out.** 31 special pairs are found in a few evenings. Fusing ([D22](../questions.md#d22)) and many more cards must carry the rest.
- **Many effects to read.** One card has up to five lines. The face shows only suit and number, and a place shows its line when you hold the card over it.

## Where the ideas came from

The owner's outline, a first proposal, and [five theorycrafters](../../research/deckbuilding-ideas.md), one of whom found that the first proposal drained the deck.

## Changelog

| Date | Change |
|---|---|
| 2026-12-28 | The owner's outline, a first proposal, a world deck, and the theorycrafters' findings |
| 2026-12-28 | First points agreed. Rewritten for turns, with a circle of suits, sizes for world cards, and the egg |
| 2026-12-29 | An action is a slot that uses its card up ([D25](../questions.md#d25)) |
| 2026-12-28 | Second round of answers: turns, encounters by number and suit, nothing carried over but what is unlocked. First prototype |
| 2026-12-29 | An independent test of E10, and the playable version that grew out of it |
| 2026-12-29 | Playing a card gives one back, and pairs show whether they are tried |
| 2026-12-30 | A life can be lost. All three decks work the same way ([D31](../questions.md#d31)) |
