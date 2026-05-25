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
    // `[^.]*?` between `cards?` and `from`/`that was in` admits in-line
    // modifiers ("with mana value 3 or less", "with power 2 or less") common
    // on tutor-and-reanimate spells (Return Triumphant, etc.).
    const m = t.match(
      /returns? [^.]*?cards?[^.]*?(?:from|that w[ae]s? in)[^.]*?graveyards?[^.]*?to (?:the )?battlefield/,
    );
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['graveyard', 'graveyards'], proximity: ['return', 'battlefield'], window: 8 },
};
