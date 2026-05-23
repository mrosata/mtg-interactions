import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.return_from_graveyard_to_hand',
  axis: 'effect',
  label: 'Returns card from graveyard to hand',
  description: 'Returns a card from a graveyard to its owner\'s hand (recursion, distinct from reanimation to battlefield).',
  pairsWith: ['condition.cares_graveyard'],
};

export const rule: Rule = {
  id: 'effect.return_from_graveyard_to_hand',
  axis: 'effect',
  match: (t) => {
    const m = t.match(
      /returns? [^.]*?cards? (?:from|that w[ae]s? in)[^.]*?graveyards?[^.]*?to [\w'\s]*? hand/,
    );
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['graveyard', 'graveyards'], proximity: ['return', 'hand'], window: 8 },
};
