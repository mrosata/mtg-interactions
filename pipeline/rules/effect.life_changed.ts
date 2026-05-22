// pipeline/rules/effect.life_changed.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'effect.life_changed',
  axis: 'effect',
  match: (t) => {
    const m = t.match(
      /(?:^|\.|,) ?(?:(?:you|target player|target opponent) (?:may )?)?(?:gains?|loses?) \d+ life/,
    );
    return m ? { evidence: m[0] } : false;
  },
};
