# Card tag-audit issues

Logged by `mtg-graph-card-tag-audit`. Each entry = one card with at least one tag accuracy issue. Consume entries via `mtg-graph-narrow-tag-rule` (precision fixes) or by authoring a new rule (coverage gaps).

---

## Agatha of the Vile Cauldron  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Legendary Creature — Human Warlock
**Mana cost:** {R}{G}

**Oracle text:**

```
Activated abilities of creatures you control cost {X} less to activate, where X is Agatha's power. This effect can't reduce the mana in that cost to less than one mana.
{4}{R}{G}: Other creatures you control get +1/+1 and gain trample and haste until end of turn.
```

**Current tags:** `condition.cares_activated_abilities`, `effect.cost_reduction`, `effect.grants_stat_buff`, `effect.has_activated_ability`, `effect.has_trample`

### Issues

- **false-positive**: `effect.has_trample`
  - **What's wrong:** Agatha does not have trample herself; she grants trample to other creatures via her activated ability.
  - **Evidence vs reality:** evidence was `"trample"`, drawn from `"get +1/+1 and gain trample and haste until end of turn"` — that's a temporary grant to OTHER creatures, not a printed/intrinsic keyword on Agatha.
  - **Suggested fix:** narrow `has_trample` to require a self-scoped form (printed keyword on its own line, or "this creature has trample") and exclude `"gain trample"` / `"gains trample"` grant phrasing.
- **missing**: `effect.grants_evasion` (sort of) / no `grants_trample` or `grants_haste` tag exists
  - **What's wrong:** Card grants trample + haste to other creatures, but the catalog has no `effect.grants_trample` / `effect.grants_haste`. `effect.grants_evasion` is flying/menace/intimidate only, so it doesn't cover this either.
  - **Evidence vs reality:** `"gain trample and haste until end of turn"` — real anthem-style keyword-grant effect that the graph currently can't represent beyond the +1/+1 piece.
  - **Suggested fix:** consider authoring `effect.grants_keyword_combat` (or split per keyword) so synergies like "haste enablers" / "trample enablers" are discoverable. Coverage gap, not a same-card narrowing.

---

## Agatha's Soul Cauldron  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Legendary Artifact
**Mana cost:** {2}

**Oracle text:**

```
You may spend mana as though it were mana of any color to activate abilities of creatures you control.
Creatures you control with +1/+1 counters on them have all activated abilities of all creature cards exiled with Agatha's Soul Cauldron.
{T}: Exile target card from a graveyard. When a creature card is exiled this way, put a +1/+1 counter on target creature you control.
```

**Current tags:** `condition.cares_activated_abilities`, `condition.cares_plus_one_counter`, `effect.counter_modified`, `effect.exile_from_graveyard`, `effect.plus_one_counter`

### Issues

- **missing**: `effect.has_activated_ability`
  - **What's wrong:** Card has `{T}: Exile target card from a graveyard.` — a textbook activated ability ("cost: effect" line) — but the tag did not fire.
  - **Evidence vs reality:** the third paragraph leads with `{T}:`, which is the canonical activated-ability anchor. Suggests the rule's regex requires a mana-cost activation or scopes to creatures rather than any permanent.
  - **Suggested fix:** broaden `has_activated_ability` to cover `{T}:` (tap-only) costs on non-creature permanents, not just `{mana}: effect` lines on creatures.
- **missing**: `trigger.creature_leaves_graveyard`
  - **What's wrong:** "When a creature card is exiled this way" is a triggered ability that fires when a creature card leaves a graveyard (via Cauldron's own exile activation).
  - **Evidence vs reality:** The "this way" back-reference ties to "Exile target card from a graveyard" in the same paragraph — by RAW this is a graveyard-exile trigger. The tag description ("Triggers when cards leave or are exiled from a graveyard") covers this directly.
  - **Suggested fix:** add a regex case for "when a creature card is exiled this way" anchored to a prior `exile .* from a graveyard` clause in the same paragraph.

---

## Aquatic Alchemist // Bubble Up  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Creature — Elemental // Sorcery — Adventure
**Mana cost:** {1}{U} // {2}{U}

**Oracle text:**

```
Whenever you cast your first instant or sorcery spell each turn, this creature gets +2/+0 until end of turn.

Put target instant or sorcery card from your graveyard on top of your library. (Then exile this card. You may cast the creature later from exile.)
```

**Current tags:** `condition.cares_instant_sorcery_in_graveyard`, `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.grants_stat_buff`

### Issues

- **missing**: `trigger.spell_cast`
  - **What's wrong:** Front face triggers on "Whenever you cast your first instant or sorcery spell each turn" — a textbook spell-cast trigger — but the tag did not fire.
  - **Evidence vs reality:** "whenever you cast ... spell" is the canonical anchor for `trigger.spell_cast`. May be over-narrowed to exclude "first ... each turn" qualifiers, or scoped only to "whenever you cast a spell" with no adjective.
  - **Suggested fix:** ensure `spell_cast` regex tolerates ordinal/per-turn qualifiers ("your first", "the second", "each turn") between `whenever you cast` and `spell`.
- **missing**: `condition.cares_noncreature_spell`
  - **What's wrong:** Trigger gates on casting an instant or sorcery — the prowess-style noncreature-spell payoff — but the tag is absent.
  - **Evidence vs reality:** "cast your first instant or sorcery spell each turn" is the exact phrase this condition is meant to capture (modulo the "first ... each turn" qualifier).
  - **Suggested fix:** broaden `cares_noncreature_spell` to match the same per-turn-qualified spell-cast pattern as the fix for `trigger.spell_cast`.

