// pipeline/rules/trigger.spell_cast.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'trigger.spell_cast',
  axis: 'trigger',
  label: 'Triggers on spell cast',
  description: 'Triggers when a spell is cast.',
  pairsWith: [],
};

export const rule: Rule = {
  id: 'trigger.spell_cast',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever you cast (?:a |an )?(?:noncreature |instant |sorcery )?spell/);
    return m ? { evidence: m[0] } : false;
  },
};
