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

---

## Agatha of the Vile Cauldron  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- FP bullet(s) resolved in v0.12.8; missing bullets remain for Phase 3+ -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Legendary Creature — Human Warlock
**Mana cost:** {R}{G}

**Oracle text:**

```
Activated abilities of creatures you control cost {X} less to activate, where X is Agatha's power. This effect can't reduce the mana in that cost to less than one mana.
{4}{R}{G}: Other creatures you control get +1/+1 and gain trample and haste until end of turn.
```

**Current tags:** `condition.cares_activated_abilities`, `effect.cost_reduction`, `effect.grants_haste`, `effect.grants_stat_buff`, `effect.grants_trample`, `effect.has_activated_ability`

### Issues

- **missing**: `effect.grants_evasion` (sort of) / no `grants_trample` or `grants_haste` tag exists
  - **What's wrong:** Card grants trample + haste to other creatures, but the catalog has no `effect.grants_trample` / `effect.grants_haste`. `effect.grants_evasion` is flying/menace/intimidate only, so it doesn't cover this either.
  - **Evidence vs reality:** `"gain trample and haste until end of turn"` — real anthem-style keyword-grant effect that the graph currently can't represent beyond the +1/+1 piece.
  - **Suggested fix:** consider authoring `effect.grants_keyword_combat` (or split per keyword) so synergies like "haste enablers" / "trample enablers" are discoverable. Coverage gap, not a same-card narrowing.

---

## Agatha's Soul Cauldron  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Legendary Artifact
**Mana cost:** {2}

**Oracle text:**

```
You may spend mana as though it were mana of any color to activate abilities of creatures you control.
Creatures you control with +1/+1 counters on them have all activated abilities of all creature cards exiled with Agatha's Soul Cauldron.
{T}: Exile target card from a graveyard. When a creature card is exiled this way, put a +1/+1 counter on target creature you control.
```

**Current tags:** `condition.cares_activated_abilities`, `condition.cares_plus_one_counter`, `effect.counter_modified`, `effect.exile_from_graveyard`, `effect.has_activated_ability`, `effect.plus_one_counter`, `trigger.creature_leaves_graveyard`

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
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Elemental // Sorcery — Adventure
**Mana cost:** {1}{U} // {2}{U}

**Oracle text:**

```
Whenever you cast your first instant or sorcery spell each turn, this creature gets +2/+0 until end of turn.

Put target instant or sorcery card from your graveyard on top of your library. (Then exile this card. You may cast the creature later from exile.)
```

**Current tags:** `condition.cares_instant_sorcery_in_graveyard`, `condition.cares_noncreature_spell`, `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.grants_stat_buff`, `trigger.spell_cast`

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

## Ashiok's Reaper  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Nightmare
**Mana cost:** {3}{B}

**Oracle text:**

```
Whenever an enchantment you control is put into a graveyard from the battlefield, draw a card.
```

**Current tags:** `condition.cares_enchantments`, `effect.draws_or_discards`, `trigger.enchantment_leaves_battlefield`

### Issues

- **missing**: `trigger.enchantment_leaves_battlefield`
  - **What's wrong:** Card's whole ability is a textbook enchantment-leaves-battlefield trigger ("Whenever an enchantment you control is put into a graveyard from the battlefield"), but the tag did not fire.
  - **Evidence vs reality:** "put into a graveyard from the battlefield" is the canonical RAW phrasing for a destroy/sac trigger. The tag description explicitly says "covers destroy, exile, bounce, sacrifice." Rule likely only matches "leaves the battlefield" / "dies" wording and misses the "put into a graveyard from the battlefield" phrasing.
  - **Suggested fix:** broaden `enchantment_leaves_battlefield` regex to also match `enchantment .* (?:is|are) put into (?:a|its owner's) graveyard from the battlefield`. Mirror fix likely needed for `artifact_leaves_battlefield`, `creature_leaves_battlefield`, `land_leaves_battlefield`, `planeswalker_leaves_battlefield`.

---

## Back for Seconds  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Sorcery
**Mana cost:** {2}{B}

**Oracle text:**

```
Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)
Return up to two target creature cards from your graveyard to your hand. If this spell was bargained, you may put one of those cards with mana value 4 or less onto the battlefield instead of putting it into your hand.
```

**Current tags:** `condition.bargain`, `condition.cares_low_mana_value`, `effect.cast_noncreature_spell`, `effect.is_instant_or_sorcery`, `effect.reanimate`, `effect.return_from_graveyard_to_hand`

### Issues

- **missing**: `effect.reanimate`
  - **What's wrong:** Card has a conditional reanimation mode — "put one of those cards [from your graveyard] ... onto the battlefield instead" — but only the `return_to_hand` half got tagged.
  - **Evidence vs reality:** literal "put one of those cards with mana value 4 or less onto the battlefield" sourced from graveyard cards. That's textbook reanimation.
  - **Suggested fix:** broaden `effect.reanimate` regex to catch the "you may put ... onto the battlefield instead of putting it into your hand" frame (modal reanimation following a return-to-hand clause). Common in Bargain spells.

---

## Beanstalk Wurm // Plant Beans  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Plant Wurm // Sorcery — Adventure
**Mana cost:** {4}{G} // {1}{G}

**Oracle text:**

```
Reach

You may play an additional land this turn. (Then exile this card. You may cast the creature later from exile.)
```

**Current tags:** `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.has_reach`, `effect.play_extra_land`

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
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Sorcery
**Mana cost:** {1}{B}{B}{B}

**Oracle text:**

```
Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)
Search your library for a card, exile it face down, then shuffle. If this spell was bargained, you may cast the exiled card without paying its mana cost if that spell's mana value is 4 or less. Put the exiled card into your hand if it wasn't cast this way.
```

**Current tags:** `condition.bargain`, `effect.cast_for_free`, `effect.cast_noncreature_spell`, `effect.is_instant_or_sorcery`, `effect.tutor_any`

### Issues

- **missing**: no `effect.cast_for_free` / `effect.cast_without_paying_mana` tag exists
  - **What's wrong:** "Cast without paying its mana cost" is a small but distinct family (Beseech the Mirror, Cosmic Intervention, cascade-adjacent effects, free-spell payoffs). Currently no catalog tag — pairs naturally with `condition.cares_high_mana_value` (free-casting a 4+ MV spell) and `effect.tutor_any` (tutor-and-cast combo).
  - **Evidence vs reality:** literal "you may cast the exiled card without paying its mana cost" — a Bargain-gated free cast at MV 4 or less.
  - **Suggested fix:** coverage gap — author `effect.cast_for_free`. Anchors on `cast .* without paying (its|the) mana cost`. Small family but iconic (cascade was last v0.7 family) and a real combo trigger for goldfish-style decks.

---

## Bitter Chill  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- FP bullet(s) resolved in v0.12.8; missing bullets remain for Phase 3+ -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Enchantment — Aura
**Mana cost:** {1}{U}

**Oracle text:**

```
Enchant creature
When this Aura enters, tap enchanted creature.
Enchanted creature doesn't untap during its controller's untap step.
When this Aura is put into a graveyard from the battlefield, you may pay {1}. If you do, scry 1, then draw a card.
```

**Current tags:** `effect.draws_or_discards`, `effect.scry`, `effect.tap`, `trigger.enchantment_leaves_battlefield`, `trigger.self_etb`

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

---

## Blossoming Tortoise  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Turtle
**Mana cost:** {2}{G}{G}

**Oracle text:**

```
Whenever this creature enters or attacks, mill three cards, then return a land card from your graveyard to the battlefield tapped.
Activated abilities of lands you control cost {1} less to activate.
Land creatures you control get +1/+1.
```

**Current tags:** `condition.cares_activated_abilities`, `condition.cares_lands`, `effect.cost_reduction`, `effect.grants_stat_buff`, `effect.mill`, `effect.reanimate`, `trigger.another_creature_etb`, `trigger.attack_or_block`, `trigger.self_etb`

### Issues

