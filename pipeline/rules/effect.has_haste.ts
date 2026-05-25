// pipeline/rules/effect.has_haste.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.has_haste',
  axis: 'effect',
  label: 'Has haste',
  description: 'Has the haste keyword.',
  pairsWith: [],
};

export const rule: Rule = {
  id: 'effect.has_haste',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/\bhaste\b/);
    return m ? { evidence: m[0] } : false;
  },
};
