// pipeline/rules/trigger.counter_changed.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'trigger.counter_changed',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever (?:a |one or more )?(?:\+1\/\+1 |-1\/-1 )?counters? (?:is|are) (?:placed|put|removed)/);
    return m ? { evidence: m[0] } : false;
  },
};
