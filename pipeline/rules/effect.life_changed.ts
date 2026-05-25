// pipeline/rules/effect.life_changed.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.life_changed',
  axis: 'effect',
  label: 'Changes life total',
  description: 'Causes a player to gain or lose life.',
  pairsWith: ['trigger.life_changed'],
};

export const rule: Rule = {
  id: 'effect.life_changed',
  axis: 'effect',
  match: (t) => {
    const m = t.match(
      /(?:(?:^|[.,:\n] ?)(?:then |and |may )?| and | then )(?:(?:you|target player|target opponent) (?:may )?)?(?:gains?|loses?) \d+ life/,
    );
    return m ? { evidence: m[0] } : false;
  },
};
