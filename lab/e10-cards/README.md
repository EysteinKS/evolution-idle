# E10: three decks

The card game, thin: a cell, a creature and a society, each with its own deck, and one world deck for them all. Rules agreed by the owner are in [cards and decks](../../docs/GDD/features/cards.md). What the prototype fills in is listed there too, and is not agreed.

**It has grown into [the playable version](../../play/README.md).** Play that one. This one stays as it was tested.

**Question:** would you start one more run?

| File | What it holds |
|---|---|
| `cards.js` | Every card, the pairs that combine, and the world |
| `rules.js` | The rules, without any screen. `PACE` holds the numbers that set the speed |
| `art.js` | The ink drawings |
| `main.js`, `style.css` | The page |
| `bot.mjs` | The simulated player |

`?seed=5` in the address gives the same run every time. Progress is saved in the browser.

## The simulated player

```
node bot.mjs career     # six runs in a row, buying upgrades in between
node bot.mjs ways       # careful play against random, always-highest, and play that leaves something out
node bot.mjs cards      # how often the highest card is the right one
node bot.mjs tune 25    # search for a stronger way to play, for 25 seconds
```

It looks one move ahead and judges each position by a handful of weights (`PLAN`), found by searching. It never holds a card back.
