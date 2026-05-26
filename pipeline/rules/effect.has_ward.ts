// pipeline/rules/effect.has_ward.ts
//
// Intrinsic-only — requires Scryfall's `keywords` array to include "Ward" AND
// the keyword to appear on a standalone keyword-block line. Ward typically
// carries a cost suffix ("ward {2}", "ward—pay 3 life"); `isIntrinsicKeyword`
// strips mana tokens before checking. The cost-pay variant ("ward—pay 3 life")
// has an em-dash so it'd be skipped by isIntrinsicKeyword — those are rarer in
// Standard and acceptable to miss for now.
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';
import { isIntrinsicKeyword } from '../normalize';

export const tagDef: TagDef = {
  tagId: 'effect.has_ward',
  axis: 'effect',
  label: 'Has ward',
  description: 'Has the ward keyword as a printed intrinsic ability (with a mana or life cost suffix).',
  pairsWith: [],
};

export const rule: Rule = {
  id: 'effect.has_ward',
  axis: 'effect',
  matchCard: (card) =>
    card.keywords.includes('Ward') && isIntrinsicKeyword(card.oracleText, 'Ward')
      ? { evidence: 'Ward' }
      : false,
};
