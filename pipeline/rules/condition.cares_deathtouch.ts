// pipeline/rules/condition.cares_deathtouch.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'condition.cares_deathtouch',
  axis: 'condition',
  label: 'Cares about deathtouch',
  description: 'References deathtouch creatures as a payoff group.',
  pairsWith: ['effect.has_deathtouch'],
};

// Payoff phrasings that scope to a group of deathtouch creatures:
//   "creatures with deathtouch"
//   "creature with deathtouch"
//   "creatures you control with deathtouch"
// The brief allows the bare "with deathtouch" — distinguishable from
// "gains deathtouch" because granting doesn't use "with" as a connector.
const PATTERN = /\b(?:creatures? )?(?:you control )?with deathtouch\b/;

export const rule: Rule = {
  id: 'condition.cares_deathtouch',
  axis: 'condition',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['with'], proximity: ['flying', 'menace', 'deathtouch'], window: 3 },
};
