// pipeline/rules/effect.has_reach.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.has_reach',
  axis: 'effect',
  label: 'Has reach',
  description: 'Has the reach keyword (can block creatures with flying).',
  pairsWith: ['condition.cares_evasion'],
};

export const rule: Rule = {
  id: 'effect.has_reach',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/\breach\b/);
    return m ? { evidence: m[0] } : false;
  },
};