---

## Archon's Glory  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Instant
**Mana cost:** {W}

**Oracle text:**

```
Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)
Target creature gets +2/+2 until end of turn. If this spell was bargained, that creature also gains flying and lifelink until end of turn.
```

**Current tags:** `condition.bargain`, `effect.cast_noncreature_spell`, `effect.grants_evasion`, `effect.grants_stat_buff`, `effect.has_lifelink`, `effect.is_instant_or_sorcery`

### Issues

- **false-positive**: `effect.has_lifelink`
  - **What's wrong:** Archon's Glory is an Instant — it cannot itself "have" lifelink. It temporarily grants lifelink to a target creature.
  - **Evidence vs reality:** evidence was `"lifelink"`, drawn from `"that creature also gains flying and lifelink until end of turn"` — a grant clause, not a self-keyword. (`grants_evasion` already fires on the flying half via the right axis; this is the symmetric miss for lifelink.)
  - **Suggested fix:** narrow `has_lifelink` to require either a standalone keyword line, "this creature has lifelink", or to refuse matching when the matched span sits inside a "gains/gain ... until end of turn" or "target creature gains" grant frame. Mirror whatever fix is applied to `has_trample` (Agatha entry above) — same pattern, different keyword.

---

## Armory Mice  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Creature — Mouse
**Mana cost:** {1}{W}

**Oracle text:**

```
Celebration — This creature gets +0/+2 as long as two or more nonland permanents entered the battlefield under your control this turn.
```

**Current tags:** `effect.grants_stat_buff`

### Issues

- **missing**: no `condition.celebration` / `condition.cares_etb_count_this_turn` tag exists
  - **What's wrong:** Celebration is a Bloomburrow ability word that gates effects on "two or more nonland permanents entered the battlefield under your control this turn." The catalog has no tag for it, so this whole interaction axis is invisible to the graph.
  - **Evidence vs reality:** "celebration —" prefix + the literal "permanents entered the battlefield ... this turn" condition. Pairs naturally with token-creation, land-drop, and ETB-heavy decks.
  - **Suggested fix:** coverage gap — author `condition.celebration` (anchored on the ability-word "Celebration —") and optionally a broader `condition.cares_etb_count_this_turn` for non-keyword variants. Pairs with `effect.create_token`, `effect.create_creature_token`, `trigger.another_creature_etb`.

---

## Ashiok's Reaper  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Creature — Nightmare
**Mana cost:** {3}{B}

**Oracle text:**

```
Whenever an enchantment you control is put into a graveyard from the battlefield, draw a card.
```

**Current tags:** `condition.cares_enchantments`, `effect.draws_or_discards`

### Issues

- **missing**: `trigger.enchantment_leaves_battlefield`
  - **What's wrong:** Card's whole ability is a textbook enchantment-leaves-battlefield trigger ("Whenever an enchantment you control is put into a graveyard from the battlefield"), but the tag did not fire.
  - **Evidence vs reality:** "put into a graveyard from the battlefield" is the canonical RAW phrasing for a destroy/sac trigger. The tag description explicitly says "covers destroy, exile, bounce, sacrifice." Rule likely only matches "leaves the battlefield" / "dies" wording and misses the "put into a graveyard from the battlefield" phrasing.
  - **Suggested fix:** broaden `enchantment_leaves_battlefield` regex to also match `enchantment .* (?:is|are) put into (?:a|its owner's) graveyard from the battlefield`. Mirror fix likely needed for `artifact_leaves_battlefield`, `creature_leaves_battlefield`, `land_leaves_battlefield`, `planeswalker_leaves_battlefield`.

---

## Ashiok, Wicked Manipulator  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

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
- **missing**: no `trigger.beginning_of_combat` / `trigger.beginning_of_turn_phase` tag exists
  - **What's wrong:** The −2 Nightmare token has "At the beginning of combat on your turn" — a common upkeep/combat-phase trigger family with zero catalog coverage. (Same axis would surface upkeep triggers, end-step triggers, etc.)
  - **Evidence vs reality:** literal "at the beginning of combat on your turn" in the token-grant clause.
  - **Suggested fix:** coverage gap — consider a `trigger.phase_begins` (broad) or family of phase-scoped triggers (`upkeep`, `combat`, `end_step`). Pairs with anthem effects, tap-down effects, sac-outlet timing.

---

## Back for Seconds  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Sorcery
**Mana cost:** {2}{B}

**Oracle text:**

```
Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)
Return up to two target creature cards from your graveyard to your hand. If this spell was bargained, you may put one of those cards with mana value 4 or less onto the battlefield instead of putting it into your hand.
```

**Current tags:** `condition.bargain`, `effect.cast_noncreature_spell`, `effect.is_instant_or_sorcery`, `effect.return_from_graveyard_to_hand`

### Issues

- **missing**: `effect.reanimate`
  - **What's wrong:** Card has a conditional reanimation mode — "put one of those cards [from your graveyard] ... onto the battlefield instead" — but only the `return_to_hand` half got tagged.
  - **Evidence vs reality:** literal "put one of those cards with mana value 4 or less onto the battlefield" sourced from graveyard cards. That's textbook reanimation.
  - **Suggested fix:** broaden `effect.reanimate` regex to catch the "you may put ... onto the battlefield instead of putting it into your hand" frame (modal reanimation following a return-to-hand clause). Common in Bargain spells.

