// pipeline/rules/effect.bounce_creature.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.bounce_creature',
  axis: 'effect',
  label: 'Bounces or blinks a creature',
  description: 'Returns a creature to hand, or exiles and returns it (re-triggering ETB).',
  pairsWith: ['trigger.creature_dies', 'trigger.creature_leaves_battlefield', 'trigger.another_creature_etb'],
};

// Matches "return target creature to its owner's hand",
// "return target attacking creature to your hand",
// "return up to two target creatures to their owners' hands".
// Explicitly rejects "noncreature" and "creature card" (graveyard recursion).
// The `(?![^.]*?\bfrom\s+(?:a|your|their|an\s+opponent'?s)\s+graveyard)`
// guard rejects "return target creature ... from <a/your/their/an opponent's>
// graveyard to ... hand" — that's reanimate-to-hand, covered by
// `effect.return_from_graveyard_to_hand`, not bounce.
const PATTERN_RETURN_OWN =
  /\breturn(?:s)?\s+(?:up to (?:one|two|three|four|five|\w+)\s+)?(?:another\s+|target\s+|each\s+|all\s+)(?:[\w\-]+[,\s]+){0,5}?creatures?\b(?!\s+card)(?![^.]*?\bfrom\s+(?:a|your|their|an\s+opponent'?s)\s+graveyards?)\s[^.]*?\bto\s+(?:its\s+owner'?s|your|their\s+owners'?)\s+hands?\b/;

// Matches blink: "exile target creature, then return" or "exile target creature. return"
const PATTERN_BLINK_OWN =
  /\bexile(?:s)?\s+(?:another\s+|target\s+|each\s+|all\s+)?(?:[\w\-]+[,\s]+){0,5}?creatures?[^.]*?(?:,\s*then\s+return|\.\s*return)/;

// Matches broad permanent bounce ("return target permanent to its owner's hand",
// "return target nonland permanent to its owner's hand") but NOT noncreature.
// The `(?!\s+card)` and `(?![^.]*?\bfrom\s+...graveyard)` guards reject
// "return target permanent card from your graveyard to your hand" (graveyard
// recursion, e.g. Coati Scavenger), which is covered by
// `effect.return_from_graveyard_to_hand`.
const PATTERN_BROAD =
  /\breturn(?:s)?\s+(?:another\s+|target\s+|each\s+|all\s+)?(?!(?:[\w\-]+\s+){0,5}noncreature\s+)(?:[\w\-]+\s+){0,5}?permanents?(?!\s+card)(?![^.]*?\bfrom\s+(?:a|your|their|an\s+opponent'?s)\s+graveyards?)[^.]*?\bto\s+(?:its\s+owner'?s|your|their\s+owners'?)\s+hands?\b/;

export const rule: Rule = {
  id: 'effect.bounce_creature',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN_RETURN_OWN) ?? t.match(PATTERN_BLINK_OWN) ?? t.match(PATTERN_BROAD);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['return', 'exile'], proximity: ['creature', 'permanent', 'hand'], window: 12 },
};
