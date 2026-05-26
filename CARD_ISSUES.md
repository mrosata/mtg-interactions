# Card tag-audit issues

Logged by `mtg-graph-card-tag-audit`. Each entry = one card with at least one tag accuracy issue. Consume entries via `mtg-graph-narrow-tag-rule` (precision fixes) or by authoring a new rule (coverage gaps).

---

## Braided Net // Braided Quipu  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Artifact // Artifact
**Mana cost:** (none)

**Oracle text:**

```
This artifact enters with three net counters on it.
{T}, Remove a net counter from this artifact: Tap another target nonland permanent. Its activated abilities can't be activated for as long as it remains tapped.
Craft with artifact {1}{U}

{3}{U}, {T}: Draw a card for each artifact you control, then put this artifact into its owner's library third from the top.
```

**Current tags:** `condition.cares_artifacts`, `effect.counter_modified`, `effect.draws_or_discards`, `effect.has_activated_ability`, `effect.tap`

### Issues

- **missing**: `effect.tuck_to_library`
  - **What's wrong:** Card literally tucks itself to its owner's library third from the top — canonical tuck phrasing — but tag not applied.
  - **Evidence vs reality:** `pipeline/rules/effect.tuck_to_library.ts` only matches three frames keyed on "target X". Self-tuck phrasing "put this artifact into its owner's library Nth from the top" is unhandled.
  - **Suggested fix:** Add a fourth frame for self-tuck: `put __self__ ... on(to)? ... library` (optionally with `Nth from the top` tail).

---

## Breeches, Eager Pillager  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Legendary Creature — Goblin Pirate
**Mana cost:** {2}{R}

**Oracle text:**

```
First strike
Whenever a Pirate you control attacks, choose one that hasn't been chosen this turn —
• Create a Treasure token.
• Target creature can't block this turn.
• Exile the top card of your library. You may play it this turn.
```

**Current tags:** `effect.create_token`, `effect.create_treasure`, `effect.exile_from_library`, `effect.has_first_strike`, `effect.pacify`, `trigger.attack_or_block`

### Issues

- **false-positive**: `effect.pacify`
  - **What's wrong:** Pacify is the Pacifism / Arrest "can't attack or block" persistent Aura-style lockdown, but this is a one-turn "can't block this turn" combat rider.
  - **Evidence vs reality:** Rule `pipeline/rules/effect.pacify.ts` PATTERN `\b(?:enchanted|equipped|target|that|each) creatures? (?:can'?t|cannot|can not) (?:attack(?: or block)?|block(?: or attack)?|attack, block)\b` does not check for a "this turn" / "until end of turn" qualifier, so a one-turn combat rider fires the same tag as a permanent lock.
  - **Suggested fix:** Add a negative lookahead disallowing `this turn` / `until end of turn` immediately after the verb phrase.

---

## Bringer of the Last Gift  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Creature — Vampire Demon
**Mana cost:** {6}{B}{B}

**Oracle text:**

```
Flying
When this creature enters, if you cast it, each player sacrifices all other creatures they control. Then each player returns all creature cards from their graveyard that weren't put there this way to the battlefield.
```

**Current tags:** `effect.edict`, `effect.has_evasion_intrinsic`, `effect.reanimate`, `effect.sacrifice_creature`, `trigger.self_etb`

### Issues

- **coverage-gap**: no `effect.board_wipe` for sacrifice-shaped mass removal
  - **What's wrong:** "each player sacrifices all other creatures they control" is a sacrifice-based board wipe, but `effect.board_wipe` is keyed on `(?:destroy|exile)\s+(?:all|each)` — sacrifice-based mass removal is unrepresented.
  - **Suggested fix:** Broaden `effect.board_wipe` to include `sacrifices? all` / `each player sacrifices? all` forms, or add a sister tag `effect.mass_sacrifice`.

---

## Canonized in Blood  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Enchantment
**Mana cost:** {1}{B}

**Oracle text:**

```
At the beginning of your end step, if you descended this turn, put a +1/+1 counter on target creature you control. (You descended if a permanent card was put into your graveyard from anywhere.)
{5}{B}{B}, Sacrifice this enchantment: Create a 4/3 white and black Vampire Demon creature token with flying.
```

**Current tags:** `condition.cares_tribe.vampire`, `effect.counter_modified`, `effect.create_creature_token`, `effect.create_token`, `effect.grants_evasion`, `effect.has_activated_ability`, `effect.plus_one_counter`, `effect.sacrifice_enchantment`, `trigger.beginning_of_end_step`

### Issues

- **false-positive**: `condition.cares_tribe.vampire`
  - **What's wrong:** The only "vampire" reference is in the token's type line ("4/3 white and black Vampire Demon creature token"). Card doesn't care about Vampires as a tribal payoff.
  - **Evidence vs reality:** `pipeline/rules/condition.cares_tribe.ts` `stripFraming` uses `\bcreates?\s+(?:[\w\/]+\s+){1,7}?tokens?\b` to strip token-creation phrasing. Here there are 8 words between "create" and "token" ("a 4/3 white and black vampire demon creature"), exceeding the `{1,7}` cap so strip fails and "vampire" leaks through.
  - **Suggested fix:** Loosen the strip-framing window from `{1,7}` to `{1,10}` or `{1,12}` — modern color-laden token descriptions routinely exceed 7 words.

---

## Caparocti Sunborn  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Legendary Creature — Human Soldier
**Mana cost:** {2}{R}{W}

**Oracle text:**

```
Whenever Caparocti Sunborn attacks, you may tap two untapped artifacts and/or creatures you control. If you do, discover 3. (Exile cards from the top of your library until you exile a nonland card with mana value 3 or less. Cast it without paying its mana cost or put it into your hand. Put the rest on the bottom in a random order.)
```

**Current tags:** `effect.discover`, `effect.tap`, `trigger.attack_or_block`

### Issues

- **false-positive**: `effect.tap`
  - **What's wrong:** The tap is a convoke-style "tap your own untapped permanents" rider inside a triggered ability, not soft control / removal of a target permanent.
  - **Evidence vs reality:** `pipeline/rules/effect.tap.ts` cost-vs-effect gate only suppresses the match when a `:` follows in the local window (activation cost). Inside a triggered ability the gate doesn't trip, and PATTERN allows the bare noun without `target`. Evidence is `"tap two untapped artifacts"`.
  - **Suggested fix:** Add a "you may tap … you control" guard, or require the tapped noun to be preceded by `target`.

---

## Clay-Fired Bricks // Cosmium Kiln  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Artifact // Artifact
**Mana cost:** (none)

**Oracle text:**

