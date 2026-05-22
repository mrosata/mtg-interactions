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
    const m = t.match(/whenever (?:a |one or more )?cards? (?:leaves?|is exiled from|are exiled from) (?:a |your )?graveyard/);
    return m ? { evidence: m[0] } : false;
  },
};