- **missing**: no `condition.cares_lands` / `condition.cares_land_creatures` tag exists
  - **What's wrong:** This card's whole identity is "lands matter" — it reanimates lands, reduces land activated abilities, and buffs land creatures (manlands). With no `cares_lands` tag, it can't graph-edge into manland decks, landfall payoffs, or "lands in graveyard" archetypes (Crawling Barrens, Mishra's Foundry, etc.).
  - **Evidence vs reality:** literal "return a **land card** from your graveyard", "Activated abilities of **lands** you control", "**Land creatures** you control get +1/+1" — three separate land-payoff references in one card.
  - **Suggested fix:** coverage gap — author `condition.cares_lands` (broad — anchors on `lands? you control`, `land card`, `each land`) and possibly `condition.cares_manlands` (narrow — `land creatures`). Pairs with `effect.is_manland`, landfall triggers, and the ramp/lands-matter graph cluster.

---

## Boundary Lands Ranger  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Human Ranger
**Mana cost:** {1}{R}

**Oracle text:**

```
At the beginning of combat on your turn, if you control a creature with power 4 or greater, you may discard a card. If you do, draw a card.
```

**Current tags:** `condition.cares_high_power`, `effect.draws_or_discards`

### Issues

- **missing**: no `condition.cares_high_power` / `condition.cares_power_4_plus` tag exists
  - **What's wrong:** "Power 4 or greater" is a discrete archetype gate (FDN Big Score red, Gruul stompy, OTJ Outlaw checks). Currently zero catalog coverage. Without it, this card has nothing to pair against on the condition side.
  - **Evidence vs reality:** literal "if you control a creature with power 4 or greater".
  - **Suggested fix:** coverage gap — author `condition.cares_high_power`. Anchors on `power [4-9] or greater`, `power [4-9]+ or more`, `with the greatest power`. Pairs with `effect.grants_stat_buff` (anthems), `effect.plus_one_counter` (counter payoffs), `effect.create_creature_token` with power 4+ tokens.
- (Beginning-of-combat trigger is a known catalog gap — not relitigated here.)

---

## Brave the Wilds  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- FP bullet(s) resolved in v0.12.8; missing bullets remain for Phase 3+ -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Sorcery
**Mana cost:** {G}

**Oracle text:**

```
Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)
If this spell was bargained, target land you control becomes a 3/3 Elemental creature with haste that's still a land.
Search your library for a basic land card, reveal it, put it into your hand, then shuffle.
```

**Current tags:** `condition.bargain`, `condition.cares_lands`, `effect.animate_land`, `effect.cast_noncreature_spell`, `effect.is_instant_or_sorcery`, `effect.tutors_basic_land`

### Issues

- **missing**: no `effect.tutors_land` / `effect.tutors_basic_land` tag exists
  - **What's wrong:** Catalog has `effect.tutors_creature`, `effect.tutor_any`, and `effect.tutors_subtype.*` for many subtypes but no land tutor. Basic-land-to-hand is a distinct ramp family (Cultivate, Lay of the Land, Brave the Wilds, Reclaim the Wastes) that doesn't fire `effect.ramp_nonland` because it goes to hand, not play.
  - **Evidence vs reality:** literal "Search your library for a **basic land card**, reveal it, put it into your hand".
  - **Suggested fix:** coverage gap — author `effect.tutors_basic_land` (anchors on `search your library for a (basic )?land card`). Probably worth splitting `_to_hand` vs `_to_play` since Cultivate / Rampant Growth land-to-play is already partially covered by `ramp_nonland`.

- **missing**: no `effect.animate_land` tag exists
  - **What's wrong:** "Target land becomes a 3/3 Elemental creature with haste that's still a land" is the land-animation family (Living Lands, Awaken, Brave the Wilds, Nissa, Worldwaker). Distinct from `effect.is_manland` (intrinsic) — this animates someone else's land. No catalog coverage.
  - **Evidence vs reality:** literal "target land you control becomes a 3/3 Elemental creature with haste that's still a land".
  - **Suggested fix:** coverage gap — author `effect.animate_land`. Pairs with `condition.cares_lands` (suggested above) and `effect.is_manland`. Small but iconic family.

---

## Callous Sell-Sword // Burn Together  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->
<!-- v0.12.9 false-alarm audit: the `effect.deals_damage` bullet was reviewed and ruled mis-categorized. The card has `effect.causes_damage` (indirect damage via a targeted creature), which is the correct axis for "target creature you control deals damage equal to its power to any other target." `effect.deals_damage` is intentionally self-only. -->

**Type:** Creature — Human Soldier // Sorcery — Adventure
**Mana cost:** {1}{B} // {R}

**Oracle text:**

```
This creature enters with a +1/+1 counter on it for each creature that died under your control this turn.

Target creature you control deals damage equal to its power to any other target. Then sacrifice it.
```

**Current tags:** `condition.cares_creatures_died_this_turn`, `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.causes_damage`, `effect.counter_modified`, `effect.plus_one_counter`, `effect.sacrifice_creature`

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
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Artifact — Food Clue
**Mana cost:** {1}

**Oracle text:**

```
When this artifact enters, scry 2.
{2}, {T}, Sacrifice this artifact: You gain 3 life and draw a card.
```

**Current tags:** `effect.draws_or_discards`, `effect.has_activated_ability`, `effect.life_changed`, `effect.sacrifice_artifact`, `effect.scry`, `trigger.self_etb`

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

## Cooped Up  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Enchantment — Aura
**Mana cost:** {1}{W}

**Oracle text:**

```
Enchant creature
Enchanted creature can't attack or block.
{2}{W}: Exile enchanted creature.
```

**Current tags:** `effect.exile_creature`, `effect.has_activated_ability`, `effect.pacify`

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
<!-- FP bullet(s) resolved in v0.12.8; missing bullets remain for Phase 3+ -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Horror // Instant — Adventure
**Mana cost:** {2}{B}{B} // {1}{W}

**Oracle text:**

```
Menace, trample
At the beginning of your upkeep, you may sacrifice an artifact, enchantment, or token. If you don't, tap this creature.

Create a 1/1 white Human creature token and a Food token. (Then exile this card. You may cast the creature later from exile.)
```

**Current tags:** `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.create_creature_token`, `effect.create_food`, `effect.create_token`, `effect.has_evasion_intrinsic`, `effect.has_trample`, `effect.sacrifice_artifact`, `effect.sacrifice_enchantment`

### Issues

- **missing**: `effect.sacrifice_enchantment`
  - **What's wrong:** "you may sacrifice an artifact, enchantment, or token" — `sacrifice_artifact` fired but `sacrifice_enchantment` did not. The rule description explicitly says it "Includes broad 'sacrifice a permanent' phrasing" and "an enchantment" in a multi-type sac list, but the rule may anchor on `sacrifice (a |an )?enchantment` specifically and miss the "or enchantment" middle position.
  - **Evidence vs reality:** literal "sacrifice an artifact, enchantment, or token".
  - **Suggested fix:** verify `sacrifice_enchantment` anchor accepts comma-separated multi-type lists (`sacrifice .*,? enchantment,? .*`). Same pattern for the artifact-listed-with-enchantment-or-token Bargain phrasing.

---

## Frantic Firebolt  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Instant
**Mana cost:** {2}{R}

**Oracle text:**

```
Frantic Firebolt deals X damage to target creature, where X is 2 plus the number of cards in your graveyard that are instant cards, sorcery cards, and/or have an Adventure.
```

**Current tags:** `condition.adventure_matters`, `condition.cares_graveyard`, `condition.cares_instant_sorcery_in_graveyard`, `effect.cast_noncreature_spell`, `effect.deals_damage`, `effect.is_instant_or_sorcery`

### Issues

- **missing**: `condition.cares_instant_sorcery_in_graveyard`
  - **What's wrong:** X scales with "instant cards, sorcery cards" in graveyard — exact "Izzet spells-matter engine" axis the tag describes. Only the broader `cares_graveyard` fired; the more specific tag (which drives Izzet graph edges) is absent.
  - **Evidence vs reality:** literal "number of cards in your graveyard that are instant cards, sorcery cards".
  - **Suggested fix:** broaden `condition.cares_instant_sorcery_in_graveyard` anchor to match `(instant|sorcery) (card)?s? in (your |a )?graveyard` and the equivalent count-form `cards in (your )?graveyard that are instant`.

---

## Freeze in Place  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Sorcery
**Mana cost:** {1}{U}

**Oracle text:**

```
Tap target creature an opponent controls and put three stun counters on it. Scry 2. (If a permanent with a stun counter would become untapped, remove one from it instead.)
```

