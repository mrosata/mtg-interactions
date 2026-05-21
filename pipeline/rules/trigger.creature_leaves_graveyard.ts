// pipeline/rules/trigger.creature_leaves_graveyard.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'trigger.creature_leaves_graveyard',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever (?:a |one or more )?cards? (?:leaves?|is exiled from|are exiled from) (?:a |your )?graveyard/);
    return m ? { evidence: m[0] } : false;
  },
};
