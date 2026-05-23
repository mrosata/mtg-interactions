// pipeline/rules/effect.tutors_creature.ts
//
// "Search your library for a creature card." The middle ground between
// `effect.tutor_any` (any card) and `effect.tutors_subtype.*` (specific
// tribe/Class/etc.). Nature's Rhythm-style win conditions live here.
//
// Marked `category: 'theme'` because right now we have no consumer tag for
// "creatures matter" to pair with — it's a filter axis for deck-builders
// scanning toolbox / reanimator / creature-toolbox archetypes. Wire up
// pairsWith when a payoff tag appears.
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.tutors_creature',
  axis: 'effect',
  label: 'Tutors a creature card',
  description:
    'Searches library for a creature card (any creature — not subtype-restricted).',
  pairsWith: [],
  category: 'theme',
};

// "search [you|your|target opponent's]? library for [optional clause]? creature card"
// Allow up to ~60 chars between "library for" and "creature card" to handle
// "a basic plains card or a creature card" style chained tutors and
// "a legendary creature card" qualifiers.
const PATTERN = /search [\w\s']+? library for [\w\s,'-]{0,60}?\bcreature card\b/;

export const rule: Rule = {
  id: 'effect.tutors_creature',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['search', 'creature'], proximity: ['library', 'card'], window: 8 },
};
