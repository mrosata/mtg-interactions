// pipeline/rules/trigger.another_creature_etb.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'trigger.another_creature_etb',
  axis: 'trigger',
  label: 'Triggers when another creature enters',
  description: 'Has an ability that triggers when a creature (other than itself) enters the battlefield.',
  pairsWith: ['effect.create_creature_token', 'effect.reanimate', 'effect.bounce_or_blink'],
};

export const rule: Rule = {
  id: 'trigger.another_creature_etb',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever (?:a |another )?creature(?:\s+\w+){0,3}\s+enters/);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['enters'], proximity: ['creature'], window: 6 },
};