```
When this artifact enters, search your library for a basic Plains card, reveal it, put it into your hand, then shuffle. You gain 2 life.
Craft with artifact {5}{W}{W} ({5}{W}{W}, Exile this artifact, Exile another artifact you control or an artifact card from your graveyard: Return this card transformed under its owner's control. Craft only as a sorcery.)

When this artifact enters, create two 1/1 colorless Gnome artifact creature tokens.
Creatures you control get +1/+1.
```

**Current tags:** `effect.create_creature_token`, `effect.create_token`, `effect.grants_stat_buff`, `effect.life_changed`, `trigger.self_etb`

### Issues

- **missing**: `effect.tutors_basic_land`
  - **What's wrong:** "search your library for a basic Plains card" is a canonical basic-land tutor, but the rule pattern requires the literal word "land".
  - **Evidence vs reality:** `pipeline/rules/effect.tutors_basic_land.ts` PATTERN `search ... for ... basic lands? cards?` does not match "basic Plains card" / "basic Island card" / etc. The basic-type variant is common modern phrasing.
  - **Suggested fix:** Extend PATTERN to accept `basic (?:land|plains|island|swamp|mountain|forest)s? cards?`.

---

## Coati Scavenger  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Creature — Raccoon
**Mana cost:** {2}{G}

**Oracle text:**

```
Descend 4 — When this creature enters, if there are four or more permanent cards in your graveyard, return target permanent card from your graveyard to your hand.
```

**Current tags:** `condition.cares_graveyard`, `effect.bounce_artifact`, `effect.bounce_creature`, `effect.bounce_enchantment`, `effect.bounce_land`, `effect.bounce_or_blink`, `effect.bounce_planeswalker`, `effect.return_from_graveyard_to_hand`, `trigger.self_etb`

### Issues

- **false-positive**: `effect.bounce_artifact`, `effect.bounce_creature`, `effect.bounce_enchantment`, `effect.bounce_land`, `effect.bounce_or_blink`, `effect.bounce_planeswalker`
  - **What's wrong:** Bounce means battlefield-to-hand. This card returns a permanent card *from the graveyard* to hand (`effect.return_from_graveyard_to_hand` already fires). All six bounce tags are systemic over-matches when the source zone is the graveyard.
  - **Evidence vs reality:** Each fires on `"return target permanent card from your graveyard to your hand"`. In `pipeline/rules/effect.bounce_creature.ts`, the `PATTERN_RETURN_OWN` arm has a negative-lookahead guard against `\bfrom\s+(?:a|your|their|an\s+opponent'?s)\s+graveyards?`, but `PATTERN_BROAD` (which matches `permanents?`) lacks the same guard, so "permanent card from your graveyard to your owner's hand" slips through. The other bounce family rules have the same shape.
  - **Suggested fix:** Add the same negative-lookahead guard to every `PATTERN_BROAD` (and any other arm matching `permanent`) across `effect.bounce_*` rules.

---

## Cogwork Wrestler  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Artifact Creature — Gnome
**Mana cost:** {U}

**Oracle text:**

```
Flash
When this creature enters, target creature an opponent controls gets -2/-0 until end of turn.
```

**Current tags:** `effect.has_flash`, `trigger.self_etb`

### Issues

- **missing**: `effect.debuff_minus_n`
  - **What's wrong:** "target creature gets -2/-0" is a -N/-M debuff but probably requires both stat slots to be negative; it appears to miss power-only debuffs (-N/-0).
  - **Suggested fix:** Broaden `effect.debuff_minus_n` regex to allow 0 in the toughness slot, e.g. `-[1-9X]/-[0-9X]`.

---

## Contested Game Ball  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Artifact
**Mana cost:** {2}

**Oracle text:**

```
Whenever you're dealt combat damage, the attacking player gains control of this artifact and untaps it.
{2}, {T}: Draw a card and put a point counter on this artifact. Then if it has five or more point counters on it, sacrifice it and create a Treasure token.
```

**Current tags:** `effect.control_change`, `effect.counter_modified`, `effect.create_token`, `effect.create_treasure`, `effect.draws_or_discards`, `effect.has_activated_ability`, `trigger.attack_or_block`

### Issues

- **false-positive**: `trigger.attack_or_block`
  - **What's wrong:** Trigger fires off "you're dealt combat damage," not on a creature attacking/blocking. "Attacking player" describes the recipient of control, not the trigger condition.
  - **Evidence vs reality:** evidence was `"whenever you're dealt combat damage, the attack"`. Trigger matched on the incidental "attack" substring inside the noun "attacking player".
  - **Suggested fix:** Tighten `trigger.attack_or_block` anchors so the verb after "{subject}" must be `attacks` / `blocks` (not a participial "attacking player").

- **missing**: `effect.sacrifice_artifact`
  - **What's wrong:** "sacrifice it" with "this artifact" antecedent is self-sacrifice. The rule misses pronoun-form self-sacrifice.
  - **Suggested fix:** Allow `sacrifice it` when an antecedent like "this artifact"/"this creature" appears earlier in the sentence.

---

## Corpses of the Lost  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Enchantment
**Mana cost:** {2}{B}

**Oracle text:**

```
Skeletons you control get +1/+0 and have haste.
When this enchantment enters, create a 2/2 black Skeleton Pirate creature token.
At the beginning of your end step, if you descended this turn, you may pay 1 life. If you do, return this enchantment to its owner's hand. (You descended if a permanent card was put into your graveyard from anywhere.)
```

**Current tags:** `effect.create_creature_token`, `effect.create_token`, `effect.grants_stat_buff`, `trigger.beginning_of_end_step`, `trigger.self_etb`

### Issues

- **missing**: `effect.grants_haste`
  - **What's wrong:** "Skeletons you control … have haste" is a textbook tribal-anthem grants_haste. Rule likely requires generic "creatures you control" and misses tribe-restricted phrasing.
  - **Suggested fix:** Broaden `effect.grants_haste` to accept "<Tribe> you control … have/has haste."

---

## Cosmium Confluence  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Sorcery
**Mana cost:** {4}{G}

**Oracle text:**

```
Choose three. You may choose the same mode more than once.
• Search your library for a Cave card, put it onto the battlefield tapped, then shuffle.
• Put three +1/+1 counters on a Cave you control. It becomes a 0/0 Elemental creature with haste. It's still a land.
• Destroy target enchantment.
```

**Current tags:** `condition.cares_lands`, `condition.cares_subtype.cave`, `effect.cast_noncreature_spell`, `effect.counter_modified`, `effect.destroy_enchantment`, `effect.is_instant_or_sorcery`, `effect.plus_one_counter`, `effect.tutors_subtype.cave`

### Issues

