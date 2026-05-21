// pipeline/rules/effect.reanimate.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'effect.reanimate',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/return (?:target |[\w\s]+? )?(?:creature card|card) (?:from |that was in )?(?:a |your )?graveyard to the battlefield/);
    return m ? { evidence: m[0] } : false;
  },
};
