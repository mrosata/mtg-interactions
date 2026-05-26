// pipeline/rules/effect.grants_keyword.ts
//
// Parametric: one tag per intrinsic keyword that can be GRANTED (temporary or
// anthem-style perpetual). Distinct from `effect.has_<keyword>` which is the
// card's own printed keyword. Flying and menace are covered by the broader
// `effect.grants_evasion`, so they're excluded here.
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

// tag id slug → oracle-text spelling. Slugs use underscores so they're stable
// catalog ids; spellings are what appears in normalized oracle text.
const GRANTABLE_KEYWORDS: { slug: string; spelling: string }[] = [
  { slug: 'haste', spelling: 'haste' },
  { slug: 'trample', spelling: 'trample' },
  { slug: 'lifelink', spelling: 'lifelink' },
  { slug: 'deathtouch', spelling: 'deathtouch' },
  { slug: 'first_strike', spelling: 'first strike' },
  { slug: 'double_strike', spelling: 'double strike' },
  { slug: 'vigilance', spelling: 'vigilance' },
  { slug: 'hexproof', spelling: 'hexproof' },
  { slug: 'indestructible', spelling: 'indestructible' },
  { slug: 'reach', spelling: 'reach' },
  { slug: 'prowess', spelling: 'prowess' },
];

// What the family pairs with on the consumer side. Most grants pair with the
// matching `condition.cares_<kw>` if one exists. For the keywords without a
// "cares about X" condition tag (most of them), the grants tag still exists
// for the deck-graph axis but has no edges until those conditions are authored.
const PAIRINGS: Record<string, string[]> = {
  haste: [],
  trample: [],
  lifelink: ['condition.cares_lifegain'],
  deathtouch: ['condition.cares_deathtouch'],
  first_strike: [],
  double_strike: [],
  vigilance: [],
  hexproof: [],
  indestructible: [],
  reach: ['condition.cares_evasion'],
  prowess: [],
};

