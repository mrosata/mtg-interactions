// pipeline/rules/trigger.creature_dies.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'trigger.creature_dies',
  axis: 'trigger',
  label: 'Triggers on creature death',
  description: 'Has an ability that triggers when a creature dies.',
  pairsWith: ['effect.sacrifice_permanent', 'effect.deals_damage', 'effect.exile_from_battlefield'],
};

export const rule: Rule = {
  id: 'trigger.creature_dies',
  axis: 'trigger',
  match: (t) => {
    // Accepts both board-wide ("Whenever a creature dies") and self-dies
    // ("When this creature dies" / "When __SELF__ dies") forms. Both are
    // "creature dies" triggers in the rules sense — splitting into a separate
    // trigger.self_dies axis is a future design decision; for now the broader
    // rule lets dying-ability cards (Fell Horseman, etc.) participate in the
    // death-trigger graph.
    const m = t.match(
      /(?:when|whenever) (?:a |another |this )?(?:creature|__self__)(?:\s+\w+){0,3}\s+dies/,
    );
    return m ? { evidence: m[0] } : false;
  },
};
