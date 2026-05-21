// pipeline/rules/trigger.life_changed.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'trigger.life_changed',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever (?:you|an opponent|a player) (?:gains?|loses?) life/);
    return m ? { evidence: m[0] } : false;
  },
};
