---
name: gdd
description: Maintain this game's design document in docs/GDD. Use when recording an answer or decision, resolving or adding an open question, writing a page for a new system, planning an interactive example, or checking the document for drift. Also use before any gameplay code change that the document should reflect.
---

# Maintaining the design document

The conventions are in `docs/GDD/_index.md`. This skill says how to apply them.

## The path from idea to code

1. **Question** in `docs/GDD/questions.md`, with options and a pick.
2. **Answer** from the owner. Only the owner's answer makes something agreed. A pick is not an answer, and neither is a choice made in an earlier project.
3. **Page**: write the decision into the page that owns it.
4. **Example**: build a small interactive example of the rule. The page becomes `Designed` when the owner has tried it and agrees.
5. **Build**: only from `Designed` pages.

If an example isn't fun or clear, go back to the question. Don't add a system to rescue it.

## Record an answer

1. In `questions.md`, set the question's status to `Agreed YYYY-MM-DD` and name the chosen option and any note.
2. Write the decision into the owning page and move it out of any "proposed" heading.
3. Check what it unblocks or contradicts. Raise a contradiction as a new question; don't settle it yourself.
4. Add a changelog line to the page.

## Defer a question

Set the status to `Deferred` and write what would make it ready, for example "after the first creature example". When that happens, bring it up again.

## Ask new questions

- Two to four options that lead to different games, not shades of the same one.
- One line on why it matters and what it blocks.
- A pick with a reason, marked as a pick.
- At most ten that need an answer now. Mark the rest as later.

## New system page

1. Copy `docs/GDD/features/_template.md` to `features/<system>.md`.
2. Write the goal first and name its pillar. If it fights a pillar or a guardrail, stop and raise it.
3. Describe its screen. If it doesn't fit one phone screen, redesign it before going on (see the `mobile-game-ui` skill).
4. Say what it takes from other layers and what it gives back. A system with no links out is a side game; cut it or connect it.
5. Add it to `docs/GDD/_index.md` and add new terms to the glossary.

## Audit, when asked

Report, don't silently fix:

- pages missing from the index, or statuses that disagree;
- facts stated in two places;
- "proposed" text that has been answered, and agreed text with no answer behind it;
- glossary terms used in more than one sense, or that nobody needs;
- `Designed` pages without a working example.
