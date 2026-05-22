// pipeline/rules/effect.destroy_creature.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.destroy_creature',
  axis: 'effect',
  label: 'Destroys a creature',
  description: 'Destroys a target creature.',
  pairsWith: ['trigger.creature_dies', 'trigger.permanent_leaves_battlefield'],
};

// Match "destroy [up to N] [another|target] [adjectives ...] creature[s]".
// We require "creature" to be the noun. Adjectives like "nonartifact",
// "attacking", "blocking", "tapped" pile up between "target" and "creature".
const PATTERN =
  /\bdestroy(?:s)?\s+(?:up to (?:one|two|three|four|five|\w+)\s+)?(?:another\s+|target\s+)(?:[\w\-]+\s+){0,5}?creatures?\b/;

export const rule: Rule = {
  id: 'effect.destroy_creature',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['destroy'], proximity: ['creature'], window: 8 },
};
