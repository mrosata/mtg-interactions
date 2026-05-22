// pipeline/rules/effect.has_trample.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.has_trample',
  axis: 'effect',
  label: 'Has trample',
  description: 'Has the trample keyword.',
  pairsWith: [],
};

export const rule: Rule = {
  id: 'effect.has_trample',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/\btrample\b/);
    return m ? { evidence: m[0] } : false;
  },
};