---

## Beanstalk Wurm // Plant Beans  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Creature — Plant Wurm // Sorcery — Adventure
**Mana cost:** {4}{G} // {1}{G}

**Oracle text:**

```
Reach

You may play an additional land this turn. (Then exile this card. You may cast the creature later from exile.)
```

**Current tags:** `effect.adventure_card`, `effect.cast_noncreature_spell`

### Issues

- **missing**: no `effect.play_extra_land` (or `effect.additional_land_drop`) exists
  - **What's wrong:** "You may play an additional land this turn" is a small but distinct family (Exploration, Azusa, Wayward Swordtooth, Plant Beans, Explore the Wilds). Zero catalog coverage. Pairs naturally with `effect.ramp_nonland` / landfall payoffs.
  - **Evidence vs reality:** literal "you may play an additional land this turn" on the adventure face.
  - **Suggested fix:** coverage gap — author `effect.play_extra_land`. Anchors on `play an additional land`, `play (one|two) additional lands`. Probably a small family (<10 cards in Standard).
- **missing**: no `effect.has_reach` tag exists
  - **What's wrong:** Catalog has `has_trample`, `has_lifelink`, `has_first_strike`, etc., but not `has_reach`. Reach is a meaningful intrinsic keyword (defensive flying-coverage), absent from the catalog. Affects ~30+ Standard creatures.
  - **Evidence vs reality:** literal "Reach" keyword on the creature face.
  - **Suggested fix:** coverage gap — author `effect.has_reach` to fill out the intrinsic-keyword family. Similar pattern to existing `effect.has_*` rules.

---

## Beseech the Mirror  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Sorcery
**Mana cost:** {1}{B}{B}{B}

**Oracle text:**

```
Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)
Search your library for a card, exile it face down, then shuffle. If this spell was bargained, you may cast the exiled card without paying its mana cost if that spell's mana value is 4 or less. Put the exiled card into your hand if it wasn't cast this way.
```

**Current tags:** `condition.bargain`, `effect.cast_noncreature_spell`, `effect.is_instant_or_sorcery`, `effect.tutor_any`

### Issues

- **missing**: no `effect.cast_for_free` / `effect.cast_without_paying_mana` tag exists
  - **What's wrong:** "Cast without paying its mana cost" is a small but distinct family (Beseech the Mirror, Cosmic Intervention, cascade-adjacent effects, free-spell payoffs). Currently no catalog tag — pairs naturally with `condition.cares_high_mana_value` (free-casting a 4+ MV spell) and `effect.tutor_any` (tutor-and-cast combo).
  - **Evidence vs reality:** literal "you may cast the exiled card without paying its mana cost" — a Bargain-gated free cast at MV 4 or less.
  - **Suggested fix:** coverage gap — author `effect.cast_for_free`. Anchors on `cast .* without paying (its|the) mana cost`. Small family but iconic (cascade was last v0.7 family) and a real combo trigger for goldfish-style decks.

---

## Bitter Chill  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Enchantment — Aura
**Mana cost:** {1}{U}

**Oracle text:**

```
Enchant creature
When this Aura enters, tap enchanted creature.
Enchanted creature doesn't untap during its controller's untap step.
When this Aura is put into a graveyard from the battlefield, you may pay {1}. If you do, scry 1, then draw a card.
```

**Current tags:** `condition.cares_subtype.aura`, `effect.scry`, `effect.tap`

### Issues

- **missing**: `trigger.enchantment_leaves_battlefield`
  - **What's wrong:** This is the recurring "put into a graveyard from the battlefield" wording gap — the rule misses the RAW phrasing that's equivalent to "leaves the battlefield" / "dies".
  - **Evidence vs reality:** literal "When this Aura is put into a graveyard from the battlefield" on the LTB clause.
  - **Suggested fix:** broaden `trigger.enchantment_leaves_battlefield` anchor to include `is put into a graveyard from the battlefield` (and the same for the other `*_leaves_battlefield` family rules per the recurring-patterns note).

- **missing**: `trigger.self_etb`
  - **What's wrong:** "When this Aura enters" is modern self-ETB templating for a non-creature card. The current rule may be scoped to "this creature enters" / "creature" wording. Same shape applies to Rooms, Equipment, Vehicles, planeswalkers with ETBs.
  - **Evidence vs reality:** literal "When this Aura enters, tap enchanted creature."
  - **Suggested fix:** broaden `trigger.self_etb` to match `when this (aura|enchantment|artifact|equipment|vehicle|planeswalker|permanent) enters` — not just `this creature enters` and `__SELF__ enters`.

- **missing**: `effect.draws_or_discards`
  - **What's wrong:** Card literally draws a card on LTB pay-to-trigger but `draws_or_discards` didn't fire.
  - **Evidence vs reality:** literal "scry 1, then draw a card".
  - **Suggested fix:** verify the `draws_or_discards` regex catches `draw a card` cleanly (not just `draw cards` / `draw N cards`). May be a simple anchor gap.

