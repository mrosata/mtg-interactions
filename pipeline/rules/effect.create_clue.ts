// pipeline/rules/effect.create_clue.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.create_clue',
  axis: 'effect',
  label: 'Creates Clue tokens',
  description: 'Creates one or more Clue tokens.',
  pairsWith: ['trigger.token_created'],
};

// Two forms:
//   1. Direct "create [N] [tapped] clue token(s)".
//   2. "Create your choice of ..., a clue token, ..." — multi-token-list form where
//      the produced token is one option in a create-list. Anchored on "create"
//      followed (within ~80 chars / no period) by "clue token".
const PATTERNS = [
  /\bcreates?\s+(?:a|an|\d+|x|one|two|three|four|five)\s+(?:tapped\s+)?clue\s+tokens?\b/,
  /\bcreates?\s+[^.]{0,80}?\bclue\s+tokens?\b/,
];

export const rule: Rule = {
  id: 'effect.create_clue',
  axis: 'effect',
  match: (t) => {
    for (const re of PATTERNS) {
      const m = t.match(re);
      if (m) return { evidence: m[0] };
    }
    return false;
  },
  nearMiss: { anchors: ['clue'], proximity: ['create', 'token'], window: 5 },
};
