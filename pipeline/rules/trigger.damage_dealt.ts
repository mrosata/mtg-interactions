// pipeline/rules/trigger.damage_dealt.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'trigger.damage_dealt',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever (?:[^.]*?)deals (?:\w+ )?damage/);
    return m ? { evidence: m[0] } : false;
  },
};
