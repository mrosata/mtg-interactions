// pipeline/rules/effect.draws_or_discards.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.draws_or_discards',
  axis: 'effect',
  label: 'Draws or discards cards',
  description: 'Draws or discards cards.',
  pairsWith: ['trigger.card_drawn_discarded'],
};

export const rule: Rule = {
  id: 'effect.draws_or_discards',
  axis: 'effect',
  match: (t) => {
    const m = t.match(
      /(?:(?:^|[.,:\n] ?)(?:then |and |may |• )?| and | then )(?:you (?:may )?)?(?:draws?|discards?) (?:a card|\d+ cards?|(?:two|three|four|five|six|seven|eight|nine|ten) cards?)/,
    );
    return m ? { evidence: m[0] } : false;
  },
};
