// pipeline/rules/trigger.planeswalker_leaves_battlefield.ts
import type { Rule } from './types';
import type { Card, TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'trigger.planeswalker_leaves_battlefield',
  axis: 'trigger',
  label: 'Triggers when a planeswalker leaves the battlefield',
  description: 'Triggers when a planeswalker leaves the battlefield (covers destroy, exile, bounce, sacrifice).',
  pairsWith: [
    'effect.destroy_planeswalker',
    'effect.exile_planeswalker',
    'effect.sacrifice_planeswalker',
    'effect.bounce_planeswalker',
  ],
};

const PATTERN_TEXT =
  /\bwhen(?:ever)?\s+(?:a\s+|an\s+|another\s+|the\s+|each\s+|each\s+other\s+)?(?:[\w\-]+\s+){0,3}?planeswalker(?:\s+[\w\-]+){0,4}?\s+leaves the battlefield\b/;

const PATTERN_SELF =
  /\bwhen(?:ever)?\s+(?:this\s+\w+\s+|__self__\s+)leaves the battlefield\b/;

export const rule: Rule = {
  id: 'trigger.planeswalker_leaves_battlefield',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(PATTERN_TEXT);
    return m ? { evidence: m[0] } : false;
  },
  matchCard: (card: Card, normalizedText: string) => {
    if (!card.types.includes('planeswalker')) return false;
    const m = normalizedText.match(PATTERN_SELF);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['leaves the battlefield'], proximity: ['planeswalker'], window: 6 },
};
