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
function makeRule(subtype: string): Rule {
  const re = new RegExp(`\\b${subtypePattern(subtype)}\\b`);
  return {
    id: `condition.cares_subtype.${subtype}`,
    axis: 'condition',
    match: (t) => {
      const m = t.match(re);
      return m ? { evidence: m[0] } : false;
    },
  };
}

export const rules: Rule[] = THEME_SUBTYPES.map(makeRule);
