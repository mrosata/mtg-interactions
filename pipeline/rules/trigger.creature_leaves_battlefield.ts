// pipeline/rules/trigger.creature_leaves_battlefield.ts
import type { Rule } from './types';
import type { Card, TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'trigger.creature_leaves_battlefield',
  axis: 'trigger',
  label: 'Triggers when a creature leaves the battlefield',
  description: 'Triggers when a creature leaves the battlefield (broader than dies — covers exile, bounce, and sacrifice). Distinct from trigger.creature_dies which fires only on death.',
  pairsWith: [
    'effect.destroy_creature',
    'effect.exile_creature',
    'effect.sacrifice_creature',
    'effect.bounce_creature',
  ],
};

const LTB_VERB = '(?:leaves the battlefield|is put into a graveyard from the battlefield)';

// Non-SELF: "whenever/when [a/an/another] creature [adjectives ...] leaves the battlefield".
const PATTERN_TEXT = new RegExp(
  `\\bwhen(?:ever)?\\s+(?:a\\s+|an\\s+|another\\s+|the\\s+|each\\s+|each\\s+other\\s+|an?\\s+enchanted\\s+)?(?:[\\w\\-]+\\s+){0,3}?creature(?:\\s+[\\w\\-]+){0,4}?\\s+${LTB_VERB}\\b`,
);

// SELF trigger: text says "when __self__ leaves the battlefield" AND the card is a creature.
const PATTERN_SELF = new RegExp(
  `\\bwhen(?:ever)?\\s+(?:this\\s+\\w+\\s+|__self__\\s+)${LTB_VERB}\\b`,
);

export const rule: Rule = {
  id: 'trigger.creature_leaves_battlefield',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(PATTERN_TEXT);
    return m ? { evidence: m[0] } : false;
  },
  matchCard: (card: Card, normalizedText: string) => {
    if (!card.types.includes('creature')) return false;
    const m = normalizedText.match(PATTERN_SELF);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['leaves the battlefield', 'leaves the'], proximity: ['creature'], window: 6 },
};