**Current tags:** `effect.cast_noncreature_spell`, `effect.counter_modified`, `effect.is_instant_or_sorcery`, `effect.scry`, `effect.tap`

### Issues

- **missing**: `effect.counter_modified`
  - **What's wrong:** "put three stun counters on it" places counters but `counter_modified` (the generic "places or removes counters" tag) didn't fire. Stun counters are a non-+1/+1 counter type the rule likely doesn't recognize.
  - **Evidence vs reality:** literal "put three stun counters on it".
  - **Suggested fix:** broaden `effect.counter_modified` anchor to recognize non-+1/+1 named counter types (`(stun|loyalty|charge|time|...) counter(s)?`) — or generalize to `put .* counter(s)? on`.

---

## Frolicking Familiar // Blow Off Steam  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Otter Wizard // Instant — Adventure
**Mana cost:** {2}{U} // {R}

**Oracle text:**

```
Flying
Whenever you cast an instant or sorcery spell, this creature gets +1/+1 until end of turn.

Blow Off Steam deals 1 damage to any target. (Then exile this card. You may cast the creature later from exile.)
```

**Current tags:** `condition.cares_noncreature_spell`, `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.deals_damage`, `effect.grants_stat_buff`, `effect.has_evasion_intrinsic`, `trigger.spell_cast`

### Issues

- **missing**: `effect.deals_damage`
  - **What's wrong:** Adventure face "Blow Off Steam deals 1 damage to any target" is a direct-damage burn effect. Tag didn't fire, likely because the rule anchors on `__SELF__ deals X damage` and the Adventure face uses the named-spell form "Blow Off Steam deals…" rather than the `~` self-reference (only the creature face becomes `__SELF__`).
  - **Evidence vs reality:** literal "Blow Off Steam deals 1 damage to any target" on the Adventure face.
  - **Suggested fix:** broaden `effect.deals_damage` to recognize multi-face cards where one face's card name (not `__SELF__`) is the damage source, or pre-normalize all face names to `__SELF__` before tagging.

---

## Gadwick's First Duel  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Enchantment — Saga
**Mana cost:** {1}{U}

**Oracle text:**

```
(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)
I — Create a Cursed Role token attached to up to one target creature. (If you control another Role on it, put that one into the graveyard. Enchanted creature is 1/1.)
II — Scry 2.
III — When you next cast an instant or sorcery spell with mana value 3 or less this turn, copy that spell. You may choose new targets for the copy.
```

**Current tags:** `condition.cares_low_mana_value`, `condition.cares_noncreature_spell`, `effect.copy_spell`, `effect.create_role`, `effect.create_token`, `effect.scry`

### Issues

- **missing**: `condition.cares_noncreature_spell`
  - **What's wrong:** Saga III triggers "When you next cast an instant or sorcery spell" — this is the canonical noncreature-spell payoff phrasing, but the condition didn't fire. Probably because the rule anchors on `whenever you cast` and misses `when you next cast`.
  - **Evidence vs reality:** literal "When you next cast an instant or sorcery spell".
  - **Suggested fix:** broaden `condition.cares_noncreature_spell` anchor to include `when (you next|the next time you) cast (an? )?(instant|sorcery)` — the "next-spell" framing is common on copy/buff payoffs.

---

## Galvanic Giant // Storm Reading  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Giant Wizard // Instant — Adventure
**Mana cost:** {3}{U} // {5}{U}{U}

**Oracle text:**

```
Whenever you cast a spell with mana value 5 or greater, tap target creature an opponent controls and put a stun counter on it.

Draw four cards, then discard two cards. (Then exile this card. You may cast the creature later from exile.)
```

**Current tags:** `condition.cares_high_mana_value`, `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.counter_modified`, `effect.draws_or_discards`, `effect.tap`, `trigger.spell_cast`

### Issues

- **missing**: `effect.counter_modified`
  - **What's wrong:** Same stun-counter blind spot as Freeze in Place. "put a stun counter on it" should match the generic counter_modified tag.
  - **Evidence vs reality:** literal "put a stun counter on it".
  - **Suggested fix:** see Freeze in Place — broaden `effect.counter_modified` to recognize named non-+1/+1 counter types.

---

## Gnawing Crescendo  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Instant
**Mana cost:** {2}{R}

**Oracle text:**

```
Creatures you control get +2/+0 until end of turn. Whenever a nontoken creature you control dies this turn, create a 1/1 black Rat creature token with "This token can't block."
```

**Current tags:** `effect.cast_noncreature_spell`, `effect.create_creature_token`, `effect.create_token`, `effect.grants_stat_buff`, `effect.is_instant_or_sorcery`, `trigger.creature_dies`

### Issues

- **missing**: `trigger.creature_dies`
  - **What's wrong:** Spell creates a delayed creature-dies trigger ("Whenever a nontoken creature you control dies this turn, create…"). Tag describes "has an ability that triggers when a creature dies" — the spell HAS such an ability for the turn. Probable cause: rule scoped to permanents and skips instants/sorceries.
  - **Evidence vs reality:** literal "Whenever a nontoken creature you control dies this turn".
  - **Suggested fix:** broaden `trigger.creature_dies` to also tag instants/sorceries with delayed `whenever .* (creature|nontoken creature) .* dies (this turn)?` triggers. Same pattern likely applies to other `trigger.*` rules vs. instant/sorcery-based delayed triggers.

---

## Greta, Sweettooth Scourge  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Legendary Creature — Human Warrior
**Mana cost:** {1}{B}{G}

**Oracle text:**

```
When Greta enters, create a Food token. (It's an artifact with "{2}, {T}, Sacrifice this token: You gain 3 life.")
{G}, Sacrifice a Food: Put a +1/+1 counter on target creature. Activate only as a sorcery.
{1}{B}, Sacrifice a Food: You draw a card and you lose 1 life.
```

**Current tags:** `effect.counter_modified`, `effect.create_food`, `effect.create_token`, `effect.draws_or_discards`, `effect.has_activated_ability`, `effect.life_changed`, `effect.plus_one_counter`, `effect.sacrifice_artifact`, `trigger.self_etb`

### Issues

- **missing**: `trigger.self_etb`
  - **What's wrong:** "When Greta enters, create a Food token" — textbook self-ETB trigger. After name normalization "Greta" becomes `__SELF__`, so the rule should fire. Probable cause: the rule expects "this creature enters" / "when __SELF__ enters" and misses the bare `when __SELF__ enters,` (no "creature"/"this" before).
  - **Evidence vs reality:** literal "When Greta enters," → normalized "when __SELF__ enters,".
  - **Suggested fix:** broaden `trigger.self_etb` anchor to allow `when __SELF__ enters` with no preceding "this (creature|artifact|enchantment|…)" qualifier.

- **missing**: `effect.sacrifice_artifact`
  - **What's wrong:** "Sacrifice a Food" twice in costs. Food is an artifact subtype, so sacrificing a Food IS sacrificing an artifact. Tag description explicitly covers "sacrifice a permanent" broad phrasing but apparently not subtype-named sacrifice. Same axis miss likely affects Treasure/Clue sacrifice.
  - **Evidence vs reality:** literal "Sacrifice a Food" (×2).
  - **Suggested fix:** broaden `effect.sacrifice_artifact` to recognize artifact-subtype sacrifice (`sacrifice an? (food|treasure|clue|equipment|vehicle|blood|map|powerstone)`). Parametric extension also useful for `effect.sacrifice_enchantment` (Aura, Saga, Class, Curse, Role) and `effect.sacrifice_creature` (tribal-named token sacrifices).

---

## Gruff Triplets  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Satyr Warrior
**Mana cost:** {3}{G}{G}{G}

**Oracle text:**

```
Trample
When this creature enters, if it isn't a token, create two tokens that are copies of it.
When this creature dies, put a number of +1/+1 counters equal to its power on each creature you control named Gruff Triplets.
```

**Current tags:** `effect.copy_permanent`, `effect.counter_modified`, `effect.create_creature_token`, `effect.create_token`, `effect.has_trample`, `effect.plus_one_counter`, `trigger.creature_dies`, `trigger.self_etb`

### Issues

