# CLAUDE.md

**Evolution Idle** (working title): an incremental idle game about growing life from cells to creatures to science. The phase is **design**. `play/` holds a playable version for trying the design out. Much of it is not agreed, see [the playable version](docs/GDD/features/playable.md), and it is not the final game's code.

## How we work

1. Agree on the design in `docs/GDD/`, starting at [GDD.md](docs/GDD/GDD.md) and [questions.md](docs/GDD/questions.md).
2. Try what can't be decided on paper as small throwaway prototypes in [the lab](docs/GDD/lab.md), then record the owner's verdict.
3. Show every agreed rule in a small interactive example.
4. Build the prototype from rules that have a good example. It is published on GitHub Pages.

- **Nothing is agreed until the owner says so.** Recommendations, "proposed" sections and habits from earlier projects are not decisions. When something undecided matters, ask or look in `questions.md`; don't assume.
- **No game code before its rule is agreed.** Lab prototypes are not game code.
- **Answers come in on a private board**, the Claude artifact `e5153191-3785-4d98-be1d-9d21c68c5331`. Read its `answers` collection (one document per question id: `choice`, `note`, `later`), then record them with the `gdd` skill. Two questionnaires store their answers the same way: "How the layers differ", `4c574240-345f-4be6-9a2e-de6a8e0f14c6` (recorded), and "Three games, one card", `7508c8a3-c7f1-4943-9bd6-b1a8c06d3b24` (recorded). So do "Pick the looks", `888bc338-227c-4aa6-974c-b67c9614a430` (recorded), and "Look workshop", `f4798d9a-885d-432c-b3ff-3be396adc57f` (recorded), for U6 and U7, and "Icon workshop", `7a29ecce-888d-4416-8330-ec19b89ca895` (recorded), for U8. "Then and now", `ae97ac9a-e6d6-4d49-85c7-b98659335977` (waiting for answers), asks what comes back from before the rework: D11, M9 and D32 to D39, with `KEEP` for what is missed (`choice` holds the lines) and `BACK` for a note. In the workshops `choice` holds the option's name, and the ids are listed in [E16](lab/e16-paper/README.md) and [E19](lab/e19-icons/README.md).
- The technical setup is undecided (question K12).

## Skills

In `.claude/skills/`: `gdd`, `idle-game-design`, `mobile-game-ui`, `idle-balance`. Use the matching one before designing or reviewing.

## Rules

- This repository is **public**. Don't copy details from private repositories into it.
- Screens are designed for an upright phone. Avoid scrolling, and use it only where it feels natural. Nothing shifts when something is tapped. Check both with `check-screen.mjs` and `check-shift.mjs` from the `mobile-game-ui` skill.
- Work on a branch. Never force-push `main`.
- Ask questions with an id, options and a recommendation.
