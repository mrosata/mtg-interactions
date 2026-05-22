// pipeline/rules/effect.has_evasion.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.has_evasion',
  axis: 'effect',
  label: 'Has evasion',
  description: 'Has flying, menace, or intimidate.',
  pairsWith: ['condition.cares_evasion'],
};

export const rule: Rule = {
  id: 'effect.has_evasion',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/\b(?:flying|menace|intimidate)\b/);
    return m ? { evidence: m[0] } : false;
  },
};
