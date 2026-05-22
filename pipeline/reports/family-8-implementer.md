# Family 8 — Lifegain Payoff: Implementer Report

## Rule implemented
- `condition.cares_lifegain`: 39 matches, 0.9% taggable

## Coverage commands
- `npm run rule:coverage -- condition.cares_lifegain`
- `npm run rule:coverage -- --pairings`

## Intentional near-miss exclusions
- "creature gains lifelink" — keyword-gain, not life-gain (correctly excluded; 21 such cards in the corpus do not match, confirmed by spot-check)
- "you gain N life" as a standalone effect clause (e.g. Veloheart Bike: "When this Vehicle enters, you gain 2 life") — that is the `effect.life_changed` side of the pair, not the *cares-about* side
- "each opponent loses N life" / "you gain N life" payoffs that *cause* life change rather than *react* to it (Shroudstomper, Soul Enervation, Jungle Hollow) — correctly excluded
- "gains your choice of vigilance, lifelink…" (Ezrim) — keyword-gain phrasing

## Open issues
- 2 cards use "whenever you gain or lose life" (Wax-Wane Witness, Moonstone Harbinger). These are legitimate lifegain payoffs but are missed because "or lose" intervenes between "gain" and "life". Did not broaden the regex past the failing-test cases per the brief; volume is too small (2 / ~5000) to justify a third pattern. Could be picked up in a later sweep if a parallel `condition.cares_life_changed` ever lands.