- **missing**: `effect.grants_haste`
  - **What's wrong:** "It becomes a 0/0 Elemental creature with haste" grants haste via land-animation. Rule misses "becomes a … creature with haste" phrasing.
  - **Suggested fix:** Add "becomes a … creature with haste" to `effect.grants_haste` anchors.

- **missing**: `effect.ramp_nonland`
  - **What's wrong:** Mode 1 puts a Cave directly onto the battlefield (ramp semantics). `tutors_subtype.cave` fires but the ramp dimension is lost.
  - **Suggested fix:** Verify `effect.ramp_nonland` covers "search your library for a [land subtype] card, put it onto the battlefield" for subtype-tutored lands.

---

## Deepfathom Echo  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Creature — Merfolk Spirit
**Mana cost:** {2}{G}{U}

**Oracle text:**

```
At the beginning of combat on your turn, this creature explores. Then you may have it become a copy of another creature you control until end of turn. (To have this creature explore, reveal the top card of your library. Put that card into your hand if it's a land. Otherwise, put a +1/+1 counter on this creature, then put the card back or put it into your graveyard.)
```

**Current tags:** `effect.copy_permanent`, `effect.explore`, `trigger.beginning_of_combat`

### Issues

- **false-positive (description mismatch)**: `effect.copy_permanent`
  - **What's wrong:** TagDef description: "Creates a *token* that is a copy of a permanent." But this card doesn't create a token — it transforms itself into a copy of another creature until EOT (in-place clone).
  - **Evidence vs reality:** evidence was `"become a copy of another creature"`.
  - **Suggested fix:** Either broaden the `effect.copy_permanent` description to cover "becomes a copy" clone effects, or split into `effect.create_copy_token` vs `effect.clone_in_place`.

---

## Didact Echo  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Creature — Spirit Cleric
**Mana cost:** {4}{U}

**Oracle text:**

```
When this creature enters, draw a card.
Descend 4 — This creature has flying as long as there are four or more permanent cards in your graveyard.
```

**Current tags:** `condition.cares_graveyard`, `effect.draws_or_discards`, `effect.grants_evasion`, `trigger.self_etb`

### Issues

- **false-positive (description mismatch)**: `effect.grants_evasion`
  - **What's wrong:** TagDef says "Gives flying … to other creatures or to tokens it creates." Card grants flying *to itself* conditionally — not granting evasion to other creatures.
  - **Evidence vs reality:** evidence was `"has flying"` matching "this creature has flying as long as…" which is a conditional self-grant.
  - **Suggested fix:** Split `grants_evasion` into "grants to others" vs "gains conditional self", or require "creatures you control" / "target creature" / "another creature" context.

---

## Digsite Conservator  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Artifact Creature — Gnome
**Mana cost:** {2}

**Oracle text:**

```
Sacrifice this creature: Exile up to four target cards from a single graveyard. Activate only as a sorcery.
When this creature dies, you may pay {4}. If you do, discover 4. (Exile cards from the top of your library until you exile a nonland card with mana value 4 or less. Cast it without paying its mana cost or put it into your hand. Put the rest on the bottom in a random order.)
```

**Current tags:** `effect.discover`, `effect.has_activated_ability`, `effect.sacrifice_creature`, `trigger.creature_dies`

### Issues

- **missing**: `effect.exile_from_graveyard`
  - **What's wrong:** "Exile up to four target cards from a single graveyard" is canonical graveyard hate.
  - **Suggested fix:** Broaden anchors in `pipeline/rules/effect.exile_from_graveyard.ts` to include "from a single graveyard" / "from target player's graveyard" phrasing.

---

## Dire Flail // Dire Blunderbuss  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Artifact — Equipment // Artifact — Equipment
**Mana cost:** (none)

**Oracle text:**

```
Equipped creature gets +2/+0.
Equip {1}
Craft with artifact {3}{R}{R} ({3}{R}{R}, Exile this artifact, Exile another artifact you control or an artifact card from your graveyard: Return this card transformed under its owner's control. Craft only as a sorcery.)

Equipped creature gets +3/+0 and has "Whenever this creature attacks, you may sacrifice an artifact other than Dire Blunderbuss. When you do, this creature deals damage equal to its power to target creature."
```

**Current tags:** `effect.deals_damage`, `effect.fight`, `effect.grants_stat_buff`, `effect.sacrifice_artifact`, `trigger.attack_or_block`

### Issues

- **false-positive**: `effect.fight`
  - **What's wrong:** This is a unilateral attack-trigger damage effect (granted via Equipment); the target creature does not deal damage back, so it is not a fight.
  - **Evidence vs reality:** `pipeline/rules/effect.fight.ts` `PATTERN_SHAPED` regex `\bcreatures?(?:\s+you control)?[^.]{0,140}?(?:each\s+)?deals?\s+damage\s+equal\s+to\s+(?:its|their)\s+power\s+to\s+target\s+creature` accepts "this creature" because `\bcreatures?` only requires a word boundary before "creature". Real fight semantics need mutual damage.
  - **Suggested fix:** Constrain `PATTERN_SHAPED` subject so `creatures?` is actually the head noun (negative lookbehind for "this " / "the " / "that " / `__self__`), or require a plural-deal frame ("creatures … each deal").

---

## Disturbed Slumber  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Instant
**Mana cost:** {1}{G}

**Oracle text:**

```
Until end of turn, target land you control becomes a 4/4 Dinosaur creature with reach and haste. It's still a land. It must be blocked this turn if able.
```

**Current tags:** `condition.cares_lands`, `effect.animate_land`, `effect.cast_noncreature_spell`, `effect.grants_haste`, `effect.is_instant_or_sorcery`

### Issues

- **missing**: `effect.grants_reach`
  - **What's wrong:** Animated land gains "reach and haste". `effect.grants_haste` fires (haste is preceded by "and"), but `effect.grants_reach` does not because Frame (e) of `effect.grants_keyword` requires `(?:,\s*|\band\s+)reach` after `with`, and here `with reach` has nothing before reach.
  - **Suggested fix:** Extend Frame (e) of `effect.grants_keyword` to also match the first keyword in the with-clause: `with\s+${kw}\b` (with bounded preceding filler) — not only the comma/and-prefixed continuation.

---

## Dowsing Device // Geode Grotto  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Artifact // Land — Cave
**Mana cost:** (none)

**Oracle text:**

```
Whenever this artifact or another artifact you control enters, up to one target creature you control gets +1/+0 and gains haste until end of turn. Then transform this artifact if you control four or more artifacts.

(Transforms from Dowsing Device.)
{T}: Add {R}.
{2}{R}, {T}: Until end of turn, target creature gains haste and gets +X/+0, where X is the number of artifacts you control. Activate only as a sorcery.
```