- **missing**: `effect.create_creature_token`
  - **What's wrong:** "create two tokens that are copies of it" — copies of a creature are creature tokens. The `create_creature_token` tag should fire; only the generic `create_token` did.
  - **Evidence vs reality:** literal "create two tokens that are copies of it" where the copy source is a creature (`__SELF__`).
  - **Suggested fix:** broaden `effect.create_creature_token` to recognize copy-token framings where the source is implicitly a creature (`create .* token(s)? that (is|are) (a )?cop(y|ies) of (it|this creature|__SELF__|target creature)`).

- **missing**: `effect.plus_one_counter`
  - **What's wrong:** "put a number of +1/+1 counters equal to its power on each creature you control" — this is a +1/+1 counter effect. Tag description: "Puts +1/+1 counters on creatures (direct, ETB-with, blink-with, or doubling)." Probably missed because rule anchors on fixed-count phrasings (`put a +1/+1 counter`, `put X +1/+1 counters`) and misses "a number of … equal to" framings.
  - **Evidence vs reality:** literal "put a number of +1/+1 counters equal to its power on each creature you control".
  - **Suggested fix:** broaden `effect.plus_one_counter` to match `put (a number of |X )?(\\+1/\\+1 )?counter(s)? .* on (each|target|every) creature`.

- **missing**: `effect.counter_modified`
  - **What's wrong:** Generic counter-modification tag should also fire for the +1/+1 placement above. Same root cause as plus_one_counter — anchor doesn't catch "a number of … equal to" framing.
  - **Evidence vs reality:** same as plus_one_counter.
  - **Suggested fix:** same as plus_one_counter.

---

## Gumdrop Poisoner // Tempt with Treats  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Human Warlock // Instant — Adventure
**Mana cost:** {2}{B} // {B}

**Oracle text:**

```
Lifelink
When this creature enters, up to one target creature gets -X/-X until end of turn, where X is the amount of life you gained this turn.

Create a Food token. (Then exile this card. You may cast the creature later from exile.)
```

**Current tags:** `condition.cares_lifegain`, `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.create_food`, `effect.create_token`, `effect.debuff_minus_n`, `effect.has_lifelink`, `trigger.self_etb`

### Issues

- **missing**: `condition.cares_lifegain`
  - **What's wrong:** "where X is the amount of life you gained this turn" — X scales on life gained this turn, the canonical "cares about lifegain" condition. Tag description: "Triggers or scales off life being gained." Didn't fire.
  - **Evidence vs reality:** literal "where X is the amount of life you gained this turn".
  - **Suggested fix:** broaden `condition.cares_lifegain` to match `life you gained this turn`, `amount of life (you|each player) gained`, and the X-scaling form.

---

## Hearth Elemental // Stoke Genius  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Elemental // Sorcery — Adventure
**Mana cost:** {5}{R} // {1}{R}

**Oracle text:**

```
This spell costs {X} less to cast, where X is the number of cards in your graveyard that are instant cards, sorcery cards, and/or have an Adventure.

Discard your hand, then draw two cards. (Then exile this card. You may cast the creature later from exile.)
```

**Current tags:** `condition.adventure_matters`, `condition.cares_graveyard`, `condition.cares_instant_sorcery_in_graveyard`, `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.cost_reduction`, `effect.draws_or_discards`

### Issues

- **missing**: `condition.cares_instant_sorcery_in_graveyard`
  - **What's wrong:** Same as Frantic Firebolt — graveyard count scales on instant/sorcery cards specifically. The "Izzet spells-matter" engine condition didn't fire.
  - **Evidence vs reality:** literal "number of cards in your graveyard that are instant cards, sorcery cards".
  - **Suggested fix:** see Frantic Firebolt.

---

## Hollow Scavenger // Bakery Raid  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Wolf // Sorcery — Adventure
**Mana cost:** {2}{G} // {G}

**Oracle text:**

```
{1}, Sacrifice a Food: This creature gets +2/+2 until end of turn. Activate only once each turn.

Create a Food token. (Then exile this card. You may cast the creature later from exile.)
```

**Current tags:** `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.create_food`, `effect.create_token`, `effect.grants_stat_buff`, `effect.has_activated_ability`, `effect.sacrifice_artifact`

### Issues

- **missing**: `effect.sacrifice_artifact`
  - **What's wrong:** Same "sacrifice a Food = sacrifice an artifact" miss as Greta. Food is an artifact subtype.
  - **Evidence vs reality:** literal "Sacrifice a Food".
  - **Suggested fix:** see Greta — parametric extension to recognize artifact-subtype sacrifice.

---

## Hopeful Vigil  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Enchantment
**Mana cost:** {1}{W}

**Oracle text:**

```
When this enchantment enters, create a 2/2 white Knight creature token with vigilance.
When this enchantment is put into a graveyard from the battlefield, scry 2.
{2}{W}: Sacrifice this enchantment.
```

**Current tags:** `effect.create_creature_token`, `effect.create_token`, `effect.grants_vigilance`, `effect.has_activated_ability`, `effect.sacrifice_enchantment`, `effect.scry`, `trigger.enchantment_leaves_battlefield`, `trigger.self_etb`

### Issues

- **missing**: `effect.has_activated_ability`
  - **What's wrong:** Recurring pattern — `has_activated_ability` is creature-scoped and misses mana-cost activations on non-creature permanents. "{2}{W}: Sacrifice this enchantment" is a textbook activated ability on an enchantment.
  - **Evidence vs reality:** literal "{2}{W}: Sacrifice this enchantment."
  - **Suggested fix:** broaden `effect.has_activated_ability` to fire on any non-land permanent with a `cost: effect` line (currently scoped to creatures per known recurring pattern).

---

## Hopeless Nightmare  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Enchantment
**Mana cost:** {B}

**Oracle text:**

```
When this enchantment enters, each opponent discards a card and loses 2 life.
When this enchantment is put into a graveyard from the battlefield, scry 2.
{2}{B}: Sacrifice this enchantment.
```

**Current tags:** `effect.draws_or_discards`, `effect.has_activated_ability`, `effect.life_changed`, `effect.sacrifice_enchantment`, `effect.scry`, `effect.targeted_discard`, `trigger.enchantment_leaves_battlefield`, `trigger.self_etb`

### Issues

- **missing**: `effect.has_activated_ability`
  - **What's wrong:** Same recurring pattern as Hopeful Vigil — `has_activated_ability` is creature-scoped and misses mana-cost activations on non-creature permanents. "{2}{B}: Sacrifice this enchantment" is a textbook activated ability on an enchantment.
  - **Evidence vs reality:** literal "{2}{B}: Sacrifice this enchantment."
  - **Suggested fix:** see Hopeful Vigil — broaden `effect.has_activated_ability` to any non-land permanent.

---

## Howling Galefang  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Beast
**Mana cost:** {2}{G}{G}

**Oracle text:**

```
Vigilance
This creature has haste as long as you own a card in exile that has an Adventure.
```

**Current tags:** `condition.adventure_matters`, `effect.grants_haste`, `effect.has_vigilance`

### Issues

- **missing**: `effect.has_vigilance`
  - **What's wrong:** Printed Vigilance keyword (in `keywords: ["Vigilance"]`) didn't tag. Standard `has_<keyword>` miss.
  - **Evidence vs reality:** literal "Vigilance" on its own line in oracle text and listed in keywords.
  - **Suggested fix:** verify `effect.has_vigilance` regex anchors on a standalone keyword line, not on grant clauses. (May be the recurring "keyword-grants leaking" rule with the opposite bug — failing to fire on intrinsic.)

---

## Hylda of the Icy Crown  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- FP bullet(s) resolved in v0.12.8; missing bullets remain for Phase 3+ -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Legendary Creature — Human Warlock
**Mana cost:** {2}{W}{U}

**Oracle text:**

```
Whenever you tap an untapped creature an opponent controls, you may pay {1}. When you do, choose one —
• Create a 4/4 white and blue Elemental creature token.
• Put a +1/+1 counter on each creature you control.
• Scry 2, then draw a card.
```

**Current tags:** `effect.counter_modified`, `effect.create_creature_token`, `effect.create_token`, `effect.draws_or_discards`, `effect.plus_one_counter`, `effect.scry`, `trigger.tapped_or_untapped`

### Issues

