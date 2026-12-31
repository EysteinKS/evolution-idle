# E17: trouble that moves in

**Question:** what may something out there do to a cell, besides biting? ([R15](../../docs/GDD/questions.md#r15))

The owner, 2026-12-30: "For cell encounters, maybe not have all of them deal direct damage? Some could maybe apply debuffs, or alter how you can use your deck (like disabling a card for an age)?"

A cell game of twelve turns, three ages of four. The rule the owner liked is the base: parts are the health, what is left of a hit goes to the next part, every visitor has a number and a timer, and the ice comes last. `?game=numb|thief|fog|lodger|virus|rays|mix&seed=n` opens a fixed game. **The owner's idea is that not everything bites. All the rest is a proposal.**

**The one new rule.** Biters count down, hit and leave. Troubles count down, **move in, and stay**. What they do lasts until you beat them, or the age ends. They always show beforehand what they will do, and to what. A thing out there is blue, and black once it has moved in.

| Trouble | What it does | The twist |
|---|---|---|
| **Something numbing** | Puts every card of two signs to sleep: the signs of your best cards | What sits in the cell stays awake, so you can hide a card there |
| **A thief** | Takes your best card, and leaves with it when the age ends | Win it back, and it is 2 stronger |
| **Fog** | You draw one card instead of three | None. It is only bad |
| **A lodger** | Takes a place in the ring and eats 1 a turn from both neighbours | Leave it be to the end of the age, and it becomes a strong part. That is how we got mitochondria |
| **A virus** | Leaves two virus cards in your deck. Unused, each costs a part 1 and copies itself | A Code part can read one, and grows. A good part of our own genes came that way |
| **Hard sunlight** | Your best part stops listening. It grows 2 a turn and eats 1 from both neighbours | Only a card as large as it is cuts it out, and the part is gone for good |

Never two that lock your hand at the same time.

## What the simulated player found

How often the same careful player gets through, 200 lives each. The only difference is how much it cares about the trouble:

| | Never minds it | Now and then | Usually | Always first |
|---|---|---|---|---|
| Something numbing | 47% | 59% | 67% | 67% |
| A thief | 15% | 41% | 65% | 65% |
| Fog | 59% | 62% | 75% | 71% |
| A lodger | 71% | 63% | 65% | 66% |
| A virus | 61% | 69% | 77% | 68% |
| Hard sunlight | 1% | 50% | 56% | 53% |
| All six | 60% | 62% | 73% | 72% |

Playing at random gets through in 0 to 2%. With biters only, it is 48%, because then one comes every turn.

- **Sleep has to be more than one card.** Putting only the best card to sleep changed nothing at all: 83% with and without minding it. Two whole signs do.
- **The thief is the strongest of the six.** It is the one where ignoring it costs most, except for sunlight, which kills you if you do.
- **The lodger is a real choice.** Living with it is as good as throwing it out.
- **The virus was a present at first.** Its cards could be thrown at visitors, and everybody got through. Now only a Code part can use them.

## Not solved

- Fog has no twist, and may just be annoying.
- In a deck of nine, two signs are about half of it. In the playable version decks have 25 cards and more, so all these numbers would have to be found again.
- Energy piles up late, since there is little to spend it on here.
- Only a person can say whether losing cards is exciting or only sad.
