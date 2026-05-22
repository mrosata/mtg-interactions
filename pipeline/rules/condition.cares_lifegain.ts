// pipeline/rules/condition.cares_lifegain.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'condition.cares_lifegain',
  axis: 'condition',
  label: 'Cares about lifegain',
  description: 'Triggers or scales off life being gained.',
  pairsWith: ['effect.life_changed'],
};

// "Cares about life being gained" — distinct from effect.life_changed which is
// the *act* of gaining/losing life. Common phrasings:
//   "whenever you gain life..."          (the trigger workhorse)
//   "whenever a player gains life..."
//   "whenever you gain N or more life..."
//   "if you gained life this turn..."
//   "for each life you gained this turn..."
// Must NOT match "gains lifelink" (keyword-gain, false-positive bait).
const PATTERNS = [
  // "whenever/if/when ... gain(s|ed) [N|X] [or more] life"
  /\b(?:whenever|if|when) [\w\s]+? gain(?:ed|s)? (?:\d+ |x )?(?:or more )?life\b/,
  // "for each [N] life ... gained" — quantity-scaling phrasing
  /\bfor each (?:\d+ )?life [\w\s]+? gained\b/,
];

export const rule: Rule = {
  id: 'condition.cares_lifegain',
  axis: 'condition',
  match: (t) => {
    for (const re of PATTERNS) {
      const m = t.match(re);
      if (m) return { evidence: m[0] };
    }
    return false;
  },
  nearMiss: { anchors: ['gain', 'gained', 'gains'], proximity: ['life'], window: 6 },
};
