# Idle game formulas

Mostly from Anthony Pecorella's "The Math of Idle Games" (sources below).

## Costs and production

```
cost of the next one   = base * r^owned                          r is usually 1.07 to 1.15
cost of n at once      = base * r^owned * (r^n - 1) / (r - 1)
most you can afford    = floor(log_r(cash * (r - 1) / (base * r^owned) + 1))
production             = base * owned * multipliers
```

- Costs grow exponentially and production doesn't, so every run slows down. That slowdown is what makes a reset attractive.
- Doubling at milestones (25, 50, 100 owned) gives the familiar rhythm of burst, grind, burst.
- The two numbers a player feels are **wait** `(cost - cash) / income` and **payback** `cost / extra income`. Tune those, not raw values.

## Generators that make generators

With one top-tier unit, tier k holds about `t^k / k!`. This grows quickly but stays below exponential, so purchases still matter. Price each tier by how many were **bought**, not how many are owned.

## Reset payouts

| Shape | Formula | Earnings needed to double the payout |
|---|---|---|
| Square root | `k * sqrt(earned / base)` | 4x |
| Cube root | `k * cbrt(earned / base)` | 8x |
| Triangular (Realm Grinder) | `(sqrt(1 + 8 * earned / base) - 1) / 2` | about 4x |
| Small power (Egg, Inc.) | `(earned / base)^0.14` | about 140x |

- Based on **lifetime or best** earnings: every run has to go further than the last.
- Based on **this run only**: resetting at the same point can be repeated, which invites short farming loops.
- A multiplier M buys about `log_r(M)` more levels of everything, so each reset moves the wall by a steady amount.
- The best moment to reset is when payout per minute peaks. Compute it and show it.

## Limits

- **Soft limit:** growth continues at a lower exponent. Use few, and show each one.
- **Hard limit:** growth stops. It mostly decides how often people check in.

## Numbers

- Ordinary JavaScript numbers reach about 1.8e308 and count whole numbers exactly up to about 9e15.
- `break_infinity.js` goes to about 1e(9e15). Use it only if the design multiplies across layers without starting over.
- Show three significant digits, round what you own down and prices up, and use tabular figures.

## Time away

Keep every rate constant between events. Then jump from event to event: something becomes affordable, an unlock triggers, a limit is reached. One `advance(state, seconds)` serves both live play and time away, so they can't disagree.

Use wall-clock time across sessions, treat negative elapsed time as zero, and never count ticks.

## Sources

- https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i
- https://www.gamedeveloper.com/disciplines/the-math-of-idle-games-part-ii
- https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii
