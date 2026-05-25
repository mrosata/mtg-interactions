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
    // "whenever" — repeating trigger (the standard form).
    // "when … this way" — single-fire trigger nested inside another ability,
    // e.g. Talion's Messenger ("When you discard a card this way, put a +1/+1
    // counter …"). The "this way" anchor is what distinguishes it from open-
    // ended "when" phrasings that aren't actual triggers.
    const m = t.match(
      /whenever (?:you|an opponent|a player) (?:draws?|discards?) (?:a card|(?:your|their) (?:first|second|third|fourth|fifth) card)|when (?:you|an opponent|a player) (?:draws?|discards?) a card this way/,
    );
    return m ? { evidence: m[0] } : false;
  },
};