- **missing**: `trigger.tapped_or_untapped`
  - **What's wrong:** "Whenever you tap an untapped creature an opponent controls" is the canonical Hylda/melee-trigger form. The catalog tag exists and describes exactly this event.
  - **Evidence vs reality:** literal "whenever you tap an untapped creature an opponent controls".
  - **Suggested fix:** ensure `trigger.tapped_or_untapped` matches `whenever you tap` (active-voice "you tap"), not just `becomes tapped` (passive-voice).

---

## Icewrought Sentry  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Elemental Soldier
**Mana cost:** {2}{U}

**Oracle text:**

```
Vigilance
Whenever this creature attacks, you may pay {1}{U}. When you do, tap target creature an opponent controls.
Whenever you tap an untapped creature an opponent controls, this creature gets +2/+1 until end of turn.
```

**Current tags:** `effect.grants_stat_buff`, `effect.has_vigilance`, `effect.tap`, `trigger.attack_or_block`, `trigger.tapped_or_untapped`

### Issues

- **missing**: `effect.has_vigilance`
  - **What's wrong:** Printed Vigilance keyword (in `keywords: ["Vigilance"]`) didn't tag. Same miss as Howling Galefang.
  - **Evidence vs reality:** literal "Vigilance" on first line of oracle text.
  - **Suggested fix:** see Howling Galefang — same `has_vigilance` regex issue.

- **missing**: `trigger.tapped_or_untapped`
  - **What's wrong:** "Whenever you tap an untapped creature an opponent controls" — same Hylda-shaped trigger phrasing.
  - **Evidence vs reality:** literal "whenever you tap an untapped creature an opponent controls".
  - **Suggested fix:** see Hylda of the Icy Crown.

---

## Imodane, the Pyrohammer  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Legendary Creature — Human Knight
**Mana cost:** {2}{R}{R}

**Oracle text:**

```
Whenever an instant or sorcery spell you control that targets only a single creature deals damage to that creature, Imodane deals that much damage to each opponent.
```

**Current tags:** `condition.cares_noncreature_spell`, `effect.deals_damage`, `trigger.damage_dealt`

### Issues

- **missing**: `effect.deals_damage`
  - **What's wrong:** Imodane literally deals damage to each opponent as the consequence of the trigger. The rule fired on the trigger clause but not on the effect clause.
  - **Evidence vs reality:** literal "__SELF__ deals that much damage to each opponent".
  - **Suggested fix:** ensure `effect.deals_damage` matches `__self__ deals .* damage to (each opponent|target ...)` even when the damage amount is variable ("that much damage").

- **missing**: `condition.cares_noncreature_spell`
  - **What's wrong:** The trigger explicitly gates on an instant or sorcery spell — a spells-matter payoff. Per recurring pattern in skill notes ("`condition.cares_noncreature_spell` misses ordinal/per-turn qualifiers"), this card's "whenever an instant or sorcery spell you control ... deals damage" framing isn't matching either.
  - **Evidence vs reality:** literal "whenever an instant or sorcery spell you control that targets only a single creature deals damage".
  - **Suggested fix:** broaden `condition.cares_noncreature_spell` to match `whenever an? (instant or sorcery|noncreature) spell you control` patterns regardless of the post-clause (deals damage / resolves / etc.).

---

## Ingenious Prodigy  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Human Wizard
**Mana cost:** {X}{U}

**Oracle text:**

```
Skulk (This creature can't be blocked by creatures with greater power.)
This creature enters with X +1/+1 counters on it.
At the beginning of your upkeep, if this creature has one or more +1/+1 counters on it, you may remove a +1/+1 counter from it. If you do, draw a card.
```

**Current tags:** `condition.cares_plus_one_counter`, `condition.has_x_in_cost`, `effect.counter_modified`, `effect.draws_or_discards`, `effect.plus_one_counter`

### Issues

- **missing**: `effect.plus_one_counter`
  - **What's wrong:** "This creature enters with X +1/+1 counters on it" is the canonical ETB-with-counters phrasing. The tagDef description explicitly includes "ETB-with" as one of the matched shapes.
  - **Evidence vs reality:** literal "This creature enters with X +1/+1 counters on it".
  - **Suggested fix:** verify `effect.plus_one_counter` covers the `enters with (X|N|a) \+1/\+1 counter` phrasing — likely missing the X-variable case.

---

## Johann's Stopgap  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->
<!-- v0.12.9 false-alarm audit: the `effect.bounce_or_blink` bullet was reviewed and ruled mis-categorized. The `effect.bounce_or_blink` rule intentionally EXCLUDES typed-permanent bounces ("nonland permanent") because the typed children (`bounce_creature`, `bounce_artifact`, `bounce_enchantment`, `bounce_planeswalker`) already fire individually on a nonland-permanent bounce. The umbrella tag is reserved for true-untyped bounces ("target permanent", "all permanents"). The bullet conflicted with the deliberate child/parent split. -->

**Type:** Sorcery
**Mana cost:** {3}{U}

**Oracle text:**

```
Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)
This spell costs {2} less to cast if it's bargained.
Return target nonland permanent to its owner's hand. Draw a card.
```

**Current tags:** `condition.bargain`, `effect.bounce_artifact`, `effect.bounce_creature`, `effect.bounce_enchantment`, `effect.bounce_planeswalker`, `effect.cast_noncreature_spell`, `effect.cost_reduction`, `effect.draws_or_discards`, `effect.is_instant_or_sorcery`

### Issues

- **missing**: `effect.bounce_or_blink`
  - **What's wrong:** "Return target nonland permanent to its owner's hand" is the textbook untyped-bounce phrasing — exactly what the `effect.bounce_or_blink` tagDef description names ("Returns a permanent to hand without type restriction"). The four typed bounces all fired but the umbrella didn't.
  - **Evidence vs reality:** literal "Return target nonland permanent to its owner's hand".
  - **Suggested fix:** verify `effect.bounce_or_blink` rule actually matches `return target (?:nonland )?permanent to .* hand`. Currently it seems scoped to a narrower phrasing.

---

## Kellan's Lightblades  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Instant
**Mana cost:** {1}{W}

**Oracle text:**

```
Bargain (You may sacrifice an artifact, enchantment, or token as you cast this spell.)
Kellan's Lightblades deals 3 damage to target attacking or blocking creature. If this spell was bargained, destroy that creature instead.
```

**Current tags:** `condition.bargain`, `effect.cast_noncreature_spell`, `effect.deals_damage`, `effect.destroy_creature`, `effect.is_instant_or_sorcery`

### Issues

- **missing**: `effect.destroy_creature`
  - **What's wrong:** "destroy that creature instead" is a clean conditional destroy. The conditional ("if this spell was bargained") shouldn't suppress the tag — the effect is still in the card's capability surface.
  - **Evidence vs reality:** literal "destroy that creature instead".
  - **Suggested fix:** verify `effect.destroy_creature` matches `destroy (that|target) creature` even under an `if ... instead` conditional frame.

---

## Leaping Ambush  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Instant
**Mana cost:** {G}

**Oracle text:**

```
Target creature gets +1/+3 and gains reach until end of turn. Untap it.
```

**Current tags:** `effect.cast_noncreature_spell`, `effect.grants_reach`, `effect.grants_stat_buff`, `effect.is_instant_or_sorcery`, `effect.untap`

### Issues

- **missing**: `effect.untap`
  - **What's wrong:** "Untap it" is a direct untap effect (the target creature from the prior sentence). The pronoun-target form is the miss — likely the rule requires "untap target X" with an explicit target.
  - **Evidence vs reality:** literal "Untap it." as a standalone sentence following a "target creature" reference.
  - **Suggested fix:** broaden `effect.untap` to match `untap (it|that|them)\.` when an antecedent "target" reference appears earlier in the clause.

---

## Not Dead After All  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Instant
**Mana cost:** {B}

**Oracle text:**

```
Until end of turn, target creature you control gains "When this creature dies, return it to the battlefield tapped under its owner's control, then create a Wicked Role token attached to it." (Enchanted creature gets +1/+1. When this token is put into a graveyard, each opponent loses 1 life.)
```

**Current tags:** `effect.cast_noncreature_spell`, `effect.create_role`, `effect.create_token`, `effect.is_instant_or_sorcery`, `effect.reanimate`, `trigger.creature_dies`

### Issues

