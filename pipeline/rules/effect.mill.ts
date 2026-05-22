// pipeline/rules/effect.mill.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.mill',
  axis: 'effect',
  label: 'Mills cards',
  description: 'Puts cards from a library into a graveyard.',
  pairsWith: [],
};

export const rule: Rule = {
  id: 'effect.mill',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/mill \d+ cards?|(?:put|mill) (?:the top )?(?:\d+|[a-z]+) cards? (?:of [\w\s]+? library )?into (?:[\w\s]+? )?graveyard/);
    return m ? { evidence: m[0] } : false;
  },
};
