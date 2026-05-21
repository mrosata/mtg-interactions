// pipeline/rules/trigger.tapped_or_untapped.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'trigger.tapped_or_untapped',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever (?:[^.]*?) (?:becomes tapped|becomes untapped|is tapped|is untapped)/);
    return m ? { evidence: m[0] } : false;
  },
};