- **false-positive** (borderline / pattern-level): `condition.cares_subtype.aura`
  - **What's wrong:** Evidence is self-reference ("this Aura"), not Aura-tribal payoff. The rule fires on any card mentioning "Aura", which sweeps in self-referential Auras. Likely produces spurious graph edges to Aura-tribal anthems.
  - **Evidence vs reality:** the only "aura" mentions are `this Aura enters` and `this Aura is put into a graveyard` — both self-references, not external Aura references.
  - **Suggested fix:** narrow `cares_subtype.aura` (and likely all `cares_subtype.*` rules) to exclude `this Aura` / `this [SUBTYPE]` self-references — or scope to the card not being of that subtype itself. Same pattern likely applies to `cares_subtype.role`, `cares_subtype.equipment`, etc.

---

## Blossoming Tortoise  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Creature — Turtle
**Mana cost:** {2}{G}{G}

**Oracle text:**

```
Whenever this creature enters or attacks, mill three cards, then return a land card from your graveyard to the battlefield tapped.
Activated abilities of lands you control cost {1} less to activate.
Land creatures you control get +1/+1.
```

**Current tags:** `condition.cares_activated_abilities`, `effect.cost_reduction`, `effect.grants_stat_buff`, `effect.mill`, `effect.reanimate`, `trigger.attack_or_block`, `trigger.self_etb`

### Issues

- **missing**: no `condition.cares_lands` / `condition.cares_land_creatures` tag exists
  - **What's wrong:** This card's whole identity is "lands matter" — it reanimates lands, reduces land activated abilities, and buffs land creatures (manlands). With no `cares_lands` tag, it can't graph-edge into manland decks, landfall payoffs, or "lands in graveyard" archetypes (Crawling Barrens, Mishra's Foundry, etc.).
  - **Evidence vs reality:** literal "return a **land card** from your graveyard", "Activated abilities of **lands** you control", "**Land creatures** you control get +1/+1" — three separate land-payoff references in one card.
  - **Suggested fix:** coverage gap — author `condition.cares_lands` (broad — anchors on `lands? you control`, `land card`, `each land`) and possibly `condition.cares_manlands` (narrow — `land creatures`). Pairs with `effect.is_manland`, landfall triggers, and the ramp/lands-matter graph cluster.

---

## Boundary Lands Ranger  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Creature — Human Ranger
**Mana cost:** {1}{R}

**Oracle text:**

```
At the beginning of combat on your turn, if you control a creature with power 4 or greater, you may discard a card. If you do, draw a card.
```

**Current tags:** `effect.draws_or_discards`

### Issues

- **missing**: no `condition.cares_high_power` / `condition.cares_power_4_plus` tag exists
  - **What's wrong:** "Power 4 or greater" is a discrete archetype gate (FDN Big Score red, Gruul stompy, OTJ Outlaw checks). Currently zero catalog coverage. Without it, this card has nothing to pair against on the condition side.
  - **Evidence vs reality:** literal "if you control a creature with power 4 or greater".
  - **Suggested fix:** coverage gap — author `condition.cares_high_power`. Anchors on `power [4-9] or greater`, `power [4-9]+ or more`, `with the greatest power`. Pairs with `effect.grants_stat_buff` (anthems), `effect.plus_one_counter` (counter payoffs), `effect.create_creature_token` with power 4+ tokens.
- (Beginning-of-combat trigger is a known catalog gap — not relitigated here.)

---

## Bramble Familiar // Fetch Quest  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Creature — Elemental Raccoon // Sorcery — Adventure
**Mana cost:** {1}{G} // {5}{G}{G}

**Oracle text:**

```
{T}: Add {G}.
{1}{G}, {T}, Discard a card: Return this creature to its owner's hand.

Mill seven cards. Then put a creature, enchantment, or land card from among the milled cards onto the battlefield.
```

**Current tags:** `effect.add_mana`, `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.draws_or_discards`, `effect.has_activated_ability`, `effect.mill`, `effect.ramp_nonland`

### Issues

- **missing**: `effect.reanimate`
  - **What's wrong:** Adventure half is a self-mill + put-onto-battlefield (graveyard → battlefield) — that's textbook reanimation. Same shape as Beluna Grandsquall's adventure side (logged separately as `return_from_graveyard_to_hand` miss). Together these are a recurring "mill N, then put a [type] card from among the milled cards onto the battlefield/into hand" pattern that the recursion rules don't catch.
  - **Evidence vs reality:** literal "put a creature, enchantment, or land card from among the milled cards onto the battlefield" — cards are in graveyard at that point.
  - **Suggested fix:** broaden `effect.reanimate` regex anchor to include `from among (the|those) (milled|exiled) cards .* onto the battlefield`. Same broadening should apply to `effect.return_from_graveyard_to_hand` for the hand variant.

- **missing** (borderline): `effect.bounce_creature` (self-targeted)
  - **What's wrong:** "Return this creature to its owner's hand" is a self-bounce as part of an activated ability cost-payoff loop. Whether self-bounce should tag as `bounce_creature` is a design question — but currently the rule is silent on it. Some Standard cards (Mistmeadow Witch, Ephemerate-blink targets) benefit from being indexed as bounce.
  - **Evidence vs reality:** literal "Return this creature to its owner's hand".
  - **Suggested fix:** decide whether self-bounce belongs in `effect.bounce_creature` or a new `effect.self_bounce`. If the latter, the regex anchor would be `return (this|__SELF__) (creature|permanent) to its owner's hand`. Useful for flicker/ETB engines.

---

## Brave the Wilds  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Sorcery
**Mana cost:** {G}

**Oracle text:**

