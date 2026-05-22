// pipeline/rules/effect.has_evasion_intrinsic.ts
//
// "This creature itself has flying / menace / intimidate" — read straight off
// the Scryfall `keywords` array so we don't get false hits when a card grants
// flying to others ("creatures you control have flying") or cares about flyers
// ("creatures with flying"). The grants-evasion case is handled by
// `effect.grants_evasion`; the cares-about case by `condition.cares_evasion`.
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

const EVASION_KEYWORDS = new Set(['Flying', 'Menace', 'Intimidate']);

export const tagDef: TagDef = {
  tagId: 'effect.has_evasion_intrinsic',
  axis: 'effect',
  label: 'Has evasion (intrinsic)',
  description: 'This creature has flying, menace, or intimidate as a printed keyword.',
  pairsWith: ['condition.cares_evasion'],
};

export const rule: Rule = {
  id: 'effect.has_evasion_intrinsic',
  axis: 'effect',
  matchCard: (card) => {
    for (const kw of card.keywords) {
      if (EVASION_KEYWORDS.has(kw)) return { evidence: kw };
    }
    return false;
  },
};
