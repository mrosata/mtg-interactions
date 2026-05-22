// pipeline/rules/effect.deals_damage.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.deals_damage',
  axis: 'effect',
  label: 'Deals damage',
  description: 'Deals damage to a player, permanent, or planeswalker.',
  pairsWith: ['trigger.damage_dealt', 'trigger.life_changed'],
};

export const rule: Rule = {
  id: 'effect.deals_damage',
  axis: 'effect',
  match: (t) => {
    const m = t.match(/__self__ deals \d+ damage/);
    return m ? { evidence: m[0] } : false;
  },
};
