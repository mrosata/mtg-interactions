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

// Self-ETB triggers, three accepted phrasings:
//   - "When __self__ enters..."          (legacy oracle templating, ~ → __SELF__)
//   - "When this <type> enters..."       (modern oracle templating)
//   - "Whenever this <type> enters [or attacks]..." (Impending cycle: combined
//     ETB + attack trigger; we want self_etb to fire too so ETB consumers pair)
// "enters with" is excluded — that's an ETB-modifier, not a triggered ability.
const SELF_ETB = new RegExp(
  '\\b(?:when|whenever) ' +
  '(?:__self__|this (?:creature|artifact|enchantment|land|permanent|planeswalker|vehicle|saga|aura|room|equipment|battle))' +
  ' (?:enters(?:\\s+or attacks)?(?!\\s+with)|attacks or enters)' +
  '\\b[^.]*?,',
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
