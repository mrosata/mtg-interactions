// pipeline/rules/condition.cares_evasion.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'condition.cares_evasion',
  axis: 'condition',
  label: 'Cares about evasion',
  description: 'References creatures with flying, menace, or intimidate as a payoff group.',
  pairsWith: ['effect.has_evasion_intrinsic', 'effect.grants_evasion'],
};

// Payoff phrasings that scope to a group of evasion-keyworded creatures:
//   "creatures with flying"  / "creature with menace"
//   "creatures you control with flying"
//   "flying creatures you control"
// The "X creatures you control" form is restricted to known evasion keywords so
// it doesn't fire on "blue creatures you control" etc.
const PATTERNS = [
  /\bcreatures? (?:you control )?with (?:flying|menace|intimidate)\b/,
  /\b(?:flying|menace|intimidate) creatures? you control\b/,
];

export const rule: Rule = {
  id: 'condition.cares_evasion',
  axis: 'condition',
  match: (t) => {
    for (const re of PATTERNS) {
      const m = t.match(re);
      if (m) return { evidence: m[0] };
    }
    return false;
  },
  nearMiss: { anchors: ['with'], proximity: ['flying', 'menace', 'deathtouch'], window: 3 },
};
