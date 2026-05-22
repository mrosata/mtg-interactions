// pipeline/rules/trigger.self_etb.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'trigger.self_etb',
  axis: 'trigger',
  label: 'Triggers when this enters',
  description: 'Has an ability that triggers when this card itself enters the battlefield.',
  pairsWith: ['effect.bounce_or_blink', 'effect.reanimate'],
};

// Two phrasings:
//   - "When __self__ enters..."          (legacy oracle templating, ~ → __SELF__)
//   - "When this <type> enters..."       (modern oracle templating — creature, artifact,
//                                         enchantment, land, permanent, planeswalker, vehicle)
// "enters with" is excluded — that's an ETB-modifier, not a triggered ability.
const SELF_ETB = new RegExp(
  '\\bwhen ' +
  '(?:__self__|this (?:creature|artifact|enchantment|land|permanent|planeswalker|vehicle|saga))' +
  ' enters(?!\\s+with)\\b[^.]*?,',
);

export const rule: Rule = {
  id: 'trigger.self_etb',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(SELF_ETB);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['enters'], proximity: ['__self__', 'this'], window: 4 },
};
