# Card tag-audit issues

Logged by `mtg-graph-card-tag-audit`. Each entry = one card with at least one tag accuracy issue. Consume entries via `mtg-graph-narrow-tag-rule` (precision fixes) or by authoring a new rule (coverage gaps).

---

## Ashiok, Wicked Manipulator  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- Partial progress in RULE_VERSION v0.13.1: `trigger.beginning_of_combat` bullet resolved (new phase-trigger rule). Remaining: the `effect.exile_from_library` / `condition.cares_exile_pile` coverage gap. -->

**Type:** Legendary Planeswalker — Ashiok
**Mana cost:** {3}{B}{B}

**Oracle text:**

```
If you would pay life while your library has at least that many cards in it, exile that many cards from the top of your library instead.
+1: Look at the top two cards of your library. Exile one of them and put the other into your hand.
−2: Create two 1/1 black Nightmare creature tokens with "At the beginning of combat on your turn, if a card was put into exile this turn, put a +1/+1 counter on this token."
−7: Target player exiles the top X cards of their library, where X is the total mana value of cards you own in exile.
```

**Current tags:** `effect.counter_modified`, `effect.create_creature_token`, `effect.create_token`, `effect.look_at_top_n`, `effect.plus_one_counter`

### Issues

- **missing**: no `effect.exile_from_library` / `condition.cares_exile_pile` tag exists
  - **What's wrong:** Three of Ashiok's four abilities (the static life→exile replacement, +1 card-pick exile, and −7 X-exile) all push cards from library into the exile zone, and the −7 specifically scales on the size of the player's own exile pile. The catalog has `effect.exile_from_battlefield` and `effect.exile_from_graveyard` but no library-→-exile or "cares about exile pile" axis.
  - **Evidence vs reality:** "exile that many cards from the top of your library", "Exile one of them" (post `look at the top two cards of your library`), "Target player exiles the top X cards of their library", "X is the total mana value of cards you own in exile".
  - **Suggested fix:** coverage gap — author `effect.exile_from_library` (the mill-but-to-exile family: Ashiok, Bojuka Bog style effects) and `condition.cares_exile_pile` (cards you own in exile as a resource). Pairs with the Nightmare token's "if a card was put into exile this turn" condition the same way `cares_lifegain` pairs with `life_changed`.
---

## Bramble Familiar // Fetch Quest  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- bullet(s) resolved in v0.12.9 -->

**Type:** Creature — Elemental Raccoon // Sorcery — Adventure
**Mana cost:** {1}{G} // {5}{G}{G}

**Oracle text:**

```
{T}: Add {G}.
{1}{G}, {T}, Discard a card: Return this creature to its owner's hand.

Mill seven cards. Then put a creature, enchantment, or land card from among the milled cards onto the battlefield.
```

**Current tags:** `effect.add_mana`, `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.draws_or_discards`, `effect.has_activated_ability`, `effect.mill`, `effect.ramp_nonland`, `effect.reanimate`

### Issues

- **missing** (borderline): `effect.bounce_creature` (self-targeted)
  - **What's wrong:** "Return this creature to its owner's hand" is a self-bounce as part of an activated ability cost-payoff loop. Whether self-bounce should tag as `bounce_creature` is a design question — but currently the rule is silent on it. Some Standard cards (Mistmeadow Witch, Ephemerate-blink targets) benefit from being indexed as bounce.
  - **Evidence vs reality:** literal "Return this creature to its owner's hand".
  - **Suggested fix:** decide whether self-bounce belongs in `effect.bounce_creature` or a new `effect.self_bounce`. If the latter, the regex anchor would be `return (this|__SELF__) (creature|permanent) to its owner's hand`. Useful for flicker/ETB engines.

---

## Heartflame Duelist // Heartflame Slash  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- bullet(s) resolved in v0.12.9 -->

**Type:** Creature — Human Knight // Instant — Adventure
**Mana cost:** {1}{W} // {2}{R}

**Oracle text:**

