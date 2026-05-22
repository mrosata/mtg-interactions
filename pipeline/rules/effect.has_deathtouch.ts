// pipeline/rules/effect.has_deathtouch.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.has_deathtouch',
  axis: 'effect',
  label: 'Has deathtouch',
  description: 'Has the deathtouch keyword.',
  pairsWith: ['condition.cares_deathtouch'],
};

export const rule: Rule = {
  id: 'effect.has_deathtouch',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/\bdeathtouch\b/);
    return m ? { evidence: m[0] } : false;
  },
};
