# Game Design Document

| Page | Status | Contents |
|---|---|---|
| [GDD.md](GDD.md) | Idea | Master: the brief, pitch, proposed pillars and guardrails, the layers, glossary |
| [questions.md](questions.md) | — | Every open question with options and a recommendation, and the answers as they come |
| [features/](features/) | — | One page per system, from [the template](features/_template.md) |

## Conventions

- **Status** is one of `Idea · Designed · Building (#N) · Shipped · Cut`.
  - `Designed` means the rules are agreed **and** a working example exists that shows them.
- **Agreed or proposed.** Text under a heading that says "proposed" has not been agreed. Only the owner's answers make it agreed.
- **One fact, one home.** Link to the page that owns a fact; don't repeat it.
- **Questions** have fixed ids (`L1`, `C2`). Ids are never reused.
  - Record an answer in [questions.md](questions.md), then write the decision into the page it belongs to.
  - A deferred question names what would make it ready.
- **Examples.** Everything agreed gets a small interactive example. The page links to it in its header.
- **Numbers** live in config once code exists. Pages explain the shape.
