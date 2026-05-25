// pipeline/rules/effect.cast_for_free.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.cast_for_free',
  axis: 'effect',
  label: 'Casts a spell without paying its mana cost',
  description: 'Casts an exiled or revealed card without paying its mana cost. Beseech the Mirror / cascade-adjacent / free-spell payoffs.',
  pairsWith: ['condition.cares_high_mana_value'],
};

// "cast [the/that/this/a] [exiled/revealed] card without paying its mana cost"
// — the free-cast family (Beseech the Mirror, Cosmic Intervention, cascade-adjacent).
const PATTERN =
  /\bcast (?:[\w\-]+\s+){1,6}?without paying (?:its|the|that spell's) mana cost\b/;

export const rule: Rule = {
  id: 'effect.cast_for_free',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['without paying'], proximity: ['cast', 'mana cost'], window: 6 },
};
