// pipeline/rules/effect.counter_modified.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.counter_modified',
  axis: 'effect',
  label: 'Adds or removes counters',
  description: 'Places or removes counters.',
  pairsWith: ['trigger.counter_changed'],
};

export const rule: Rule = {
  id: 'effect.counter_modified',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/(?:put|place|remove) (?:a |\d+ )?(?:\+1\/\+1 |-1\/-1 |charge |loyalty )?counters?/);
    return m ? { evidence: m[0] } : false;
  },
};
