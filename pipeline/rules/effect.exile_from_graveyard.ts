// pipeline/rules/effect.exile_from_graveyard.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'effect.exile_from_graveyard',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/exile (?:[\w\s]+? )?(?:from |out of )(?:a |your |target opponent's )?graveyard/);
    return m ? { evidence: m[0] } : false;
  },
};
