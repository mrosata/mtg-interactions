// pipeline/rules/effect.ramp_nonland.ts
//
// A non-Land card that adds mana — i.e. a "mana dork," ramp creature, ritual,
// or mana-producing artifact/enchantment. Distinguishes the 187 ramp sources
// from the 1000+ lands also tagged with `effect.add_mana`, so the deck-builder
// query "what are my ramp options?" returns useful results.
//
// Patterns are intentionally identical to `effect.add_mana` — see that file
// for rationale. The only added constraint is `!types.includes('Land')`.
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.ramp_nonland',
  axis: 'effect',
  label: 'Ramp (non-land mana source)',
  description:
    'A non-Land card that adds mana — mana dork, ramp creature, ritual, or mana rock. Companion to `effect.add_mana` but excludes lands.',
  pairsWith: ['condition.cares_high_mana_value'],
  category: 'theme',
};

const PATTERNS = [
  /\badds?\s+(?:[\w\s]{0,30}?)?\{[wubrgcxs0-9]\}/,
  /\badds?\s+(?:an additional\s+)?(?:\d+|x|one|two|three|four|five|six|seven|eight|nine|ten|that much|that many)\s+mana\s+(?:of\s+(?:any|the|that|the\s+chosen)|in\s+any)\b/,
];

export const rule: Rule = {
  id: 'effect.ramp_nonland',
  axis: 'effect',
  matchCard: (card, normalizedText) => {
    if (card.types.includes('Land')) return false;
    for (const re of PATTERNS) {
      const m = normalizedText.match(re);
      if (m) return { evidence: m[0] };
    }
    return false;
  },
};