```
Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)
If this spell was bargained, target land you control becomes a 3/3 Elemental creature with haste that's still a land.
Search your library for a basic land card, reveal it, put it into your hand, then shuffle.
```

**Current tags:** `condition.bargain`, `condition.cares_tribe.elemental`, `effect.cast_noncreature_spell`, `effect.is_instant_or_sorcery`

### Issues

- **missing**: no `effect.tutors_land` / `effect.tutors_basic_land` tag exists
  - **What's wrong:** Catalog has `effect.tutors_creature`, `effect.tutor_any`, and `effect.tutors_subtype.*` for many subtypes but no land tutor. Basic-land-to-hand is a distinct ramp family (Cultivate, Lay of the Land, Brave the Wilds, Reclaim the Wastes) that doesn't fire `effect.ramp_nonland` because it goes to hand, not play.
  - **Evidence vs reality:** literal "Search your library for a **basic land card**, reveal it, put it into your hand".
  - **Suggested fix:** coverage gap — author `effect.tutors_basic_land` (anchors on `search your library for a (basic )?land card`). Probably worth splitting `_to_hand` vs `_to_play` since Cultivate / Rampant Growth land-to-play is already partially covered by `ramp_nonland`.

- **missing**: no `effect.animate_land` tag exists
  - **What's wrong:** "Target land becomes a 3/3 Elemental creature with haste that's still a land" is the land-animation family (Living Lands, Awaken, Brave the Wilds, Nissa, Worldwaker). Distinct from `effect.is_manland` (intrinsic) — this animates someone else's land. No catalog coverage.
  - **Evidence vs reality:** literal "target land you control becomes a 3/3 Elemental creature with haste that's still a land".
  - **Suggested fix:** coverage gap — author `effect.animate_land`. Pairs with `condition.cares_lands` (suggested above) and `effect.is_manland`. Small but iconic family.

- **false-positive** (borderline): `condition.cares_tribe.elemental`
  - **What's wrong:** Evidence "elemental" is the type of the *created* token (animated land), not an external Elemental-tribal reference. Same pattern as the `cares_subtype.aura` self-reference issue on Bitter Chill — `cares_tribe.*` rules fire on type names appearing as token types, which sweeps in spurious tribal edges.
  - **Evidence vs reality:** the only "elemental" mention is "becomes a 3/3 **Elemental** creature" — the type of the animated land token, not a creature you're caring about as a tribal payoff.
  - **Suggested fix:** narrow `cares_tribe.*` regex anchors to exclude `becomes (a|an) [N/N ]?[TRIBE] (creature|token)` and `create (a|an) [TRIBE] (creature )?token` framings. Same pattern across all tribal rules.

---

## Callous Sell-Sword // Burn Together  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Creature — Human Soldier // Sorcery — Adventure
**Mana cost:** {1}{B} // {R}

**Oracle text:**

```
This creature enters with a +1/+1 counter on it for each creature that died under your control this turn.

Target creature you control deals damage equal to its power to any other target. Then sacrifice it.
```

**Current tags:** `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.plus_one_counter`

### Issues

- **missing**: `effect.deals_damage`
  - **What's wrong:** Adventure half is a fling-style "deals damage equal to its power to any other target" — textbook damage effect. Both halves of an Adventure should be tagged; here the back face is invisible to the rules.
  - **Evidence vs reality:** literal "Target creature you control deals damage equal to its power to any other target".
  - **Suggested fix:** verify `effect.deals_damage` regex anchors on `deals damage` (it should — Magma Spray, Lightning Strike all fire it). May be an adventure-face indexing issue: the rule isn't seeing the back face text. Worth checking the multi-face concatenation path.

- **missing**: `effect.sacrifice_creature`
  - **What's wrong:** "Then sacrifice it" after a target-creature damage effect is the classic Fling/Burn Together sacrifice-as-effect (not a cost). Rule should fire.
  - **Evidence vs reality:** literal "Then sacrifice it" where "it" refers to "Target creature you control" earlier in the same sentence.
  - **Suggested fix:** verify `effect.sacrifice_creature` anchors on `sacrifice (it|that creature|the creature)` not just `sacrifice a creature`. Pronoun back-reference is the failure mode.

- **missing**: no `condition.cares_creatures_died_this_turn` (morbid scaling) tag exists
  - **What's wrong:** "For each creature that died under your control this turn" is a discrete scaling pattern (morbid, the Aftermath dies-count, Mortician Beetle, Grim Lavamancer). No catalog coverage. Distinct from `trigger.creature_dies` (which triggers on the death) and `condition.cares_graveyard` (which counts graveyard contents).
  - **Evidence vs reality:** literal "for each creature that died under your control this turn".
  - **Suggested fix:** coverage gap — author `condition.cares_creatures_died_this_turn`. Anchors on `creatures? (that |you control )?died (under your control )?this turn`, `for each creature that died`. Pairs with `effect.sacrifice_creature`, `effect.create_creature_token` sac-fodder, aristocrats strategies.

---

## Candy Trail  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Artifact — Food Clue
**Mana cost:** {1}

**Oracle text:**

```
When this artifact enters, scry 2.
{2}, {T}, Sacrifice this artifact: You gain 3 life and draw a card.
```

**Current tags:** `effect.sacrifice_artifact`, `effect.scry`, `trigger.self_etb`

### Issues

