// pipeline/rules/trigger.attack_or_block.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'trigger.attack_or_block',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever (?:[^.]*?) (?:attacks?|blocks?|becomes blocked)/);
    return m ? { evidence: m[0] } : false;
  },
};
