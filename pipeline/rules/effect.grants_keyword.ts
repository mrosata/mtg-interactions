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
  // Three grant frames:
  //   (a) "[subject] gains <kw>"              — temporary grant ("gains haste until end of turn")
  //   (b) "[subject] creature(s) (?:you control )?(?:has|have) <kw>" — anthem grant
  //   (c) "creatures? you (?:control|don't control) (?:has|have) <kw>" — broad anthem (no leading qualifier)
  // The subject in (a) and (b) is any noun phrase — narrowing it would risk
  // missing creative templating. The trade-off is that "gains <kw>" alone is
  // strongly indicative of a grant (the keyword isn't intrinsic if it's being
  // "gained" — that's the literal MTG meaning).
  const kw = spelling;
  const re = new RegExp(
    [
      `\\bgains?\\s+${kw}\\b`,
      // Allow short filler between "creature" and "(has|have)" so conjunctive
      // grants match: "Enchanted creature gets +1/+1 and has trample".
      `\\b(?:other|target|enchanted|equipped|all|each)\\s+(?:[\\w\\-]+\\s+){0,4}?creatures?[^.]{0,50}?(?:has|have)\\s+${kw}\\b`,
      `\\bcreatures?\\s+(?:you control|you don't control|an opponent controls)\\s+(?:has|have)\\s+${kw}\\b`,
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