- **missing**: `effect.life_changed`
  - **What's wrong:** "You gain 3 life" is the canonical life-gain phrase. Rule didn't fire.
  - **Evidence vs reality:** literal "You gain 3 life".
  - **Suggested fix:** verify `effect.life_changed` regex anchors on `you gain \d+ life`. Likely a simple anchor miss. Pairs the card with `cares_lifegain` payoffs.

- **missing**: `effect.draws_or_discards`
  - **What's wrong:** "draw a card" on a sac-outlet artifact, but the rule doesn't fire. Same shape as Bitter Chill miss (logged separately) — `draws_or_discards` is missing simple "draw a card" matches.
  - **Evidence vs reality:** literal "and draw a card".
  - **Suggested fix:** verify `effect.draws_or_discards` regex matches `draw a card` (singular, not requiring digit). This is now a confirmed recurring pattern — log under the rule, not per card.

- **note** (no missing tag, but worth flagging): the card has both Food and Clue subtypes but the catalog has only `effect.create_food` / `effect.create_clue` (creation axis), not "is food" / "is clue" condition tags. Food/Clue subtypes are common in Standard (Eldraine ELD/WOE, MKM) — small coverage gap if grouping cards by Food/Clue archetype matters.

---

## Charging Hooligan  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Creature — Human Peasant
**Mana cost:** {3}{R}

**Oracle text:**

```
Whenever this creature attacks, it gets +1/+0 until end of turn for each attacking creature. If a Rat is attacking, this creature gains trample until end of turn.
```

**Current tags:** `effect.grants_stat_buff`, `effect.has_trample`, `trigger.attack_or_block`

### Issues

- **false-positive**: `effect.has_trample`
  - **What's wrong:** Recurring "keyword-grant leaking into `effect.has_<keyword>`" pattern — but here it's a CONDITIONAL SELF-GRANT, not a static keyword. The card does not print trample on its keyword line; it temporarily gains trample only if a Rat is attacking. Tagging it `has_trample` over-claims and produces wrong graph edges to "creatures with trample" payoffs.
  - **Evidence vs reality:** evidence was `"trample"` but the surrounding clause is "this creature **gains trample** until end of turn" inside a Rat-tribal conditional.
  - **Suggested fix:** narrow `effect.has_trample` to require trample as a keyword-line (post-normalization, on its own line OR adjacent to other keywords), excluding `gains? trample` and `have trample` grant frames. Same fix should apply to all `has_<keyword>` rules per recurring-patterns note.

- **missing**: no `condition.cares_tribe.rat` tag exists
  - **What's wrong:** "If a Rat is attacking" is a Rat-tribal reference. Catalog has tribal tags for Knight/Goblin/Faerie/etc. but no Rat. The Rat archetype is real in Standard (MKM, OTJ, DSK) and has at least a handful of payoffs.
  - **Evidence vs reality:** literal "If a Rat is attacking".
  - **Suggested fix:** coverage gap — add Rat to the `THEME_TRIBES` list so `condition.cares_tribe.rat` is parametrically generated.

---

## Cooped Up  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Enchantment — Aura
**Mana cost:** {1}{W}

**Oracle text:**

```
Enchant creature
Enchanted creature can't attack or block.
{2}{W}: Exile enchanted creature.
```

**Current tags:** (none)

### Issues

- **missing**: `effect.exile_creature`
  - **What's wrong:** "{2}{W}: Exile enchanted creature" — a textbook activated exile-removal effect, but the rule didn't fire. Probable cause: rule anchors on `exile target creature` and misses Aura-frame `exile enchanted creature`.
  - **Evidence vs reality:** literal "Exile enchanted creature".
  - **Suggested fix:** broaden `effect.exile_creature` to match `exile (enchanted|equipped) creature` (and similar attached-creature framings on Auras/Equipment). Same broadening for `destroy_creature` if it has the same anchor.

- **missing**: no `effect.cant_attack_or_block` / `effect.pacify` / `effect.lockdown` tag exists
  - **What's wrong:** "Enchanted creature can't attack or block" is the Pacifism family (Cooped Up, Pacifism, Arrest, Imprisoned in the Moon-ish effects). Distinct from `effect.tap` (one-shot) and `effect.bounce_creature` (returns). Currently zero catalog coverage despite being one of W/U's primary removal-replacement mechanics.
  - **Evidence vs reality:** literal "Enchanted creature can't attack or block".
  - **Suggested fix:** coverage gap — author `effect.pacify` (or `effect.cant_attack_or_block`). Anchors on `can't attack( or block)?`, `enchanted creature can't (attack|block|cast|use)`. Pair with `condition.cares_subtype.aura` and white control archetypes.

- **note**: card got ZERO tags. Even the activated-ability indicator and Aura subtype-line didn't produce a `has_activated_ability` tag (rule is creature-scoped, intentional). A vanilla-tagged Aura should still get `condition.cares_subtype.aura` only if it self-references "Aura" — Cooped Up does not, so the absence is consistent with the prior Bitter Chill discussion (where self-reference was flagged as a borderline FP). Worth confirming this is the intended behavior: zero-tag Auras hurt graph connectivity.

---

## Devouring Sugarmaw // Have for Dinner  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->

**Type:** Creature — Horror // Instant — Adventure
**Mana cost:** {2}{B}{B} // {1}{W}

**Oracle text:**

```
Menace, trample
At the beginning of your upkeep, you may sacrifice an artifact, enchantment, or token. If you don't, tap this creature.

Create a 1/1 white Human creature token and a Food token. (Then exile this card. You may cast the creature later from exile.)
```

