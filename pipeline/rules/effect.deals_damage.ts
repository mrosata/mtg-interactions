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

// Self-reference forms a card may use to refer to itself. Includes the
// name-substituted `__self__` token, plus "this <type>" phrasings — modern
// oracle templating ("this creature deals 1 damage to any target") and
// Rooms ("this Room deals damage equal to...") both use these. Other rules
// like trigger.self_etb already accept the same shape.
const SELF = '(?:__self__|this (?:room|creature|artifact|enchantment|land|permanent|saga|vehicle|equipment|planeswalker))';

// Three damage-action shapes:
//   1. literal amount: "X deals 2 damage"
//   2. variable amount: "X deals X damage" / "X deals N damage" where N is X
//   3. equal-to clause: "X deals damage equal to its power"
// All three are EFFECT shapes (the card actually deals damage). Trigger-on-
// damage phrasings ("whenever X deals damage") deliberately don't match —
// they describe a response to damage, not a damage-dealing effect.
const PATTERNS = [
  new RegExp(`\\b${SELF} deals \\d+ (?:combat )?damage\\b`),
  new RegExp(`\\b${SELF} deals x (?:combat )?damage\\b`),
  new RegExp(`\\b${SELF} deals (?:combat )?damage equal to\\b`),
];

export const rule: Rule = {
  id: 'effect.deals_damage',
  axis: 'effect',
  match: (t) => {
    for (const re of PATTERNS) {
      const m = t.match(re);
      if (m) return { evidence: m[0] };
    }
    return false;
  },
};