- **missing**: `effect.reanimate`
  - **What's wrong:** Card grants a self-reanimation trigger ("when this creature dies, return it to the battlefield") but reanimate tag did not fire.
  - **Evidence vs reality:** "return it to the battlefield tapped under its owner's control" matches the reanimate definition (return card to battlefield).
  - **Suggested fix:** broaden `effect.reanimate` regex to match "return it/that creature to the battlefield" inside granted-ability quotes.

---

## Picklock Prankster // Free the Fae  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Creature — Faerie Rogue // Instant — Adventure
**Mana cost:** {1}{U} // {1}{U}

**Oracle text:**

```
Flying, vigilance

Mill four cards. Then put an instant, sorcery, or Faerie card from among the milled cards into your hand.
```

**Current tags:** `effect.adventure_card`, `effect.cast_noncreature_spell`, `effect.has_evasion_intrinsic`, `effect.has_vigilance`, `effect.mill`

### Issues

- **missing**: `effect.has_vigilance`
  - **What's wrong:** Creature has vigilance on its keyword line but the intrinsic tag did not fire.
  - **Evidence vs reality:** keyword line is "Flying, vigilance" — `has_evasion_intrinsic` correctly caught flying, but vigilance was dropped.
  - **Suggested fix:** verify `effect.has_vigilance` regex matches comma-joined keyword lines ("flying, vigilance").

---

## Abuelo's Awakening  <!-- audited 2026-05-25, ruleVersion v0.12.6 -->
<!-- FP bullet(s) resolved in v0.12.8; missing bullets remain for Phase 3+ -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Sorcery
**Mana cost:** {X}{3}{W}

**Oracle text:**

```
Return target artifact or non-Aura enchantment card from your graveyard to the battlefield with X additional +1/+1 counters on it. It's a 1/1 Spirit creature with flying in addition to its other types.
```

**Current tags:** `condition.has_x_in_cost`, `effect.cast_noncreature_spell`, `effect.is_instant_or_sorcery`, `effect.plus_one_counter`, `effect.reanimate`

### Issues

- **missing**: `effect.plus_one_counter`
  - **What's wrong:** "with X additional +1/+1 counters on it" puts +1/+1 counters on the reanimated permanent (which becomes a creature). Should fire.
  - **Evidence vs reality:** the "ETB with N +1/+1 counters" frame on a reanimation effect isn't recognized.
  - **Suggested fix:** broaden plus_one_counter to recognize "Return ... with N additional +1/+1 counters on it" (reanimation-with-counters frame).

---

## Aclazotz, Deepest Betrayal // Temple of the Dead  <!-- audited 2026-05-25, ruleVersion v0.12.6 -->
<!-- FP bullet(s) resolved in v0.12.8; missing bullets remain for Phase 3+ -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Legendary Creature — Bat God // Land
**Mana cost:** (none)

**Oracle text:**

```
Flying, lifelink
Whenever Aclazotz attacks, each opponent discards a card. For each opponent who can't, you draw a card.
Whenever an opponent discards a land card, create a 1/1 black Bat creature token with flying.
When Aclazotz dies, return it to the battlefield tapped and transformed under its owner's control.

(Transforms from Aclazotz, Deepest Betrayal.)
{T}: Add {B}.
{2}{B}, {T}: Transform this land. Activate only if a player has one or fewer cards in hand and only as a sorcery.
```

**Current tags:** `effect.add_mana`, `effect.create_creature_token`, `effect.create_token`, `effect.draws_or_discards`, `effect.grants_evasion`, `effect.has_activated_ability`, `effect.has_evasion_intrinsic`, `effect.has_lifelink`, `effect.reanimate`, `effect.targeted_discard`, `trigger.attack_or_block`, `trigger.card_drawn_discarded`, `trigger.creature_dies`

### Issues

- **missing**: `trigger.card_drawn_discarded`
  - **What's wrong:** "Whenever an opponent discards a land card, create ..." is a discard-trigger but the discard/draw trigger tag didn't fire.
  - **Evidence vs reality:** the second ability literally starts with "Whenever an opponent discards a land card". The discard-trigger regex likely requires "you discard" or "a player discards" without the typed-card qualifier.
  - **Suggested fix:** broaden trigger.card_drawn_discarded to recognize "Whenever (an opponent|a player|you) discards a <type> card".

---

## Acrobatic Leap  <!-- audited 2026-05-25, ruleVersion v0.12.6 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Instant
**Mana cost:** {W}

**Oracle text:**

```
Target creature gets +1/+3 and gains flying until end of turn. Untap it.
```

**Current tags:** `effect.cast_noncreature_spell`, `effect.grants_evasion`, `effect.grants_stat_buff`, `effect.is_instant_or_sorcery`, `effect.untap`

### Issues

- **missing**: `effect.untap`
  - **What's wrong:** "Untap it." is a direct untap effect but the tag didn't fire.
  - **Evidence vs reality:** literal text is "Untap it." — the pronoun-referent form. Likely the untap regex requires "untap target X" with an explicit object.
  - **Suggested fix:** broaden effect.untap to also match pronoun-form "Untap it." / "Untap them." when a prior sentence in the same effect established a creature target.

---

## Adaptive Gemguard  <!-- audited 2026-05-25, ruleVersion v0.12.6 -->
<!-- FP bullet(s) resolved in v0.12.8; missing bullets remain for Phase 3+ -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Artifact Creature — Gnome
**Mana cost:** {3}{W}

**Oracle text:**

```
Tap two untapped artifacts and/or creatures you control: Put a +1/+1 counter on this creature. Activate only as a sorcery.
```

**Current tags:** `effect.counter_modified`, `effect.has_activated_ability`, `effect.plus_one_counter`

### Issues

- **missing**: `effect.has_activated_ability`
  - **What's wrong:** The card has a clear activated ability ("Tap two...: Put a +1/+1 counter on this creature.") but `effect.has_activated_ability` did not fire.
  - **Evidence vs reality:** the activation cost is non-mana (no `{X}` symbol, no `{T}` symbol — just "Tap two untapped artifacts and/or creatures"). The tag regex likely keys on `{T}:` or `{cost}:` symbols and misses the spelled-out tap-multiple cost.
  - **Suggested fix:** broaden effect.has_activated_ability to recognize spelled-out non-symbol activation costs ("Tap N untapped X: ...", "Sacrifice X: ...", "Discard a card: ...").

---

## Akal Pakal, First Among Equals  <!-- audited 2026-05-25, ruleVersion v0.12.6 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Legendary Creature — Human Advisor
**Mana cost:** {2}{U}

**Oracle text:**

```
At the beginning of each player's end step, if an artifact entered the battlefield under your control this turn, look at the top two cards of your library. Put one of them into your hand and the other into your graveyard.
```

**Current tags:** `condition.cares_artifacts`, `effect.look_at_top_n`, `trigger.beginning_of_end_step`

### Issues

- **missing**: `condition.cares_artifacts`
  - **What's wrong:** Trigger gates on "if an artifact entered the battlefield under your control this turn" — textbook cares_artifacts payoff condition (the central reason to play this card in an artifact deck).
  - **Evidence vs reality:** the rule likely keys on "artifact you control" / "an artifact entered" — the latter phrasing may be missing.
  - **Suggested fix:** broaden cares_artifacts regex to also catch "if an artifact entered the battlefield under your control" / "an artifact ETB'd this turn".

---

## Anim Pakal, Thousandth Moon  <!-- audited 2026-05-25, ruleVersion v0.12.6 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Legendary Creature — Human Soldier
**Mana cost:** {1}{R}{W}

**Oracle text:**

```
Whenever you attack with one or more non-Gnome creatures, put a +1/+1 counter on Anim Pakal, then create X 1/1 colorless Gnome artifact creature tokens that are tapped and attacking, where X is the number of +1/+1 counters on Anim Pakal.
```

**Current tags:** `condition.cares_plus_one_counter`, `effect.counter_modified`, `effect.create_creature_token`, `effect.create_token`, `effect.plus_one_counter`, `trigger.attack_or_block`

### Issues

- **missing**: `condition.cares_plus_one_counter`
  - **What's wrong:** Token count scales off "the number of +1/+1 counters on Anim Pakal" — a textbook cares_plus_one_counter scaling payoff.
  - **Evidence vs reality:** rule likely matches "has a +1/+1 counter on it" rather than "the number of +1/+1 counters on X" (the counting / X-scaling form).
  - **Suggested fix:** broaden cares_plus_one_counter to also recognize "X is the number of +1/+1 counters on [permanent]" / "equal to the number of +1/+1 counters on ..."

