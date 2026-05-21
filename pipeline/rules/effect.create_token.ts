// pipeline/rules/effect.create_token.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'effect.create_token',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/create (?:a |an |\d+ )?(?:[a-z0-9\/+\- ]+? )?token/);
    return m ? { evidence: m[0] } : false;
  },
};
