// pipeline/rules/trigger.creature_leaves_graveyard.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'trigger.creature_leaves_graveyard',
  axis: 'trigger',
  label: 'Triggers on cards leaving graveyard',
  description: 'Triggers when cards leave or are exiled from a graveyard.',
  pairsWith: ['effect.reanimate', 'effect.exile_from_graveyard'],
};

export const rule: Rule = {
  id: 'trigger.creature_leaves_graveyard',
  axis: 'trigger',
  match: (t) => {
    const direct = t.match(/whenever (?:a |one or more )?cards? (?:leaves?|is exiled from|are exiled from) (?:a |your )?graveyard/);
    if (direct) return { evidence: direct[0] };
    // v0.12.9: "when a [type] card is exiled this way" anchored to a
    // preceding "exile … from … graveyard" clause in the same paragraph
    // (Agatha's Soul Cauldron). Both pieces must appear, with the
    // graveyard-exile clause first.
    const followup = t.match(
      /exiles?\s+[^.]*?from\s+(?:a|your|an opponent's|any)\s+graveyard\b[^.]*\.\s*when\s+(?:a|one or more)\s+(?:[\w\-]+\s+){0,2}cards?\s+(?:is|are)\s+exiled\s+this\s+way/,
    );
    return followup ? { evidence: followup[0] } : false;
  },
};
