// pipeline/rules/effect.draws_or_discards.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'effect.draws_or_discards',
  axis: 'effect',
  match: (t) => {
    const m = t.match(
      /(?:^|\.|,) ?(?:you )?(?:draw|discard)s? (?:a card|\d+ cards?|(?:two|three|four|five|six|seven|eight|nine|ten) cards?)/,
    );
    return m ? { evidence: m[0] } : false;
  },
};
