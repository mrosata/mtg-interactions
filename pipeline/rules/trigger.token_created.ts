// pipeline/rules/trigger.token_created.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'trigger.token_created',
  axis: 'trigger',
  label: 'Triggers on token creation',
  description: 'Triggers when one or more tokens are created.',
  pairsWith: ['effect.create_token'],
};

export const rule: Rule = {
  id: 'trigger.token_created',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever (?:a |one or more )?tokens?(?:\s+\w+){0,3}\s+(?:is|are) created/);
    return m ? { evidence: m[0] } : false;
  },
};
