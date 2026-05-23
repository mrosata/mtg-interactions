// pipeline/rules/effect.reanimate.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.reanimate',
  axis: 'effect',
  label: 'Reanimates from graveyard',
  description: 'Returns a card from a graveyard to the battlefield.',
  pairsWith: ['trigger.another_creature_etb', 'trigger.creature_leaves_graveyard'],
};

export const rule: Rule = {
  id: 'effect.reanimate',
  axis: 'effect',
  match: (t) => {
    const m = t.match(
      /returns? [^.]*?cards? (?:from|that w[ae]s? in)[^.]*?graveyards?[^.]*?to (?:the )?battlefield/,
    );
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['graveyard', 'graveyards'], proximity: ['return', 'battlefield'], window: 8 },
};
