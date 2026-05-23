# Deck analysis log

A running log of competitive decklists probed via the `mtg-graph-deck-gap-analysis` skill.
**Before adding a new entry, scan this file** so we don't re-analyze the same archetype + player + tournament.

Identity = (archetype, player, event). Same archetype in a different tournament with a meaningfully different list IS worth re-analyzing; same list isn't.

| Date | Archetype | Decklist source | Engine (one sentence) | Top gaps surfaced | Action taken |
|---|---|---|---|---|---|
| 2026-05-22 | Izzet Prowess | Horiuchi Makoto — Champions Cup Final S4 R2 (10-1-2, 2026-03-13) | Cast cheap noncreature spells → prowess creatures grow → burn finish | Missing `effect.cast_noncreature_spell` axis (the engine was invisible); `effect.adventure_card` marker missing; entire keyword mechanics (Plot/Kicker/Room/Harmonize/Warp/Gift) untagged; multi-face damage effects lost; card-selection-vs-draw inconsistency | Shipped `effect.cast_noncreature_spell` + `effect.adventure_card` (v0.9.0). Keyword pack and multi-face audit queued. |
| 2026-05-22 | Selesnya Aggro (Nature's Rhythm) | Cristianh — RC South America (5-8, 2026-05-16, mtgtop8 event 85225) | Ramp → Nature's Rhythm tutors Craterhoof/Ouroboroid → win via +1/+1 counter pile-on | `condition.cares_plus_one_counter` consumer asymmetry (Ouroboroid out=25 in=0); no `effect.tutors_creature` axis (Nature's Rhythm searches creatures but doesn't edge to Craterhoof); no ramp axis (`add_mana` collapses dorks and lands); Harmonize/Earthbend/Map tokens untagged | All queued: counter audit, tutor axis, ramp axis |
