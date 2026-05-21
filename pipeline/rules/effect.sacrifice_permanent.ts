// pipeline/rules/effect.sacrifice_permanent.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'effect.sacrifice_permanent',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/sacrifice (?:a |an |target )?(?:creature|artifact|enchantment|permanent|land|planeswalker)/);
    return m ? { evidence: m[0] } : false;
  },
};