**Current tags:** `condition.cares_tribe.human`, `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.create_creature_token`, `effect.create_food`, `effect.create_token`, `effect.has_evasion_intrinsic`, `effect.has_trample`, `effect.sacrifice_artifact`, `effect.tap`

### Issues

- **false-positive**: `condition.cares_tribe.human`
  - **What's wrong:** Recurring `cares_tribe.X` firing on token-type framing (same as Brave the Wilds with Elemental). "1/1 white Human creature token" names the token's type — it's the type the card *creates*, not a Human-tribal payoff condition. Tagging this `cares_tribe.human` sweeps the card into Human-tribal graph edges (anthems, lords) where it shouldn't appear.
  - **Evidence vs reality:** the only "human" mention is "Create a 1/1 white **Human** creature token".
  - **Suggested fix:** narrow `condition.cares_tribe.*` to exclude `create a [N/N] [color] [TRIBE] (creature )?token` and similar token-creation framings. Likely a single regex anchor change parametrically applied to all `THEME_TRIBES`.

- **false-positive**: `effect.tap`
  - **What's wrong:** Rule description says "Taps a target permanent (soft control / removal effect)" — but here "tap this creature" is a SELF-tap drawback if you don't sacrifice. Not removal, not control — it's the cost of skipping an upkeep tax. Wrong axis.
  - **Evidence vs reality:** evidence "tap this creature" — but context is "If you don't [sacrifice], tap this creature" inside an upkeep trigger, not a target-permanent removal.
  - **Suggested fix:** narrow `effect.tap` to require target-permanent framing (`tap target (creature|permanent|artifact|land)`) and exclude self-targeting (`tap this (creature|permanent)`, `tap __SELF__`). Also exclude phrases inside cost/drawback clauses, though those are harder to detect.

- **missing**: `effect.sacrifice_enchantment`
  - **What's wrong:** "you may sacrifice an artifact, enchantment, or token" — `sacrifice_artifact` fired but `sacrifice_enchantment` did not. The rule description explicitly says it "Includes broad 'sacrifice a permanent' phrasing" and "an enchantment" in a multi-type sac list, but the rule may anchor on `sacrifice (a |an )?enchantment` specifically and miss the "or enchantment" middle position.
  - **Evidence vs reality:** literal "sacrifice an artifact, enchantment, or token".
  - **Suggested fix:** verify `sacrifice_enchantment` anchor accepts comma-separated multi-type lists (`sacrifice .*,? enchantment,? .*`). Same pattern for the artifact-listed-with-enchantment-or-token Bargain phrasing.

---

## Armored Kincaller  <!-- audited 2026-05-25, ruleVersion v0.12.6; resolved v0.12.7 -->

**Type:** Creature — Dinosaur
**Mana cost:** {2}{G}

**Oracle text:**

```
When this creature enters, you may reveal a Dinosaur card from your hand. If you do or if you control another Dinosaur, you gain 3 life.
```

**Current tags:** `effect.life_changed`, `trigger.self_etb`

### Issues

- **missing**: no `condition.cares_tribe.dinosaur` exists
  - **What's wrong:** Card explicitly references Dinosaur cards in hand and Dinosaurs you control — a tribal payoff. THEME_TRIBES in `pipeline/themes.ts` includes dwarf/elemental/elf/faerie/goblin/human/knight/merfolk/rat/vampire/wizard/zombie but omits Dinosaur. Dinosaur is a flagship LCI Standard tribe (Bonehoard Dracosaur, Cavern of Souls reprint targets, etc.).
  - **Evidence vs reality:** card has "reveal a Dinosaur card from your hand" and "if you control another Dinosaur" — both classic tribal payoff frames.
  - **Suggested fix:** add `Dinosaur` to THEME_TRIBES in `pipeline/themes.ts`. The parametric rule will then auto-generate `condition.cares_tribe.dinosaur` (and `effect.tutors_subtype.dinosaur` if applicable).

**Resolution (v0.12.7):** `dinosaur` added to `THEME_TRIBES`; `condition.cares_tribe.dinosaur` now fires on this card.

---

## Belligerent Yearling  <!-- audited 2026-05-25, ruleVersion v0.12.6; resolved v0.12.7 -->

**Type:** Creature — Dinosaur
**Mana cost:** {1}{R}

**Oracle text:**

```
Trample
Whenever another Dinosaur you control enters, you may have this creature's base power become equal to that creature's power until end of turn.
```

**Current tags:** `effect.has_trample`, `trigger.another_creature_etb`

### Issues

- **missing**: `condition.cares_tribe.dinosaur` — recurring tribe gap, see Armored Kincaller entry above

**Resolution (v0.12.7):** `dinosaur` added to `THEME_TRIBES`; `condition.cares_tribe.dinosaur` now fires on this card.

---

## Archon's Glory  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.8: `effect.has_lifelink` was already fixed in a prior pass by switching to intrinsic-only Scryfall keyword check; grant-clause "gains lifelink" no longer matches. -->

**Type:** Instant
**Mana cost:** {W}

**Oracle text:**

```
Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)
Target creature gets +2/+2 until end of turn. If this spell was bargained, that creature also gains flying and lifelink until end of turn.
```

**Current tags:** `condition.bargain`, `effect.cast_noncreature_spell`, `effect.grants_evasion`, `effect.grants_lifelink`, `effect.grants_stat_buff`, `effect.is_instant_or_sorcery`

