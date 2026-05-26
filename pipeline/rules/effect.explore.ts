// pipeline/rules/effect.explore.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.explore',
  axis: 'effect',
  label: 'Explore',
  description:
    'LCI/Ixalan keyword action: a creature reveals the top of its controller\'s library; if a land, into hand, otherwise +1/+1 counter and choose to keep on top or mill.',
  pairsWith: ['trigger.explored'],
};

// "<creature> explores" / "it explores" / "would explore" — keyword action.
// Reminder text (parenthesized) is stripped before normalization, so the only
// remaining occurrences of "explore[s]" are the action itself or trigger
// references. The trigger side has its own rule (trigger.explored) — both can
// fire on cards like Twists and Turns that contain both shapes.
const PATTERN = /\bexplores?\b/;

export const rule: Rule = {
  id: 'effect.explore',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['explore'], proximity: ['creature', 'it', 'target'], window: 4 },
};
