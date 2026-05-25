// pipeline/rules/effect.has_evasion_intrinsic.ts
//
// "This creature itself has flying / menace / intimidate" — Scryfall's
// `keywords` array is the starting point, but Scryfall includes keywords that
// appear inside granted clauses ("Goddric is a Dragon with…flying"). So we
// additionally require the keyword to appear in a standalone keyword-block
// line via `isIntrinsicKeyword`. Grants-to-others is `effect.grants_evasion`;
// the cares-about-flyers case is `condition.cares_evasion`.
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';
import { isIntrinsicKeyword } from '../normalize';

const EVASION_KEYWORDS = ['Flying', 'Menace', 'Intimidate'];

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
    for (const kw of EVASION_KEYWORDS) {
      if (card.keywords.includes(kw) && isIntrinsicKeyword(card.oracleText, kw)) {
        return { evidence: kw };
      }
    }
    return false;
  },
};
