// pipeline/rules/effect.exile_from_graveyard.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.exile_from_graveyard',
  axis: 'effect',
  label: 'Exiles from graveyard',
  description: 'Removes cards from a graveyard by exiling them.',
  pairsWith: ['trigger.creature_leaves_graveyard'],
};

export const rule: Rule = {
  id: 'effect.exile_from_graveyard',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/exile (?:[\w\s]+? )?(?:from |out of )(?:a |your |target opponent's )?graveyard/);
    return m ? { evidence: m[0] } : false;
  },
};