**Current tags:** `condition.cares_artifacts`, `effect.add_mana`, `effect.grants_haste`, `effect.grants_stat_buff`, `effect.has_activated_ability`

### Issues

- **missing**: `trigger.self_etb`
  - **What's wrong:** "Whenever this artifact or another artifact you control enters" is a combined self+other ETB trigger. The self-ETB half is not tagged.
  - **Suggested fix:** Allow `trigger.self_etb` to match the combined form `whenever this <type> or another …<type> … enters`.

- **missing**: `trigger.another_artifact_etb`
  - **What's wrong:** Same combined clause is also an "another artifact ETB" trigger, but the rule's regex doesn't cover the "whenever this artifact or another artifact …" templating.
  - **Suggested fix:** Broaden `trigger.another_artifact_etb` to also recognize `whenever this artifact or another artifact …enters` (similarly extend for creature/enchantment ETB).

---

## Echoing Deeps  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Land — Cave
**Mana cost:** (none)

**Oracle text:**

```
You may have this land enter tapped as a copy of any land card in a graveyard, except it's a Cave in addition to its other types.
{T}: Add {C}.
```

**Current tags:** `condition.cares_graveyard`, `condition.cares_lands`, `condition.cares_subtype.cave`, `effect.add_mana`, `effect.has_activated_ability`

### Issues

- **missing**: `effect.copy_permanent`
  - **What's wrong:** The card enters as a copy of any land card in a graveyard. `effect.copy_permanent`'s `ENTER_AS_COPY` regex `\benter(?:s)? as a copy of\b` fails because oracle text reads "enter **tapped** as a copy of".
  - **Suggested fix:** Update `ENTER_AS_COPY` to `\benter(?:s)?(?:\s+\w+){0,2}\s+as a copy of\b` to admit "enter tapped as a copy of" and similar modifier insertions.

---

## Explorer's Cache  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Artifact
**Mana cost:** {1}{G}

**Oracle text:**

```
This artifact enters with two +1/+1 counters on it.
Whenever a creature you control with a +1/+1 counter on it dies, put a +1/+1 counter on this artifact.
{T}: Move a +1/+1 counter from this artifact onto target creature. Activate only as a sorcery.
```

**Current tags:** `condition.cares_plus_one_counter`, `effect.counter_modified`, `effect.has_activated_ability`, `effect.plus_one_counter`

### Issues

- **missing**: `trigger.creature_dies`
  - **What's wrong:** "Whenever a creature you control with a +1/+1 counter on it dies" is a classic creature-dies trigger that doesn't fire.
  - **Evidence vs reality:** `pipeline/rules/trigger.creature_dies.ts` regex caps post-"creature" filler at 4 word tokens; here "you control with a +1/+1 counter on it dies" is ~8 tokens (and `+1/+1` contains `/` not matched by `\w`).
  - **Suggested fix:** Raise post-creature filler from `{0,4}` to `{0,10}` and tolerate `+1/+1`-style tokens (or strip "+1/+1 counter" pre-match).

---

## Fabrication Foundry  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Artifact
**Mana cost:** {1}{W}

**Oracle text:**

```
{T}: Add {W}. Spend this mana only to cast an artifact spell or activate an ability of an artifact source.
{2}{W}, {T}, Exile one or more other artifacts you control with total mana value X: Return target artifact card with mana value X or less from your graveyard to the battlefield. Activate only as a sorcery.
```

**Current tags:** `condition.cares_artifacts`, `effect.add_mana`, `effect.exile_from_graveyard`, `effect.has_activated_ability`, `effect.ramp_nonland`, `effect.reanimate`

### Issues

- **false-positive**: `effect.exile_from_graveyard`
  - **What's wrong:** The exile cost targets battlefield artifacts ("Exile one or more other artifacts you control"), not graveyard cards. The "from your graveyard" phrase belongs to the unrelated reanimate clause downstream.
  - **Evidence vs reality:** evidence was `"exile one or more other artifacts you control with total mana value x: return target artifact card with mana value x or less from your graveyard"`. The `OWN_QUANTIFIED` arm `exile one or more .+? from your graveyard(?!s*\s*[:—])` greedily spans the `: ` activation separator and the entire return clause to reach "from your graveyard" downstream.
  - **Suggested fix:** Constrain `OWN_QUANTIFIED` to stop at clause boundaries (forbid `:`, `.`, em-dash inside the `.+?` filler) so it cannot span an activation separator into a different effect.

---

## Gishath, Sun's Avatar  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Legendary Creature — Dinosaur Avatar
**Mana cost:** {5}{R}{G}{W}

**Oracle text:**

```
Vigilance, trample, haste
Whenever Gishath deals combat damage to a player, reveal that many cards from the top of your library. Put any number of Dinosaur creature cards from among them onto the battlefield and the rest on the bottom of your library in a random order.
```

**Current tags:** `condition.cares_tribe.dinosaur`, `effect.has_haste`, `effect.has_trample`, `effect.has_vigilance`, `trigger.damage_dealt`

### Issues

- **missing**: `effect.look_at_top_n`
  - **What's wrong:** "Reveal that many cards from the top of your library" is exactly the look_at_top_n mechanic, but the rule misses this word order.
  - **Evidence vs reality:** `PATTERN_PLURAL` requires "top <N> cards of [whose] library" — number BEFORE "cards". Gishath uses "<N> cards from the top of … library" (different connector).
  - **Suggested fix:** Add alt pattern `\b(?:reveal|look at) (?:\d+|x|one|...|that many) cards from the top of [\w\s']+? library\b`.

---

## Goblin Tomb Raider  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Creature — Goblin Pirate
**Mana cost:** {R}

**Oracle text:**

```
As long as you control an artifact, this creature gets +1/+0 and has haste.
```

**Current tags:** `effect.grants_haste`, `effect.grants_stat_buff`

### Issues

- **false-positive**: `effect.grants_haste`
  - **What's wrong:** Conditional self-buff ("this creature gets +1/+0 and has haste"), not granting haste to another creature. `grants_haste` is for "target creature gains haste" / "creatures you control have haste" — anthem-style grants to OTHER creatures.
  - **Evidence vs reality:** evidence `"this creature gets +1/+0 and has haste"` is self-reference.
  - **Suggested fix:** Narrow `effect.grants_haste` to exclude "this creature gets ... has X" self-buff frames.

- **missing**: `condition.cares_artifacts`
  - **What's wrong:** "As long as you control an artifact" gates the bonus on artifact count — classic `cares_artifacts` payoff.
  - **Suggested fix:** Broaden `condition.cares_artifacts` to cover "as long as you control an artifact" / "if you control an artifact".

