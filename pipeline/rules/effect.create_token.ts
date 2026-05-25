// pipeline/rules/effect.create_token.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.create_token',
  axis: 'effect',
  label: 'Creates tokens',
  description: 'Creates one or more tokens of any kind (creatures, Treasures, Roles, etc.).',
  pairsWith: ['trigger.token_created'],
};

export const rule: Rule = {
  id: 'effect.create_token',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/creates? (?:a |an |\d+ )?(?:[a-z0-9\/+\- ]+? )?token/);
    return m ? { evidence: m[0] } : false;
  },
};
