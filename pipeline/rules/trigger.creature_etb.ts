// pipeline/rules/trigger.creature_etb.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'trigger.creature_etb',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever (?:a |another )?creature(?:\s+\w+){0,3}\s+enters/);
    return m ? { evidence: m[0] } : false;
  },
};