---

## Goldfury Strider  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Artifact Creature — Golem
**Mana cost:** {4}{R}

**Oracle text:**

```
Trample
Tap two untapped artifacts and/or creatures you control: Target creature gets +2/+0 until end of turn. Activate only as a sorcery.
```

**Current tags:** `effect.grants_stat_buff`, `effect.has_trample`

### Issues

- **missing**: `effect.has_activated_ability`
  - **What's wrong:** Card has an activated ability with cost clause and colon ("Tap N untapped artifacts and/or creatures you control: Target creature gets +2/+0").
  - **Evidence vs reality:** `PROSE_ACTIVATED_PATTERN` in `pipeline/rules/effect.has_activated_ability.ts` does include the `tap` verb, but anchors at sentence start `(?:^|\.\s|\n)`. The cost-clause appears to not match — possibly because the convoke/improvise-style "tap N untapped …" prefix isn't recognized in the bounded window, or the sentence-start anchor fails after the "Trample" keyword line.
  - **Suggested fix:** Verify and broaden the prose-activated pattern so "Tap N untapped … : …" cost prefixes match (consider explicitly allowing `tap N` with a numeric word in front of the noun phrase).

---

## Growing Rites of Itlimoc // Itlimoc, Cradle of the Sun  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Legendary Enchantment // Legendary Land
**Mana cost:** (none)

**Oracle text:**

```
When Growing Rites of Itlimoc enters, look at the top four cards of your library. You may reveal a creature card from among them and put it into your hand. Put the rest on the bottom of your library in any order.
At the beginning of your end step, if you control four or more creatures, transform Growing Rites of Itlimoc.
{T}: Add {G}.
{T}: Add {G} for each creature you control.
```

**Current tags:** `effect.add_mana`, `effect.has_activated_ability`, `effect.look_at_top_n`, `trigger.beginning_of_end_step`

### Issues

- **missing**: `trigger.self_etb`
  - **What's wrong:** "When Growing Rites of Itlimoc enters" — after name normalization this should become "when __SELF__ enters", the canonical self_etb anchor, but the trigger didn't fire.
  - **Evidence vs reality:** Likely DFC normalization bug: front-face name "Growing Rites of Itlimoc" may not be substituted when only the full DFC name "Growing Rites of Itlimoc // Itlimoc, Cradle of the Sun" (or face combinations) is.
  - **Suggested fix:** Verify `stripScryfallCard` / name-normalization handles DFC face names so "Growing Rites of Itlimoc enters" → "__SELF__ enters" binds self_etb.

---

## Guardian of the Great Door  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Creature — Angel
**Mana cost:** {W}{W}

**Oracle text:**

```
As an additional cost to cast this spell, tap four untapped artifacts, creatures, and/or lands you control.
Flying
```

**Current tags:** `condition.cares_lands`, `effect.has_evasion_intrinsic`, `effect.tap`

### Issues

- **false-positive**: `effect.tap`
  - **What's wrong:** `effect.tap` is meant for "Tap target permanent" soft-control. Here, "tap four untapped artifacts, creatures, and/or lands" is a convoke/improvise-style additional cost paid before casting — not a resolution effect.
  - **Evidence vs reality:** evidence `"tap four untapped artifacts"` lives in an additional-cost clause; the card's only resolution-time ability is Flying.
  - **Suggested fix:** Narrow `effect.tap` to exclude "as an additional cost ... tap N untapped permanents" clauses; require the tap to target a permanent.

- **false-positive**: `condition.cares_lands`
  - **What's wrong:** "lands you control" appears only in the additional-cost clause; the card doesn't scale, trigger, or pay off on land count.
  - **Suggested fix:** Narrow `cares_lands` to exclude appearance inside "as an additional cost" clauses, or require an actual count/scaling reference.

---

## Huatli, Poet of Unity // Roar of the Fifth People  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Legendary Creature — Human Warrior Bard // Enchantment — Saga
**Mana cost:** (none)

**Oracle text:**

```
When Huatli enters, search your library for a basic land card, reveal it, put it into your hand, then shuffle.
{3}{R/W}{R/W}: Exile Huatli, then return her to the battlefield transformed under her owner's control. Activate only as a sorcery.
I — Create two 3/3 green Dinosaur creature tokens.
II — This Saga gains "Creatures you control have '{T}: Add {R}, {G}, or {W}.'"
III — Search your library for a Dinosaur card, reveal it, put it into your hand, then shuffle.
IV — Dinosaurs you control gain double strike and trample until end of turn.
```

**Current tags:** `condition.cares_tribe.dinosaur`, `effect.add_mana`, `effect.create_creature_token`, `effect.create_token`, `effect.grants_double_strike`, `effect.grants_trample`, `effect.has_activated_ability`, `effect.ramp_nonland`, `effect.tutors_basic_land`, `trigger.self_etb`

### Issues

- **missing**: `effect.tutors_creature`
  - **What's wrong:** Saga chapter III "Search your library for a Dinosaur card" — a Dinosaur card is a creature card. `tutors_creature` exists; `tutors_subtype.dinosaur` does not.
  - **Suggested fix:** Broaden `effect.tutors_creature` to include tribal phrasings ("search your library for a [Tribe] card") for tribes in `THEME_TRIBES`.

---

## Huatli's Final Strike  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Instant
**Mana cost:** {2}{G}

**Oracle text:**

```
Target creature you control gets +1/+0 until end of turn. It deals damage equal to its power to target creature an opponent controls.
```

**Current tags:** `effect.cast_noncreature_spell`, `effect.grants_stat_buff`, `effect.is_instant_or_sorcery`

### Issues

- **missing**: `effect.causes_damage`
  - **What's wrong:** Catalog description for `causes_damage`: 'Causes damage to be dealt via another permanent (typically "target creature you control deals damage equal to its power...")'. Exactly this card's effect, but the antecedent "target creature you control" is in a prior sentence and the second sentence uses "It deals damage equal to its power".
  - **Suggested fix:** Ensure `causes_damage` regex catches "it deals damage equal to its power" continuations where the subject was named in a prior sentence (or pre-process pronouns).

---

## Hunter's Blowgun  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Artifact — Equipment
**Mana cost:** {1}

**Oracle text:**

```
Equipped creature gets +1/+1.
Equipped creature has deathtouch during your turn. Otherwise, it has reach.
Equip {2}
```

**Current tags:** `effect.grants_deathtouch`, `effect.grants_stat_buff`

### Issues

