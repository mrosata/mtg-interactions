// pipeline/rules/effect.deals_damage.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'effect.deals_damage',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/__self__ deals \d+ damage/);
    return m ? { evidence: m[0] } : false;
  },
};
