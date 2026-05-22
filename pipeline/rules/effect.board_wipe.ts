// pipeline/rules/effect.board_wipe.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.board_wipe',
  axis: 'effect',
  label: 'Sweeps the board',
  description: 'Destroys or exiles all creatures (or all of a category) at once.',
  pairsWith: ['trigger.creature_dies', 'trigger.creature_leaves_battlefield', 'trigger.permanent_leaves_battlefield'],
};

// "destroy|exile all|each [adjectives ...] (creatures|permanents|artifacts|enchantments|...)"
// Allow commas and "and"/"or" between adjective tokens so "artifacts and enchantments" matches.
const PATTERN =
  /\b(?:destroy|exile)\s+(?:all|each)\s+(?:[\w\-]+[,\s]+){0,6}?(?:creatures?|permanents?|artifacts?|enchantments?|planeswalkers?|nonland\s+permanents?|nontoken\s+permanents?|nontoken\s+creatures?)\b/;

export const rule: Rule = {
  id: 'effect.board_wipe',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['all', 'each'], proximity: ['destroy', 'exile'], window: 6 },
};
