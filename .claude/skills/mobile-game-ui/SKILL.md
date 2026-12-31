---
name: mobile-game-ui
description: Design and check game screens for a phone held upright — layouts that fit one screen without scrolling, panels, large unlock trees, touch controls, feedback, numbers. Use when designing, building or reviewing any screen, menu, panel, tree, mock-up or interactive example in this game.
---

# Game screens for a phone

Agreed rules in `docs/GDD/` win over anything here.

## One screen, one decision

Before drawing anything, finish this sentence: "The player opens this wanting to ___, and leaves having ___." Everything on the screen serves it. The rest goes behind a tap.

- **The thing you change and the thing it changes are visible together.** Fitting a part shows the creature and its numbers reacting in the same view. Never make someone remember a value from another screen.
- **The main action sits in the bottom third,** where the thumb is. Status goes at the top.
- **The picture is a control.** Tap the creature's head to change its head. Don't draw a picture and then list its parts below.
- **Same place, same meaning.** A panel, a price or a back action works alike on every layer.

## Fitting without scrolling

Design for 360 x 640 CSS pixels first. After a status bar and navigation there are about 500 px of height: roughly eight rows of 56 px, or one picture and three rows.

When it doesn't fit, try these in order:

1. **Cut.** Is it needed for this decision?
2. **Fold in.** Put the number on the thing it belongs to.
3. **Open on tap.** A panel over the screen with the details of one item.
4. **Split by decision.** Two screens with a clear purpose each. Not "page 2".
5. **Pan and zoom,** for maps and trees only, where position carries meaning.

A list that can grow without end needs a different shape: group it, show the few that matter now, or turn it into a grid.

The foot with the buttons never gives way. Let a picture above it shrink instead, and look at heights in between as well: a phone with the browser's bars is about 411 x 748. Don't use `viewport-fit=cover`, which puts the page under the phone's own buttons.

Long text or enlarged system fonts may still overflow. Let a panel scroll as a last resort instead of cutting text off.

## Large trees

- Zoomed out, it must be readable as a shape: named regions and progress, no small text.
- Zoomed in, about 12 to 20 nodes, each at least 48 px.
- Open where the player can buy something. Offer one tap to the next affordable node.
- Tapping a node opens a panel at the bottom with its effect, price and buy button. The tree stays visible and keeps its position.
- Show state by shape as well as colour: owned, affordable, reachable, locked.

## Touch

- Targets at least 48 x 48 px with 8 px between them. The whole row or card is the button.
- No hover. Anything shown on hover also needs a tap.
- Press and hold to repeat a purchase, with a visible amount selector.
- Pinch always has a button that does the same.
- The back button closes the top panel first.
- Ask for confirmation only for what can't be undone, and show the result in the question.

## Nothing shifts

**After a tap, everything the tap was not about stands exactly where it stood.** Give a row the height of its longest text, a number the width of its longest value, and put what comes and goes on top of the page or in a place kept free for it. A part taken out of a row leaves a gap. Only the thing you tapped may lift, and only a page may turn.

## Numbers

- Tabular figures, so digits don't jump. Update four to ten times a second at most.
- Show rate and time together where it helps: "ready in 3 min".
- Before a purchase, show from and to: "12 → 15".
- Badges only for something the player can act on now.

## Look and feel

- Every action answers within 100 ms: a press state, then the change.
- Motion explains: a part flies to its slot, a cell grows into a body. Respect reduced motion.
- One accent colour for "you can act here". Layers may differ in mood, never in what a colour means.
- Text contrast at least 4.5:1. Never colour alone.
- Use the player's words. A button says what happens: "Fit gills", not "Confirm".

## Check it

Run the checker on any page, example or build:

```
node .claude/skills/mobile-game-ui/scripts/check-screen.mjs <url-or-file> [--shot folder]
```

It opens the page on three phone sizes and a desktop size and reports page scrolling, scrolling panels, content cut off at the sides, small touch targets and small text.

Then check that nothing shifts:

```
node .claude/skills/mobile-game-ui/scripts/check-shift.mjs <url-or-file> [--size 360x640] [--ready "<selector>"] [--shot folder]
node .claude/skills/mobile-game-ui/scripts/check-shift.mjs <url-or-file> --walk 300 --seed 1        # random taps, one after another
```

It taps every button, each from a fresh start, on 360 x 640, 360 x 570 (a phone browser with its bars out), 390 x 844 and 430 x 932. It reports what stayed on the screen but moved or grew, views that scroll, and text that is cut off. Mark what is meant to move with `data-moves`, a view that is meant to scroll with `data-scrolls`, and a part of the page that shows one of several views with `data-view="name"`. All options are in its first lines.

Look at the screenshots: the checker can't tell whether a screen is clear or good looking.
