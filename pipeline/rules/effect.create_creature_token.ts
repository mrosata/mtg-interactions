// pipeline/rules/effect.create_creature_token.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.create_creature_token',
  axis: 'effect',
  label: 'Creates a creature token',
  description: 'Creates a creature token specifically. Tighter than effect.create_token — excludes Treasures, Roles, Foods, etc. that aren\'t creatures.',
  pairsWith: ['trigger.another_creature_etb', 'trigger.token_created'],
};

// Narrower than effect.create_token — only matches when the produced token is a
// creature. "Create a Monster Role token" / "Create a Treasure token" don't match,
// so they don't get incorrectly paired with trigger.another_creature_etb.
const PATTERNS = [
  // Explicit "creature token" templating (the standard wording for creature tokens).
  /create [^.]{0,80}?creature tokens?/,
  // P/T stats inside a token clause imply a creature even when the word is omitted
  // (e.g. "create a 1/1 token copy of it" from the Offspring keyword).
  /create [^.]{0,60}?\b\d+\/\d+\b[^.]{0,40}?tokens?/,
];

export const rule: Rule = {
  id: 'effect.create_creature_token',
  axis: 'effect',
  match: (t) => {
    for (const re of PATTERNS) {
      const m = t.match(re);
      if (m) return { evidence: m[0] };
    }
    return false;
  },
};
