// pipeline/rules/condition.cares_subtype.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';
import { THEME_SUBTYPES, subtypePattern, capitalize, pluralize } from '../themes';

export const tagDefs: TagDef[] = THEME_SUBTYPES.map((subtype) => ({
  tagId: `condition.cares_subtype.${subtype}`,
  axis: 'condition',
  label: `Cares about ${capitalize(pluralize(subtype))}`,
  description: `References the ${capitalize(subtype)} subtype.`,
  pairsWith: [`effect.tutors_subtype.${subtype}`],
  category: 'theme',
}));

// Matches any mention of the subtype word in normalized oracle text. The rule is
// intentionally broad — even a single reference is enough signal that the card cares
// about the theme. Card names referencing the subtype don't pollute matches because
// __self__ replacement runs before this rule sees the text.
//
// We strip three framings before matching to avoid false-positive tribal/subtype edges:
//   1. "this <subtype>" self-references (a Saga referring to itself doesn't care about Sagas)
//   2. "create [...] <subtype> [...] token" — token-creation framing
//   3. "becomes [...] creature" — animate-land / type-change framing
const TOKEN_CREATE = /\bcreates?\s+(?:[\w\/]+\s+){1,7}?tokens?\b/g;
const BECOMES_CREATURE = /\bbecomes?\s+(?:[\w\/]+\s+){1,7}?creature\b/g;

function stripFraming(t: string, subtype: string): string {
  const selfRef = new RegExp(`\\bthis ${subtypePattern(subtype)}\\b`, 'g');
  return t.replace(selfRef, '').replace(TOKEN_CREATE, '').replace(BECOMES_CREATURE, '');
}

function makeRule(subtype: string): Rule {
  const re = new RegExp(`\\b${subtypePattern(subtype)}\\b`);
  return {
    id: `condition.cares_subtype.${subtype}`,
    axis: 'condition',
    match: (t) => {
      const m = stripFraming(t, subtype).match(re);
      return m ? { evidence: m[0] } : false;
    },
  };
}

export const rules: Rule[] = THEME_SUBTYPES.map(makeRule);
