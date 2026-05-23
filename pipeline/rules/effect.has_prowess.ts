// pipeline/rules/effect.has_prowess.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.has_prowess',
  axis: 'effect',
  label: 'Has prowess',
  description: 'Has the prowess keyword — triggers off own noncreature spell casts.',
  pairsWith: ['trigger.spell_cast'],
  children: ['condition.cares_noncreature_spell'],
};

export const rule: Rule = {
  id: 'effect.has_prowess',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/\bprowess\b/);
    return m ? { evidence: m[0] } : false;
  },
};