### Issues

- **false-positive**: `effect.has_lifelink`
  - **What's wrong:** Archon's Glory is an Instant — it cannot itself "have" lifelink. It temporarily grants lifelink to a target creature.
  - **Evidence vs reality:** evidence was `"lifelink"`, drawn from `"that creature also gains flying and lifelink until end of turn"` — a grant clause, not a self-keyword. (`grants_evasion` already fires on the flying half via the right axis; this is the symmetric miss for lifelink.)
  - **Suggested fix:** narrow `has_lifelink` to require either a standalone keyword line, "this creature has lifelink", or to refuse matching when the matched span sits inside a "gains/gain ... until end of turn" or "target creature gains" grant frame. Mirror whatever fix is applied to `has_trample` (Agatha entry above) — same pattern, different keyword.

---

## Charging Hooligan  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.8: `effect.has_trample` was already fixed in a prior pass by switching to intrinsic-only Scryfall keyword check; conditional self-grant "gains trample until end of turn" no longer matches. -->

**Type:** Creature — Human Peasant
**Mana cost:** {3}{R}

**Oracle text:**

```
Whenever this creature attacks, it gets +1/+0 until end of turn for each attacking creature. If a Rat is attacking, this creature gains trample until end of turn.
```

**Current tags:** `condition.cares_tribe.rat`, `effect.grants_stat_buff`, `effect.grants_trample`, `trigger.attack_or_block`

### Issues

- **false-positive**: `effect.has_trample`
  - **What's wrong:** Recurring "keyword-grant leaking into `effect.has_<keyword>`" pattern — but here it's a CONDITIONAL SELF-GRANT, not a static keyword. The card does not print trample on its keyword line; it temporarily gains trample only if a Rat is attacking. Tagging it `has_trample` over-claims and produces wrong graph edges to "creatures with trample" payoffs.
  - **Evidence vs reality:** evidence was `"trample"` but the surrounding clause is "this creature **gains trample** until end of turn" inside a Rat-tribal conditional.
  - **Suggested fix:** narrow `effect.has_trample` to require trample as a keyword-line (post-normalization, on its own line OR adjacent to other keywords), excluding `gains? trample` and `have trample` grant frames. Same fix should apply to all `has_<keyword>` rules per recurring-patterns note.

---

## Into the Fae Court  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.8: `condition.cares_evasion` now strips token-creation grant clauses and block-restriction clauses ("can block only creatures with flying") before pattern-matching. -->

**Type:** Sorcery
**Mana cost:** {3}{U}{U}

**Oracle text:**

```
Draw three cards. Create a 1/1 blue Faerie creature token with flying and "This token can block only creatures with flying."
```

**Current tags:** `effect.cast_noncreature_spell`, `effect.create_creature_token`, `effect.create_token`, `effect.draws_or_discards`, `effect.grants_evasion`, `effect.is_instant_or_sorcery`

### Issues

- **false-positive**: `condition.cares_evasion`
  - **What's wrong:** The tag's description says "References creatures with flying, menace, or intimidate as a payoff group" — but this card's "creatures with flying" reference is inside the *token's* blocking-restriction clause ("This token can block only creatures with flying"). It's not a payoff group for the caster; it's a defensive restriction on the produced token.
  - **Evidence vs reality:** evidence was `"creatures with flying"`, but that substring sits inside a token's blocking restriction — not a "Whenever a creature with flying attacks" / "Creatures you control with flying get +X/+X" payoff pattern.
  - **Suggested fix:** narrow `condition.cares_evasion` to exclude matches inside token grant clauses, especially blocking restrictions (`can(?:'t| only) block`).

---

## Abuelo, Ancestral Echo  <!-- audited 2026-05-25, ruleVersion v0.12.6 -->
<!-- Resolved in RULE_VERSION v0.12.8: `effect.exile_creature` and `effect.exile_artifact` now skip matches followed by a "Return it/them/that creature/target ... to the battlefield" flicker tail; `effect.bounce_creature` / `effect.bounce_artifact` already correctly cover the flicker semantics. -->

**Type:** Legendary Creature — Spirit
**Mana cost:** {1}{W}{U}

**Oracle text:**

```
Flying, ward {2}
{1}{W}{U}: Exile another target creature or artifact you control. Return it to the battlefield under its owner's control at the beginning of the next end step.
```

**Current tags:** `condition.cares_artifacts`, `effect.bounce_artifact`, `effect.bounce_creature`, `effect.has_activated_ability`, `effect.has_evasion_intrinsic`

### Issues

- **false-positive**: `effect.exile_creature`
  - **What's wrong:** The "exile" is part of a flicker (exile-and-return at next end step), not removal. `bounce_creature` already covers this case per its tagDef.
  - **Evidence vs reality:** evidence was `"exile another target creature"`, but the very next sentence says "Return it to the battlefield ... at the beginning of the next end step." The exile_creature tagDef is for removal; flicker is a separate axis.
  - **Suggested fix:** narrow exile_creature regex to exclude the "exile ... Return it to the battlefield" flicker frame (lookahead for "Return it" / "return them" in the next clause).
- **false-positive**: `effect.exile_artifact`
  - **What's wrong:** Same as above — flicker, not removal.
  - **Evidence vs reality:** evidence was `"exile another target creature or artifact"`. Flicker covered by `bounce_artifact`.
  - **Suggested fix:** mirror the flicker exclusion in exile_artifact regex.
