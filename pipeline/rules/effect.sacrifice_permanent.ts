// pipeline/rules/effect.sacrifice_permanent.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.sacrifice_permanent',
  axis: 'effect',
  label: 'Sacrifices a permanent',
  description: 'Sacrifices a permanent as part of its cost or effect.',
  pairsWith: ['trigger.creature_dies', 'trigger.permanent_leaves_battlefield'],
};

export const rule: Rule = {
  id: 'effect.sacrifice_permanent',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/sacrifice (?:a |an |target )?(?:creature|artifact|enchantment|permanent|land|planeswalker)/);
    return m ? { evidence: m[0] } : false;
  },
};
