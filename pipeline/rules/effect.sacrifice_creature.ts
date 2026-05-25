// pipeline/rules/effect.sacrifice_creature.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.sacrifice_creature',
  axis: 'effect',
  label: 'Sacrifices a creature',
  description: 'Sacrifices a creature as part of its cost or effect. Includes broad "sacrifice a permanent" phrasing.',
  pairsWith: ['trigger.creature_dies', 'trigger.creature_leaves_battlefield'],
};

// Negative lookahead `(?!aura\b)` after the determiner blocks "sacrifice an
// aura attached to this creature" (Faunsbane Troll) — the noun being
// sacrificed is the Aura, with "creature" appearing only as a modifier.
const PATTERN_OWN =
  /\bsacrifice(?:s)?\s+(?:a\s+|an\s+|another\s+|target\s+|each\s+|all\s+|X\s+|\w+\s+)(?!auras?\b)(?:[\w\-]+\s+){0,4}?creatures?\b/;

const PATTERN_BROAD =
  /\bsacrifice(?:s)?\s+(?:a\s+|an\s+|another\s+|target\s+|each\s+|all\s+|X\s+)(?!(?:[\w\-]+\s+){0,5}noncreature\s+)(?:[\w\-]+\s+){0,5}?permanents?\b/;

// Self-sacrifice via pronoun "it" — Rotisserie Elemental, Attack-in-the-Box,
// and the Mobilize cycle. Type-gated in `matchCard` to a Creature card so
// "sacrifice it" on a Land (Public Thoroughfare) doesn't FP.
const PATTERN_SELF_PRONOUN = /\bsacrifice(?:s)?\s+it\b/;

export const rule: Rule = {
  id: 'effect.sacrifice_creature',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN_OWN) ?? t.match(PATTERN_BROAD);
    return m ? { evidence: m[0] } : false;
  },
  matchCard: (card, t) => {
    if (!card.types.includes('Creature')) return false;
    const m = t.match(PATTERN_SELF_PRONOUN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['sacrifice'], proximity: ['creature', 'permanent'], window: 8 },
};