- **missing**: `effect.grants_reach`
  - **What's wrong:** "Otherwise, it has reach" grants reach to the equipped creature.
  - **Suggested fix:** Broaden `effect.grants_reach` regex to cover "equipped creature has reach" and conditional-otherwise frames where the subject pronoun "it" refers to the equipped creature.

---

## Idol of the Deep King // Sovereign's Macuahuitl  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Artifact // Artifact — Equipment
**Mana cost:** (none)

**Oracle text:**

```
Flash
When this artifact enters, it deals 2 damage to any target.
Craft with artifact {2}{R}
When this Equipment enters, attach it to target creature you control.
Equipped creature gets +2/+0.
Equip {2}
```

**Current tags:** `effect.grants_stat_buff`, `effect.has_flash`, `trigger.self_etb`

### Issues

- **missing**: `effect.deals_damage`
  - **What's wrong:** "When this artifact enters, it deals 2 damage to any target" is unambiguously a damage effect.
  - **Evidence vs reality:** `pipeline/rules/effect.deals_damage.ts` scopes the pronoun-"it" subject via lookbehind `(?<=: )it` — only matching when "it" follows an activated-ability colon. The ETB-style ", it deals" (comma-after-trigger-clause) never matches.
  - **Suggested fix:** Add an alternation accepting "it" after `, ` inside an enter/trigger clause, e.g. `\benters, it deals \d+ (?:combat )?damage\b` (and parallel for "equal to" / X damage).

---

## Inti, Seneschal of the Sun  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Legendary Creature — Human Knight
**Mana cost:** {1}{R}

**Oracle text:**

```
Whenever you attack, you may discard a card. When you do, put a +1/+1 counter on target attacking creature. It gains trample until end of turn.
Whenever you discard one or more cards, exile the top card of your library. You may play that card until your next end step.
```

**Current tags:** `effect.counter_modified`, `effect.draws_or_discards`, `effect.exile_from_library`, `effect.grants_trample`, `effect.plus_one_counter`, `trigger.attack_or_block`

### Issues

- **missing**: `trigger.card_drawn_discarded`
  - **What's wrong:** "Whenever you discard one or more cards" is canonical card-discarded trigger that should fire.
  - **Evidence vs reality:** Rule regex in `pipeline/rules/trigger.card_drawn_discarded.ts` only allows `(?:draws?|discards?) a (?:<TYPE> )?card|<their> <first|...> card`. Does NOT accept the "one or more cards" quantifier, so this trigger silently misses on every "discard one or more" / "draw one or more" templating.
  - **Suggested fix:** Add a `one or more (?:<TYPE> )?cards?` alternative to the trigger-object pattern.

---

## Intrepid Paleontologist  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Creature — Human Druid
**Mana cost:** {1}{G}

**Oracle text:**

```
{T}: Add one mana of any color.
{2}: Exile target card from a graveyard.
You may cast Dinosaur creature spells from among cards you own exiled with this creature. If you cast a spell this way, that creature enters with a finality counter on it. (If a creature with a finality counter on it would die, exile it instead.)
```

**Current tags:** `condition.cares_tribe.dinosaur`, `effect.add_mana`, `effect.counter_modified`, `effect.exile_from_graveyard`, `effect.has_activated_ability`, `effect.ramp_nonland`

### Issues

- **missing**: `condition.cares_exile_pile`
  - **What's wrong:** "cards you own exiled with this creature" is the canonical "exile pile as resource" templating (pattern 2 in the rule's own comments — "cards exiled with __self__").
  - **Evidence vs reality:** `pipeline/rules/condition.cares_exile_pile.ts` pattern 2 is `/\bcards? exiled with __self__\b/`. Only the self-name-normalized form is recognized. Cards using "this creature" / "this artifact" instead of repeating the cardname silently miss (normalization does NOT rewrite "this creature" to `__SELF__`).
  - **Suggested fix:** Extend pattern 2 to `cards? exiled with (?:__self__|this (?:creature|artifact|enchantment|land|permanent|vehicle|equipment|saga|planeswalker))`.

---

## Inverted Iceberg // Iceberg Titan  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Artifact // Artifact Creature — Golem
**Mana cost:** (none)

**Oracle text:**

```
When this artifact enters, mill a card, then draw a card. (To mill a card, put the top card of your library into your graveyard.)
Craft with artifact {4}{U}{U} ({4}{U}{U}, Exile this artifact, Exile another artifact you control or an artifact card from your graveyard: Return this card transformed under its owner's control. Craft only as a sorcery.)

Whenever this creature attacks, you may tap or untap target artifact or creature.
```

**Current tags:** `effect.draws_or_discards`, `effect.tap`, `effect.untap`, `trigger.attack_or_block`, `trigger.self_etb`

### Issues

- **missing**: `effect.mill`
  - **What's wrong:** "mill a card" is canonical modern mill wording.
  - **Evidence vs reality:** `pipeline/rules/effect.mill.ts` defines `NUM = (?:\d+|one|two|...|twenty)`. The singular article "a" is not in NUM, so `mills? a cards?` never matches. Many recent cards use "mill a card" exclusively.
  - **Suggested fix:** Add `a|an` to the alternation, e.g. `mills? (?:a|an|<NUM>) cards?`.

---

## Itzquinth, Firstborn of Gishath  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Legendary Creature — Dinosaur
**Mana cost:** {R}{G}

**Oracle text:**

```
Haste
When Itzquinth enters, you may pay {2}. When you do, target Dinosaur you control deals damage equal to its power to another target creature.
```

**Current tags:** `condition.cares_tribe.dinosaur`, `effect.has_haste`, `trigger.self_etb`

### Issues

- **missing**: `effect.fight` and `effect.causes_damage`
  - **What's wrong:** "target Dinosaur you control deals damage equal to its power to another target creature" is fight-shaped removal.
  - **Evidence vs reality:** Both `pipeline/rules/effect.fight.ts` (`PATTERN_SHAPED`) and `pipeline/rules/effect.causes_damage.ts` (`CREATURE_PHRASE`) require the subject noun to literally be "creature(s)". A tribe-name subject ("Dinosaur") is unrecognized.
  - **Suggested fix:** Allow a single capitalized tribe word (from `THEME_TRIBES`) as an alternative subject in both rules' subject patterns.

---

## Kitesail Larcenist  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Creature — Human Pirate
**Mana cost:** {2}{U}

**Oracle text:**

```
Flying, ward {1}
When this creature enters, for each player, choose up to one other target artifact or creature that player controls. For as long as this creature remains on the battlefield, the chosen permanents become Treasure artifacts with "{T}, Sacrifice this artifact: Add one mana of any color" and lose all other abilities.
```

