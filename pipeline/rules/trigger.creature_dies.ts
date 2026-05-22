// pipeline/rules/trigger.creature_dies.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'trigger.creature_dies',
  axis: 'trigger',
  label: 'Triggers on creature death',
  description: 'Has an ability that triggers when a creature dies.',
  pairsWith: ['effect.sacrifice_permanent', 'effect.deals_damage', 'effect.exile_from_battlefield'],
};

export const rule: Rule = {
  id: 'trigger.creature_dies',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever (?:a |another )?creature(?:\s+\w+){0,3}\s+dies/);
    return m ? { evidence: m[0] } : false;
  },
};
