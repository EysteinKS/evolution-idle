# CLAUDE.md

**Evolution Idle** (working title): an incremental idle game about growing life from cells to creatures to science. The phase is **design**: there is no game code yet.

## How we work

1. Agree on the design in `docs/GDD/`, starting at [GDD.md](docs/GDD/GDD.md) and [questions.md](docs/GDD/questions.md).
2. Show every agreed rule in a small interactive example.
3. Build the prototype from rules that have a good example. It is published on GitHub Pages.

- **Nothing is agreed until the owner says so.** Recommendations, "proposed" sections and habits from earlier projects are not decisions. When something undecided matters, ask or look in `questions.md`; don't assume.
- **No game code before its rule is agreed.**
- The technical setup is undecided (question K12).

## Skills

In `.claude/skills/`: `gdd`, `idle-game-design`, `mobile-game-ui`, `idle-balance`. Use the matching one before designing or reviewing.

## Rules

- This repository is **public**. Don't copy details from private repositories into it.
- Screens are designed for a phone and should fit without scrolling. Check them with `check-screen.mjs` from the `mobile-game-ui` skill.
- Work on a branch. Never force-push `main`.
- Ask questions with an id, options and a recommendation.
