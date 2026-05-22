// pipeline/rules/trigger.card_drawn_discarded.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'trigger.card_drawn_discarded',
  axis: 'trigger',
  label: 'Triggers on draw or discard',
  description: 'Triggers when a card is drawn or discarded.',
  pairsWith: ['effect.draws_or_discards'],
};

export const rule: Rule = {
  id: 'trigger.card_drawn_discarded',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(
      /whenever (?:you|an opponent|a player) (?:draws?|discards?) (?:a card|(?:your|their) (?:first|second|third|fourth|fifth) card)/,
    );
    return m ? { evidence: m[0] } : false;
  },
};
