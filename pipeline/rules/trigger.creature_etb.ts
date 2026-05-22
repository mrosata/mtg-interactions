// pipeline/rules/trigger.creature_etb.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'trigger.creature_etb',
  axis: 'trigger',
  label: 'Triggers on creature ETB',
  description: 'Has an ability that triggers when a creature enters the battlefield.',
  pairsWith: ['effect.create_creature_token', 'effect.reanimate', 'effect.bounce_or_blink'],
};

export const rule: Rule = {
  id: 'trigger.creature_etb',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever (?:a |another )?creature(?:\s+\w+){0,3}\s+enters/);
    return m ? { evidence: m[0] } : false;
  },
};