**Current tags:** `effect.add_mana`, `effect.has_activated_ability`, `effect.has_evasion_intrinsic`, `effect.has_ward`, `effect.ramp_nonland`, `effect.sacrifice_artifact`, `trigger.self_etb`

### Issues

- **false-positive**: `effect.has_activated_ability`, `effect.add_mana`, `effect.ramp_nonland`, `effect.sacrifice_artifact`
  - **What's wrong:** All four match on text inside the quoted granted ability that the chosen permanents *become* (`"{T}, Sacrifice this artifact: Add one mana of any color"`). Kitesail itself has no activated ability, produces no mana, and does not sacrifice. The rules do not skip text inside paired quotes.
  - **Evidence vs reality:** evidence for `has_activated_ability` is `"{t}, sacrifice this artifact:"` — string is wrapped in the quotes of the granted Treasure ability. Same root cause for the other three.
  - **Suggested fix:** Strip (or skip) quoted granted-ability text before scanning for colon-frames and similar effect anchors. Single fix addresses all four FPs here.

---

## Magmatic Galleon  <!-- audited 2026-05-25, ruleVersion v0.13.3 -->

**Type:** Artifact — Vehicle
**Mana cost:** {3}{R}{R}

**Oracle text:**

```
When this Vehicle enters, it deals 5 damage to target creature an opponent controls.
Whenever one or more creatures your opponents control are dealt excess noncombat damage, create a Treasure token.
Crew 2
```

**Current tags:** `effect.create_token`, `effect.create_treasure`, `trigger.self_etb`

### Issues

- **missing**: `effect.deals_damage`
  - **What's wrong:** "When this Vehicle enters, it deals 5 damage to target creature" is unambiguously a damage effect.
  - **Evidence vs reality:** Same root cause as Idol of the Deep King: `pipeline/rules/effect.deals_damage.ts` scopes the pronoun-"it" subject via lookbehind `(?<=: )it`, so the ETB-style ", it deals" templating never matches.
  - **Suggested fix:** Add an alternation accepting "it" after `, ` inside an enter/trigger clause (single fix benefits both cards above).

- **missing**: `trigger.damage_dealt`
  - **What's wrong:** "Whenever one or more creatures your opponents control are dealt excess noncombat damage" is a passive-voice damage trigger.
  - **Evidence vs reality:** `pipeline/rules/trigger.damage_dealt.ts` requires `whenever ... deals damage` (active voice only).
  - **Suggested fix:** Add `whenever (?:[^,.]*?) (?:is|are) dealt (?:\w+ )?damage` as a second alternative.

---

## Systemic patterns observed

These cut across many cards in the audited batch. Fixing the rule or adding the new tag in one place addresses every card in the bucket.

### Coverage gaps (tags that don't exist in the catalog at all)

- **Descend (LCI ability word / gated trigger)** — no `condition.descend` exists. Cards in this batch alone: Brass's Tunnel-Grinder, Broodrage Mycoid, Canonized in Blood, Child of the Volcano, Chupacabra Echo, Coati Scavenger, Corpses of the Lost, Council of Echoes, Deep Goblin Skulltaker, Didact Echo, Echo of Dusk, Enterprising Scallywag, Frilled Cave-Wurm, Join the Dead, Malamet Veteran. Mirrors the existing `condition.celebration` pattern. Recommend `condition.descend` matching `if you descended this turn` and the ability-word `(?:fathomless )?descend(?: \d+)? —`. Note Deep Goblin Skulltaker doesn't even get `condition.cares_graveyard` (reminder text is stripped before tagging) so the signal is entirely lost without a dedicated tag.

- **Pirate tribe** — not in `pipeline/themes.ts` `THEME_TRIBES`. Cards in batch referencing Pirates as a tribal payoff: Breeches, Eager Pillager ("Whenever a Pirate you control attacks"), Captain Storm, Cosmium Raider ("put a +1/+1 counter on target Pirate you control"). Recommend adding `pirate`.

- **Skeleton tribe** — not in `THEME_TRIBES`. Corpses of the Lost has "Skeletons you control get +1/+0 and have haste" — pure tribal anthem.

- **Map tokens** — Treasure / Food / Clue / Role all have typed tags (`effect.create_treasure` etc.); `effect.create_map` does not. Cards in batch: Fanatical Offering, Get Lost, Kellan, Daring Traveler // Journey On.

- **Craft mechanic (LCI)** — no `effect.has_craft`. Cards in batch: Braided Net, Clay-Fired Bricks, Dire Flail, Idol of the Deep King, Inverted Iceberg, Kaslem's Stonetree.

- **Equip / Reconfigure keyword as activated ability** — Equip's "{N}: Attach to target creature you control" lives only in reminder text (stripped pre-tag), so `effect.has_activated_ability` doesn't fire on Equipment cards that have no other activated ability. Cards in batch: Hunter's Blowgun, Malamet Scythe. Family-level (same hole applies to Reconfigure, Cycling-without-cost, etc.).

- **Printed-keyword `has_*` family is incomplete** — `effect.has_indestructible`, `effect.has_hexproof`, `effect.has_menace`, `effect.has_flying`, `effect.has_double_strike` do not exist. `has_evasion_intrinsic` umbrella collapses flying/menace/intimidate distinctions; indestructible / hexproof / menace / double strike are catalog-invisible for "printed" purposes. (`grants_*` siblings already exist for indestructible / hexproof / double strike.) Cards in batch: Diamond Pick-Axe (indestructible), Deep Goblin Skulltaker (menace).

- **Cheat-into-play family** — no `effect.cheat_into_play` / `effect.put_card_onto_battlefield`. Sneak Attack / Elvish Piper / Gishath / See the Unwritten / Selvala's Stampede / Ghalta, Stampede Tyrant all share this "put card from hand/library/exile directly onto the battlefield" frame. Reanimate covers graveyard→battlefield only.

- **Transform (DFC) effect** — no `effect.transform` tag. Multiple DFCs in batch self-transform; downstream consumers can't tell.

- **Impulse draw** — no `effect.impulse_draw` for "exile the top card. You may play it this turn / until your next end step." Cards in batch: Breeches, Inti.