---

## Bartolomé del Presidio  <!-- audited 2026-05-25, ruleVersion v0.12.6 -->
<!-- Resolved in RULE_VERSION v0.12.9: rule broadenings — see commit log for the specific rule changes. -->

**Type:** Legendary Creature — Vampire Knight
**Mana cost:** {W}{B}

**Oracle text:**

```
Sacrifice another creature or artifact: Put a +1/+1 counter on Bartolomé del Presidio.
```

**Current tags:** `effect.counter_modified`, `effect.has_activated_ability`, `effect.plus_one_counter`, `effect.sacrifice_artifact`, `effect.sacrifice_creature`

### Issues

- **missing**: `effect.has_activated_ability` (recurring — same pattern as Adaptive Gemguard)
  - **What's wrong:** "Sacrifice another creature or artifact: Put a +1/+1 counter on ..." is a clear activated ability (cost: effect), but no mana symbol / `{T}` is in the cost. has_activated_ability rule likely keys on `{...}:` symbol activations.
  - **Evidence vs reality:** the ability uses a spelled-out "Sacrifice ...: ..." form. No symbolic cost present.
  - **Suggested fix:** see Adaptive Gemguard entry — broaden has_activated_ability to recognize spelled-out non-symbol activation costs.

---

## Armory Mice  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.13.0: new `condition.celebration` rule anchors on the Bloomburrow ability-word marker "celebration —" and now tags this card. -->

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

## Gallant Pie-Wielder  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- bullet(s) resolved in v0.12.9 -->
<!-- Resolved in RULE_VERSION v0.13.0: new `condition.celebration` rule anchors on the Bloomburrow ability-word marker "celebration —" and now tags this card. -->

**Type:** Creature — Dwarf Knight
**Mana cost:** {2}{W}

**Oracle text:**

```
First strike
Celebration — This creature has double strike as long as two or more nonland permanents entered the battlefield under your control this turn.
```

**Current tags:** `effect.grants_double_strike`, `effect.has_first_strike`

### Issues

- **missing**: no `condition.celebration` tag exists
  - **What's wrong:** Known catalog coverage gap (ability-word triggers). Celebration is a recurring WOE-block payoff word ("two or more nonland permanents entered the battlefield under your control this turn") that gates several cards in this batch (Gallant Pie-Wielder, Goddric, Grand Ball Guest). Without the tag, these cards don't graph-connect via the shared trigger.
  - **Evidence vs reality:** literal "Celebration —" ability-word marker.
  - **Suggested fix:** coverage gap — author `condition.celebration`. Anchor on `celebration —` or the literal Celebration text "two or more nonland permanents entered the battlefield under your control this turn". Pair with `trigger.permanent_etb`-style consumers.

---

## Goddric, Cloaked Reveler  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- FP bullet(s) resolved in v0.12.8; missing bullets remain for Phase 3+ -->
<!-- bullet(s) resolved in v0.12.9 -->
<!-- Resolved in RULE_VERSION v0.13.0: new `condition.celebration` rule anchors on the Bloomburrow ability-word marker "celebration —" and now tags this card. -->

**Type:** Legendary Creature — Human Noble
**Mana cost:** {1}{R}{R}

**Oracle text:**

```
Haste
Celebration — As long as two or more nonland permanents entered the battlefield under your control this turn, Goddric is a Dragon with base power and toughness 4/4, flying, and "{R}: Dragons you control get +1/+0 until end of turn." (It loses all other creature types.)
```

**Current tags:** `condition.cares_subtype.dragon`, `effect.grants_stat_buff`, `effect.has_activated_ability`, `effect.has_haste`

### Issues

- **missing**: no `condition.celebration` tag exists
  - **What's wrong:** Same coverage gap as Gallant Pie-Wielder. Celebration ability-word has no catalog tag.
  - **Evidence vs reality:** literal "Celebration —" ability-word marker.
  - **Suggested fix:** see Gallant Pie-Wielder.

---

## Grand Ball Guest  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- bullet(s) resolved in v0.12.9 -->
<!-- Resolved in RULE_VERSION v0.13.0: new `condition.celebration` rule anchors on the Bloomburrow ability-word marker "celebration —" and now tags this card. -->

**Type:** Creature — Human Peasant
**Mana cost:** {1}{R}

**Oracle text:**

```
Celebration — This creature gets +1/+1 and has trample as long as two or more nonland permanents entered the battlefield under your control this turn.
```

**Current tags:** `effect.grants_stat_buff`, `effect.grants_trample`

### Issues

- **missing**: no `condition.celebration` tag exists
  - **What's wrong:** Same coverage gap as Gallant Pie-Wielder.
  - **Evidence vs reality:** literal "Celebration —" ability-word marker.
  - **Suggested fix:** see Gallant Pie-Wielder.

---