function makeRule(slug: string, spelling: string): Rule {
  // Five grant frames:
  //   (a) "[subject] gains <kw>"              — temporary grant ("gains haste until end of turn")
  //   (b) "[subject] creature(s) (?:you control )?(?:has|have) <kw>" — anthem
  //       OR conditional self-grant ("this creature has trample as long as…")
  //   (c) "creatures? you (?:control|don't control) (?:has|have) <kw>" — broad anthem
  //   (d) "__self__ [filler] (?:has|have|gains?) <kw>" — bare-self conditional grant
  //   (e) "is (?:a|an)? [type] with … <kw>" — type-transformation grant
  //       (Goddric "is a Dragon with…flying", Werewolf transforms, copy effects)
  // The subject in (a) and (b) is any noun phrase — narrowing it would risk
  // missing creative templating. The trade-off is that "gains <kw>" alone is
  // strongly indicative of a grant (the keyword isn't intrinsic if it's being
  // "gained" — that's the literal MTG meaning).
  const kw = spelling;
  const re = new RegExp(
    [
      `\\bgains?\\s+${kw}\\b`,
      // Frame (b): added `this` to qualifier set so "this creature has trample
      // as long as…" (Grand Ball Guest, Gallant Pie-Wielder) matches.
      `\\b(?:other|target|enchanted|equipped|all|each|this)\\s+(?:[\\w\\-]+\\s+){0,4}?creatures?[^.]{0,50}?(?:has|have)\\s+${kw}\\b`,
      `\\bcreatures?\\s+(?:you control|you don't control|an opponent controls)\\s+(?:has|have)\\s+${kw}\\b`,
      // Frame (d): bare __SELF__ subject. Limit filler to 50 chars to avoid
      // crossing sentence boundaries via "and/with" chains.
      `\\b__self__[^.]{0,50}?(?:has|have|gains?)\\s+${kw}\\b`,
      // Frame (e): "is/becomes a [stats] [type] with …, <kw>". The <kw>
      // appears after a comma or "and " inside the with-clause. The
      // pre-"with" filler accepts stats (4/4), type words (angel), and
      // hyphens. Cap filler at 80 chars in the with-clause to stay within
      // the clause and not span sentences.
      `\\b(?:is|becomes)\\s+(?:a\\s+|an\\s+)?[\\w\\-/ ]{1,40}?with\\s+[^.]{0,80}?(?:,\\s*|\\band\\s+)${kw}\\b`,
      // Frame (f): comma-list continuation of a "has/have/gains" grant.
      // Syr Ginger ("__self__ has trample, hexproof, and haste …") — for KWs
      // after the first, the verb-adjacent pattern (Frame d) doesn't fire.
      // Each list item is a single word (optionally "<kw> strike"), comma-
      // separated, with optional "and" before the final item. Anchored on the
      // verb to avoid matching bare printed-keyword lines like "flying, trample".
      `\\b(?:has|have|gains?)\\s+[a-z]+(?:\\s+strike)?\\s*,\\s+(?:[a-z]+(?:\\s+strike)?\\s*,\\s+)?(?:and\\s+)?${kw}\\b`,
      // Frame (f2): 2-item list joined by bare "and" (no comma) — Water Wings
      // ("gains flying and hexproof"). Same verb anchor as Frame (f), but the
      // separator is "<kw> and" rather than "<kw>, [...,] and".
      `\\b(?:has|have|gains?)\\s+[a-z]+(?:\\s+strike)?\\s+and\\s+${kw}\\b`,
      // Frame (g): keyword baked into a token-creation clause — "create a
      // 2/2 white Knight creature token with vigilance" (Virtue of Loyalty).
      // The token IS the granted permanent; the kw applies to it.
      `\\bcreates?\\s+[^.]{0,80}?tokens?\\s+(?:with|that has|that have)\\s+[^.]{0,80}?${kw}\\b`,
      // Frame (g2): keyword in a "create a token … (?:and )?has <kw>"
      // continuation. The Apprentice's Folly creates a copy-token whose
      // properties trail a comma-list ending in "and has haste". Bounded by
      // 160 chars from "tokens?" to "has <kw>" to admit "that's a copy of it,
      // except it isn't legendary, is a Reflection in addition to its other
      // types, and has haste".
      `\\bcreates?\\s+[^.]{0,160}?tokens?\\s+[^.]{0,160}?\\b(?:and\\s+)?(?:has|have|gains?)\\s+${kw}\\b`,
      // Frame (h): spell-grants — "instant/sorcery/spells you control have
      // <kw>" (Heartflame Duelist). The keyword applies to a spell rather
      // than a creature. Lifelink is the common case; the frame applies
      // uniformly to all grantable keywords (deathtouch on a spell is also
      // a real thing — Lazav variants).
      `\\b(?:instant(?:\\s+and\\s+sorcery)?|sorcery|noncreature)?\\s*spells?\\s+you control\\s+(?:has|have|gains?)\\s+${kw}\\b`,
    ].join('|'),
  );
  return {
    id: `effect.grants_${slug}`,
    axis: 'effect',
    match: (t) => {
      const m = t.match(re);
      return m ? { evidence: m[0] } : false;
    },
    nearMiss: { anchors: [kw], proximity: ['gain', 'have', 'has'], window: 4 },
  };
}

export const rules: Rule[] = GRANTABLE_KEYWORDS.map(({ slug, spelling }) => makeRule(slug, spelling));

export const tagDefs: TagDef[] = GRANTABLE_KEYWORDS.map(({ slug, spelling }) => ({
  tagId: `effect.grants_${slug}`,
  axis: 'effect',
  label: `Grants ${spelling}`,
  description: `Grants the ${spelling} keyword to one or more creatures (temporary or perpetual). Distinct from \`effect.has_${slug}\` which flags the card's own printed keyword.`,
  pairsWith: PAIRINGS[slug] ?? [],
}));