- **"Left battlefield this turn" condition** — only `condition.cares_creatures_died_this_turn` exists. The broader "creature that left the battlefield under your control this turn" (Kutzil's Flanker) — sacrifice-aristocrat axis — silently misses.

- **Stax-style restrictions** — "Your opponents can't cast spells during your turn" / "Defense Grid" / "Aven Mindcensor" family has no tag. Kutzil, Malamet Exemplar in batch.

- **Loses-life-self (drawback)** — only `effect.life_changed` exists. A finer-grained "you lose N life" drawback tag would help pair lifeloss-matters payoffs. Grasping Shadows in batch (low-priority note).

### Precision bugs (existing rules that over-/under-match systemically)

- **Bounce family ignores "from … graveyard" qualifier in the `permanent` arm.** `effect.bounce_*` rules all have a `PATTERN_BROAD` (or equivalent) arm that matches `permanents?` without the graveyard guard their `PATTERN_RETURN_OWN` has. Coati Scavenger fires all six. Fix once: add the same negative lookahead to every broad arm.

- **`trigger.attack_or_block` over-matches on "attacking player" prose.** Contested Game Ball. Needs an anchor requiring "{creature} attacks/blocks", not bare "attack" / "attacking".

- **`effect.tap` fires inside additional-cost / convoke-rider clauses.** Caparocti Sunborn, Guardian of the Great Door. The cost-vs-effect gate looks for a `:` only, missing the "as an additional cost" frame and the in-body trigger-rider frame. Suggested: require `target` before the tapped noun, or add explicit guards for additional-cost / "you may tap … you control" phrasings.

- **`effect.fight` PATTERN_SHAPED matches "this creature deals damage equal to its power to target creature" unilateral damage.** Dire Flail (Equipment-granted attack trigger). Subject `\bcreatures?` accepts "this creature" via word boundary. Fix: negative lookbehind for "this " / "the " / "that " / `__self__` before "creature".

- **`effect.deals_damage` `IT` subject lookbehind only matches `(?<=: )it`.** Misses every "When this <type> enters, it deals N damage" ETB-burn frame. Idol of the Deep King, Magmatic Galleon. Add `, it deals` alternation.

- **`trigger.damage_dealt` is active-voice only.** Passive "are dealt … damage" silently misses (Magmatic Galleon's excess-damage trigger).

- **`effect.grants_evasion` description claims "to other creatures or tokens it creates" but the rule fires on conditional self-grants.** Didact Echo. Either split into two tags or constrain to require an other-creature subject.

- **`effect.copy_permanent` description claims "creates a token that is a copy"** but rule fires on in-place clone effects ("become a copy"). Deepfathom Echo. Broaden description, or split `create_copy_token` vs `clone_in_place`.

- **`effect.copy_permanent` ENTER_AS_COPY misses "enter tapped as a copy".** Echoing Deeps. Insert `(?:\s+\w+){0,2}` between `enter(?:s)?` and `as a copy of`.

- **`condition.cares_tribe` `stripFraming` window `{1,7}` is too tight for modern color-laden token descriptions.** Canonized in Blood ("4/3 white and black Vampire Demon creature token") leaks "vampire". Bump to `{1,10}` or `{1,12}`.

- **`effect.grants_keyword` Frame (e) requires a comma/and before the keyword in the with-clause.** "becomes a 4/4 Dinosaur creature with reach and haste" loses `grants_reach` (haste fires via the "and reach" arm). Disturbed Slumber.

- **`effect.grants_haste` (and likely the rest of `grants_<keyword>` family) doesn't match "<Tribe> you control … have/has haste" anthems.** Corpses of the Lost. Allow tribe nouns as subjects.

- **`effect.grants_*` family doesn't match conditional self-buff "this creature gets +X/+Y and has haste".** Goblin Tomb Raider. Conditional self-gain is a different mechanic from anthem-grant; either split or add a self-exclusion.

- **`effect.grants_haste` (and likely `grants_*`) doesn't match "becomes a … creature with haste" land-animation frames.** Cosmium Confluence mode 2.

- **`effect.grants_reach` doesn't match "equipped creature has reach" / "Otherwise, it has reach" conditional frames.** Hunter's Blowgun.

- **`effect.exile_from_graveyard` OWN_QUANTIFIED greedy `.+?` spans `:` activation-separator into a different effect.** Fabrication Foundry. Constrain to forbid `:` / `.` / em-dash in the filler.

- **`effect.exile_from_graveyard` misses "from a single graveyard" / "from target player's graveyard".** Digsite Conservator.

- **`effect.tutors_basic_land` requires the literal word "land" — misses "basic Plains card" / "basic Island card" / etc.** Clay-Fired Bricks.

- **`effect.tutors_creature` doesn't match tribal-card searches.** Huatli, Poet of Unity chapter III "Search your library for a Dinosaur card" silently misses.

- **`effect.ramp_nonland` doesn't handle "look at top N, put a land onto the battlefield" frames.** Kaslem's Stonetree, Cosmium Confluence mode 1.

- **`effect.mill` doesn't accept the article "a" as a count.** "mill a card" (modern singular templating, used widely) silently misses. Inverted Iceberg.

- **`effect.debuff_minus_n` requires both stat slots to be negative.** Misses power-only debuffs (-N/-0). Cogwork Wrestler.

- **`effect.board_wipe` is keyed on `(?:destroy|exile)\s+(?:all|each)`.** Sacrifice-shaped mass removal ("each player sacrifices all other creatures they control") unrepresented. Bringer of the Last Gift.

- **`effect.pacify` doesn't check for "this turn" / "until end of turn" qualifier.** One-turn combat riders ("target creature can't block this turn") fire the same tag as permanent Pacifism. Breeches, Eager Pillager.

- **`trigger.creature_dies` post-creature filler cap `{0,4}` too tight; doesn't tolerate `+1/+1`-style tokens.** "creature you control with a +1/+1 counter on it dies" silently misses. Explorer's Cache.

- **`trigger.card_drawn_discarded` doesn't accept "one or more cards" quantifier.** Inti, Seneschal of the Sun.

- **`trigger.self_etb` and `trigger.another_artifact_etb` (and likely sibling another_*_etb) don't recognize the combined "Whenever this artifact or another artifact … enters" templating.** Dowsing Device. Common Bloomburrow/OTJ pattern.

- **`trigger.self_etb` may not normalize DFC front-face names.** Growing Rites of Itlimoc's "When Growing Rites of Itlimoc enters" doesn't fire self_etb — possibly because name substitution only handles the combined "//" name. Worth verifying `stripScryfallCard`.

- **`condition.cares_exile_pile` pattern 2 only matches `__self__` form, missing "this creature" / "this artifact" antecedents.** Intrepid Paleontologist.

- **Granted-ability quotes are scanned for colon-frames.** Kitesail Larcenist's "become Treasure artifacts with \"{T}, Sacrifice this artifact: Add one mana of any color\"" produces 4 false positives: `has_activated_ability`, `add_mana`, `ramp_nonland`, `sacrifice_artifact`. Single fix: strip text inside paired quotes before scanning for effects/activation costs.

- **`condition.cares_lands` fires on "lands you control" inside additional-cost clauses without scaling/payoff.** Guardian of the Great Door.