## A-Geological Appraiser  <!-- audited 2026-05-25, ruleVersion v0.12.6 -->
<!-- Resolved in RULE_VERSION v0.13.0: new `effect.discover` rule anchors on "discover N" (and "discovers N/X" variants) and now tags this card. New `trigger.discovered` ships alongside but only catches one card in current Standard (Curator of Sun's Creation). -->

**Type:** Creature — Human Artificer
**Mana cost:** {3}{R}{R}

**Oracle text:**

```
When Geological Appraiser enters, if you cast it, discover 3. (Exile cards from the top of your library until you exile a nonland card with mana value 3 or less. Cast it without paying its mana cost or put it into your hand. Put the rest on the bottom in a random order.)
```

**Current tags:** `trigger.self_etb`

### Issues

- **missing**: no `effect.discover` / `condition.discovered` exists
  - **What's wrong:** Discover is a full LCI mechanic (cascade-adjacent: exile until you find a nonland with mana value ≤ N, cast it free or put into hand). Multiple Standard cards use it (Geological Appraiser, Akawalli, Quintorius Kand, etc.) and the catalog has no tag for it.
  - **Evidence vs reality:** oracle text has "discover 3" as a keyword action; no tag's description references discover.
  - **Suggested fix:** add `effect.discover` (action) + likely `trigger.discovered` (payoff) — discover-matters cards exist (e.g. "whenever you discover, ...").

---

## Amalia Benavides Aguirre  <!-- audited 2026-05-25, ruleVersion v0.12.6 -->
<!-- Resolved in RULE_VERSION v0.13.0: new `effect.explore` rule anchors on the bare keyword verb "explore[s]" and now tags this card. New `trigger.explored` ships alongside, pairsWith-linked to effect.explore. -->

**Type:** Legendary Creature — Vampire Scout
**Mana cost:** {W}{B}

**Oracle text:**

```
Ward—Pay 3 life.
Whenever you gain life, Amalia Benavides Aguirre explores. Then destroy all other creatures if its power is exactly 20. (To have this creature explore, reveal the top card of your library. Put that card into your hand if it's a land. Otherwise, put a +1/+1 counter on this creature, then put the card back or put it into your graveyard.)
```

**Current tags:** `condition.cares_lifegain`, `effect.board_wipe`, `effect.destroy_creature`, `trigger.life_changed`

### Issues

- **missing**: no `effect.explore` / `trigger.explored` exists
  - **What's wrong:** Explore is a full LCI/Ixalan-era mechanic (reveal top, land → hand, else +1/+1 counter and choose to keep on top or mill). Multiple Standard cards use it as both an action and a trigger condition; the catalog has no tag for it. Amalia is the iconic combo enabler — without an `effect.explore` tag the lifegain + explore + board-wipe interaction can't be discovered through the graph.
  - **Evidence vs reality:** oracle text has "Amalia Benavides Aguirre explores" as a keyword action; no tag's description references explore.
  - **Suggested fix:** add `effect.explore` (the action) and `trigger.explored` (the payoff side: "whenever a creature you control explores"). Plenty of Standard cards in LCI/OTJ/etc.

---

## Bat Colony  <!-- audited 2026-05-25, ruleVersion v0.12.6 -->
<!-- Resolved in RULE_VERSION v0.13.0: Cave added to THEME_SUBTYPES (parametric `condition.cares_subtype.cave` auto-generated, Option A — Cave's framings parallel creature subtypes); `condition.cares_lands` broadened to recognize land-subtype-control phrasings ("a <subtype> you control", "for each <subtype>", "number of <subtype>") for the basics plus Cave/Desert/Gate/Town/Planet. -->

**Type:** Enchantment
**Mana cost:** {2}{W}

**Oracle text:**

```
When this enchantment enters, create a 1/1 black Bat creature token with flying for each mana from a Cave spent to cast it.
Whenever a Cave you control enters, put a +1/+1 counter on target creature you control.
```

**Current tags:** `effect.counter_modified`, `effect.create_creature_token`, `effect.create_token`, `effect.grants_evasion`, `effect.plus_one_counter`, `trigger.self_etb`

### Issues

- **missing**: `condition.cares_lands`
  - **What's wrong:** Card references "a Cave you control" (Cave is a land subtype) twice. cares_lands description includes "lands you control" — should catch land-subtype phrasing too.
  - **Evidence vs reality:** rule likely matches the word "land" / "lands" but not subtype-only ("Cave you control", "Plains you control", etc.).
  - **Suggested fix:** broaden cares_lands to also match land-subtype names (Cave, Plains, Mountain, etc.) when in "<subtype> you control" / "<subtype> entered" frames.
- **missing**: no `condition.cares_subtype.cave` exists
  - **What's wrong:** LCI introduced Caves as a tribal land subtype with its own payoff cycle (Bat Colony, Spelunking, Hidden Cataract, etc.). The subtype-cares parametric covers aura/class/curse/dragon/equipment/lesson/role/saga/shrine/vehicle but omits Cave.
  - **Evidence vs reality:** "for each mana from a Cave spent to cast it" and "Whenever a Cave you control enters" are textbook Cave-matters payoffs.
  - **Suggested fix:** add `Cave` to THEME_SUBTYPES in `pipeline/themes.ts`. The parametric rule auto-generates `condition.cares_subtype.cave` (and the corresponding `tutors_subtype.cave`, if needed). Note: Cave is a land subtype, not a creature subtype, so the parametric rule may need a small extension to handle land-subtype framing.


---

## Graceful Takedown  <!-- audited 2026-05-25, ruleVersion v0.8.0 -->
<!-- Resolved in RULE_VERSION v0.13.1: `effect.fight` added (literal "fight(s)" verb plus "fight-shaped" `creatures? ... each deal damage equal to (its|their) power to target creature` frame; pairs with `condition.cares_high_power` and `trigger.damage_dealt`). -->

**Type:** Sorcery
**Mana cost:** {1}{G}

**Oracle text:**

```
Any number of target enchanted creatures you control and up to one other target creature you control each deal damage equal to their power to target creature you don't control.
```

**Current tags:** `condition.cares_subtype.aura`, `effect.cast_noncreature_spell`, `effect.causes_damage`, `effect.is_instant_or_sorcery`

### Issues

- **missing**: no `effect.fight` tag exists
  - **What's wrong:** Known catalog coverage gap (per `mtg-graph-card-tag-audit` skill notes — "Fight effects — no effect.fight"). Graceful Takedown is a fight-shaped removal spell. No catalog tag matches.
  - **Evidence vs reality:** entire card text.
  - **Suggested fix:** coverage gap — author `effect.fight`. Anchor on `fight(s)?`, `each deal damage equal to (its|their) power to`, and the Setessan Tactics / Prey Upon shape.

---

## The Apprentice's Folly  <!-- audited 2026-05-25, ruleVersion v0.12.4 -->
<!-- Resolved in RULE_VERSION v0.13.1: `effect.sacrifice_creature` broadened with contextual token-subtype lookahead — if the same oracle text creates a creature token of subtype X (via "<n>/<n> ... X creature token" or "is a X in addition to its other types") and later says "sacrifice ... X(s)", the tag fires. Chose contextual lookup over a hard-coded whitelist so the rule generalizes to any creature-type token a card invents. -->

**Type:** Enchantment — Saga
**Mana cost:** {2}{U}{R}

**Oracle text:**

```
(As this Saga enters and after your draw step, add a lore counter. Sacrifice after III.)
I, II — Choose target nontoken creature you control that doesn't have the same name as a token you control. Create a token that's a copy of it, except it isn't legendary, is a Reflection in addition to its other types, and has haste.
III — Sacrifice all Reflections you control.
```

**Current tags:** `condition.cares_tokens`, `effect.copy_permanent`, `effect.create_creature_token`, `effect.create_token`, `effect.grants_haste`

### Issues

- **missing**: `effect.sacrifice_creature` (and `effect.sacrifice_permanent`)
  - **What's wrong:** "Sacrifice all Reflections you control" sacrifices creature tokens but no sacrifice tag fires.
  - **Evidence vs reality:** sacrifice_creature regex requires the literal word "creature(s)" in the sacrificed object. Sacrificing by token-subtype-name (Reflection, Treasure, Food, Clue, …) isn't recognized.
  - **Suggested fix:** broaden sacrifice_creature to also accept token-creature-subtype names, OR add a separate "sacrifice tokens by type" axis. Note: sacrificing Treasures / Food / Clues is widespread (token-as-resource), so this gap is recurring.

---

## Abyssal Gorestalker  <!-- audited 2026-05-25, ruleVersion v0.12.6 -->
<!-- Resolved in RULE_VERSION v0.13.1: `effect.edict` added (opponent-scoped sacrifice — "target opponent / each opponent / each player / target player sacrifices a creature|permanent"). Fires alongside `effect.sacrifice_creature` on symmetric "each player" cards, which is correct: both the edict semantic and the controller-side sac semantic are present. -->

**Type:** Creature — Horror
**Mana cost:** {4}{B}{B}

**Oracle text:**

```
When this creature enters, each player sacrifices two creatures of their choice.
```

**Current tags:** `effect.sacrifice_creature`, `trigger.self_etb`

### Issues

- **missing**: no `effect.edict` exists
  - **What's wrong:** "Each player sacrifices two creatures" is an edict — forcing an opponent to sacrifice (Diabolic Edict family). The current `effect.sacrifice_creature` is ambiguous about who sacrifices; edicts deserve their own axis because they pair with different deck strategies (token sac fodder for opponent, tribal hate, etc.).
  - **Evidence vs reality:** `effect.sacrifice_creature` fires on "sacrifices two creatures" but the controller-only "edict" semantic is missing.
  - **Suggested fix:** add `effect.edict` covering "each opponent sacrifices", "target opponent sacrifices", "each player sacrifices". Recurring family (Innocent Blood, Diabolic Edict, Gix's Command, etc.).

---

## Ashiok, Wicked Manipulator  <!-- audited 2026-05-24, ruleVersion v0.8.0 -->
<!-- Resolved in v0.13.2: authored `effect.exile_from_library` (72 cards) + `condition.cares_exile_pile` (12 cards). Ashiok now tags both axes, plus the partial progress from v0.13.1 already resolved the `trigger.beginning_of_combat` bullet. -->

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
<!-- Resolved as: design decision — self-bounce is too rare in Standard (5 cards: Bramble Familiar, Mistbreath Elder, Arcanis the Omnipotent, Fleeting Effigy, Trusty Boomerang) to warrant a dedicated `effect.self_bounce` tag, and broadening `effect.bounce_creature` would over-broaden a tag whose semantic has historically been "bounces another creature." Bullet dropped without code change in v0.13.2. -->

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
<!-- Resolved in v0.13.2: broadened `effect.grants_lifelink` (and all sibling grants_* keyword rules) with a spell-grants frame matching "(instant|sorcery|spells) you control (have|gain) <kw>". Heartflame Duelist now fires grants_lifelink correctly. -->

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
<!-- Resolved in v0.13.2: authored `effect.has_flash` (132 cards), `effect.has_ward` (55 cards), and `effect.tuck_to_library` (15 cards). Horned Loch-Whale now tags all three. -->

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
<!-- Resolved in v0.13.2: authored `effect.amplifies_damage_or_lifeloss` (4 cards) covering both damage- and lifeloss-doublers in a single rule (Bloodletter, Neriv, Chocobo Kick, Cut Propulsion) — same "twice that much (damage|life)" regex shape, single tag avoids redundant axes. Pairs with `trigger.damage_dealt` and `trigger.life_changed`. -->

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
