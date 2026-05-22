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

export const rule: Rule = {
  id: 'trigger.self_etb',
  axis: 'trigger',
  match: (t) => {
    // "When __self__ enters[, ...]" — does NOT match "enters with"
    const m = t.match(/when __self__ enters(?!\s+with)\b[^.]*?,/);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['enters'], proximity: ['__self__'], window: 4 },
};