```
Instant and sorcery spells you control have lifelink.

Heartflame Slash deals 3 damage to any target. (Then exile this card. You may cast the creature later from exile.)
```

**Current tags:** `condition.cares_noncreature_spell`, `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.deals_damage`

### Issues

- **missing**: no `effect.grants_lifelink` covering spell-grants
  - **What's wrong:** Card grants lifelink to spells (a property of spells, not creatures). The `effect.grants_lifelink` description scopes to "one or more creatures". Spells-have-lifelink is a different axis (rare but exists: Heartflame Duelist, Karlov of the Ghost Council variants). Not a clean fit for the existing tag.
  - **Evidence vs reality:** literal "Instant and sorcery spells you control have lifelink".
  - **Suggested fix:** minor coverage gap — either extend `effect.grants_lifelink` to cover the spells-have-X axis, or accept this as too rare to tag.

---

## Horned Loch-Whale // Lagoon Breach  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->

**Type:** Creature — Whale // Instant — Adventure
**Mana cost:** {4}{U}{U} // {1}{U}

**Oracle text:**

```
Flash
Ward {2}
This creature enters tapped unless it's your turn.

The owner of target attacking creature you don't control puts it on their choice of the top or bottom of their library.
```

**Current tags:** `effect.adventure_card`, `effect.cast_noncreature_spell`

### Issues

- **missing**: no `effect.has_flash` exists
  - **What's wrong:** Coverage gap — no catalog tag for the Flash printed-intrinsic keyword. Flash is on dozens of Standard cards (creatures, artifacts, enchantments) and gates a "can be cast at instant speed" axis that pairs naturally with combat-trick / control archetypes.
  - **Evidence vs reality:** literal "Flash" in keywords list.
  - **Suggested fix:** add `effect.has_flash` paralleling `effect.has_haste` / `effect.has_vigilance`.

- **missing**: no `effect.has_ward` exists
  - **What's wrong:** Coverage gap — no catalog tag for the Ward keyword family. Ward gates a "targeted removal-tax" axis used heavily in midrange.
  - **Evidence vs reality:** literal "Ward {2}" in keywords / oracle text.
  - **Suggested fix:** add `effect.has_ward` (with metadata.cost for the ward amount, optionally).

- **missing**: no tag for "tuck to top/bottom of library" exists
  - **What's wrong:** Coverage gap — "puts it on their choice of the top or bottom of their library" is a soft-bounce / tuck removal axis distinct from `effect.bounce_creature` (which returns to hand). Family: Whelming Wave variants, Memory Lapse, Condescend, etc.
  - **Evidence vs reality:** literal "puts it on their choice of the top or bottom of their library".
  - **Suggested fix:** add `effect.tuck_to_library` — only worth doing if more Standard cards use the phrasing (low priority).

---

## Bloodletter of Aclazotz  <!-- audited 2026-05-25, ruleVersion v0.12.6 -->

**Type:** Creature — Vampire Demon
**Mana cost:** {1}{B}{B}{B}

**Oracle text:**

```
Flying
If an opponent would lose life during your turn, they lose twice that much life instead. (Damage causes loss of life.)
```

**Current tags:** `effect.has_evasion_intrinsic`

### Issues

- **missing**: no `effect.damage_amplifier` / `effect.life_loss_doubler` exists
  - **What's wrong:** "Lose twice that much life instead" is a doubling replacement effect — the classic Wound Reflection / Fiery Emancipation / Furnace of Rath / Citystalker Connoisseur family. This is a deck-defining payoff axis (any burn / lifeloss strategy wants these), but no tag captures it.
  - **Evidence vs reality:** the existing `effect.life_changed` is for causing life changes; doublers/replacers don't fit. trigger.life_changed is a trigger, not a static.
  - **Suggested fix:** add `effect.amplifies_lifeloss` (or broader `effect.replacement_doubler` if both damage- and lifeloss-doublers should share an axis). Pairs well with `effect.deals_damage` / `effect.life_changed` from the opponent-targeting side.
