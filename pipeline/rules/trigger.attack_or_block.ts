// pipeline/rules/trigger.attack_or_block.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'trigger.attack_or_block',
  axis: 'trigger',
  label: 'Triggers on attack or block',
  description: 'Triggers when a creature attacks or blocks.',
  pairsWith: [],
};

export const rule: Rule = {
  id: 'trigger.attack_or_block',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever (?:[^.]*?) (?:attacks?|blocks?|becomes blocked)/);
    return m ? { evidence: m[0] } : false;
  },
};
