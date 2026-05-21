// pipeline/rules/trigger.token_created.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'trigger.token_created',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever (?:a |one or more )?tokens?(?:\s+\w+){0,3}\s+(?:is|are) created/);
    return m ? { evidence: m[0] } : false;
  },
};
