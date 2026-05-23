// pipeline/rules/condition.cares_graveyard.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'condition.cares_graveyard',
  axis: 'condition',
  label: 'Cares about graveyard',
  description: 'Triggers or scales off graveyard size or content.',
  pairsWith: ['effect.mill', 'effect.reanimate', 'effect.exile_from_graveyard'],
};

const PATTERNS = [
  // "for each card in [a/your/all] graveyard(s)" — graveyard-size scaling
  /\bfor each (?:[\w\s\-]+? )?cards? in [\w\s]+?graveyards?\b/,
  // "number of [type] cards in [a/your/all] graveyard(s)"
  /\bnumber of (?:[\w\s\-]+? )?cards? in [\w\s]+?graveyards?\b/,
  // "cards in your graveyard" / "cards in graveyards" / "cards in all graveyards"
  /\bcards? in (?:your |an opponent's |all |a )?graveyards?\b/,
  // "if there are [N or more] cards in [a/your] graveyard"
  /\bif there are (?:[\d]+ or more |[\w\s\-]+ )?cards? in [\w\s]+?graveyards?\b/,
  // "whenever a [type] card is put into a graveyard"
  /\bwhenever (?:a |an |another )?(?:[\w\-]+ )?card is put into [\w\s]+?graveyards?\b/,
  // Reads cards out of the graveyard zone: "return X card from Y graveyard",
  // "exile target card from Y graveyard", etc. The card cares about graveyard
  // content because it consumes that content.
  /\bcards? from (?:your |their |an opponent's |any |a |each player's )?graveyards?\b/,
];

export const rule: Rule = {
  id: 'condition.cares_graveyard',
  axis: 'condition',
  match: (t) => {
    for (const re of PATTERNS) {
      const m = t.match(re);
      if (m) return { evidence: m[0] };
    }
    return false;
  },
  nearMiss: { anchors: ['graveyard', 'graveyards'], proximity: ['cards', 'number'], window: 6 },
};
