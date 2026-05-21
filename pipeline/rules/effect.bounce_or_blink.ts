// pipeline/rules/effect.bounce_or_blink.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'effect.bounce_or_blink',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/(?:return target (?:[\w\s]+? )?(?:to its owner's hand|to your hand)|exile [^.]*?(?:, then |[.] )return)/);
    return m ? { evidence: m[0] } : false;
  },
};
