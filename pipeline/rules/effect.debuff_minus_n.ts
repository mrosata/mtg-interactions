// pipeline/rules/effect.debuff_minus_n.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.debuff_minus_n',
  axis: 'effect',
  label: 'Applies a -N/-N debuff',
  description:
    'Gives a creature -N/-N until end of turn (can kill via toughness ≤ 0).',
  pairsWith: ['trigger.creature_dies'],
};

// "-N/-N" where both N are positive integers (so toughness drops), or "-X/-X".
// We exclude "-N/-0" (no toughness kill) and "-0/-N" by requiring the digit
// after the second minus to be 1-9. The "/-" is anchored to "-" on both sides
// so "+1/-1" (asymmetric pump) is not matched.
const PATTERN = /(?:^|[\s(])-(?:[1-9]\d*\/-[1-9]\d*|x\/-x)\b/;

export const rule: Rule = {
  id: 'effect.debuff_minus_n',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['gets', 'get'], proximity: ['-'], window: 4 },
};
