// pipeline/rules/effect.bounce_or_blink.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.bounce_or_blink',
  axis: 'effect',
  label: 'Bounces or blinks',
  description: 'Returns a permanent to hand, or exiles and returns it (re-triggering ETB).',
  pairsWith: ['trigger.another_creature_etb', 'trigger.permanent_leaves_battlefield'],
};

export const rule: Rule = {
  id: 'effect.bounce_or_blink',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/(?:return target (?:[\w\s]+? )?(?:to its owner's hand|to your hand)|exile [^.]*?(?:, then |[.] )return)/);
    return m ? { evidence: m[0] } : false;
  },
};
