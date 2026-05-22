// pipeline/rules/effect.destroy_permanent.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.destroy_permanent',
  axis: 'effect',
  label: 'Destroys a permanent',
  description:
    'Destroys a target non-creature permanent (artifact, enchantment, planeswalker, land).',
  pairsWith: ['trigger.permanent_leaves_battlefield'],
};

// "destroy target <adjectives ...> <noun>" where noun is non-creature.
// We accept artifact / enchantment / planeswalker / land / various nonX permanent variants.
// Allow commas and "or"/"and" between adjectives so phrases like
// "destroy target creature, enchantment, or planeswalker" also match.
const PATTERN =
  /\bdestroy(?:s)?\s+(?:up to (?:one|two|three|four|five|\w+)\s+)?(?:another\s+|target\s+)(?:[\w\-]+[,\s]+){0,6}?(?:artifact|enchantment|planeswalker|land|nonland\s+permanent|nontoken\s+permanent|nonland\s+nontoken\s+permanent|permanent)(?:s)?\b/;

export const rule: Rule = {
  id: 'effect.destroy_permanent',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: {
    anchors: ['destroy'],
    proximity: ['artifact', 'enchantment', 'permanent', 'planeswalker', 'land'],
    window: 8,
  },
};
