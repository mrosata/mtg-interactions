// pipeline/rules/trigger.permanent_leaves_battlefield.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'trigger.permanent_leaves_battlefield',
  axis: 'trigger',
  label: 'Triggers when a permanent leaves the battlefield',
  description: 'Triggers when a permanent leaves the battlefield (broader than death; covers exile and bounce too).',
  pairsWith: ['effect.exile_from_battlefield', 'effect.sacrifice_permanent', 'effect.bounce_or_blink', 'effect.deals_damage'],
};

export const rule: Rule = {
  id: 'trigger.permanent_leaves_battlefield',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/when(?:ever)? [^.]{1,80}? leaves the battlefield/);
    return m ? { evidence: m[0] } : false;
  },
};
