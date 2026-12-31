# Game Design Document

| Page | Status | Contents |
|---|---|---|
| [GDD.md](GDD.md) | Idea | Master: the brief, what is agreed so far, proposed pitch, pillars and guardrails, the layers, glossary |
| [questions.md](questions.md) | — | Every question with options, a pick and its answer, and which ones are up next |
| [lab.md](lab.md) | — | How undecided rules and looks are tested as small prototypes, and the list of experiments |
| [features/cell.md](features/cell.md) | Idea | The cell stage: a proposal for more to do as a cell, built on traits, actions, identity and surroundings, and for keeping it alive inside a creature |
| [features/cards.md](features/cards.md) | Idea | How the layers are played: four decks, where a card can go, turns, encounters and the world. Partly agreed |
| [features/playable.md](features/playable.md) | Idea | The playable version: which agreed rules it shows, and everything it had to fill in that is not agreed |
| [features/card-examples.md](features/card-examples.md) | Idea | 33 example cards for the four decks |
| [features/](features/) | — | One page per system, from [the template](features/_template.md) |

## Conventions

- **Status** is one of `Idea · Designed · Building (#N) · Shipped · Cut`.
  - `Designed` means the rules are agreed **and** a working example exists that shows them.
- **Agreed or proposed.** Text under a heading that says "proposed" has not been agreed. Only the owner's answers make it agreed.
- **One fact, one home.** Link to the page that owns a fact; don't repeat it.
- **Questions** have fixed ids (`L1`, `C2`). Ids are never reused.
  - Record an answer in [questions.md](questions.md), then write the decision into the page it belongs to.
  - A deferred question names what would make it ready. A question marked `To test` names its [lab](lab.md) experiment.
- **Examples.** Everything agreed gets a small interactive example. The page links to it in its header.
- **Numbers** live in config once code exists. Pages explain the shape.
