// pipeline/rules/effect.has_lifelink.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.has_lifelink',
  axis: 'effect',
  label: 'Has lifelink',
  description: 'Has the lifelink keyword.',
  pairsWith: ['condition.cares_lifegain'],
};

export const rule: Rule = {
  id: 'effect.has_lifelink',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/\blifelink\b/);
    return m ? { evidence: m[0] } : false;
  },
};
