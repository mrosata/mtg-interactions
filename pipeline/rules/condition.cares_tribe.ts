// pipeline/rules/condition.cares_tribe.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';
import { THEME_TRIBES, tribePattern, capitalize, pluralize } from '../themes';

function makeRule(tribe: string): Rule {
  const re = new RegExp(`\\b${tribePattern(tribe)}\\b`);
  return {
    id: `condition.cares_tribe.${tribe}`,
    axis: 'condition',
    match: (t) => {
      const m = t.match(re);
      return m ? { evidence: m[0] } : false;
    },
    // nearMiss is degenerate for a single-keyword rule; coverage CLI skips it.
  };
}

export const rules: Rule[] = THEME_TRIBES.map(makeRule);

export const tagDefs: TagDef[] = THEME_TRIBES.map((tribe) => ({
  tagId: `condition.cares_tribe.${tribe}`,
  axis: 'condition',
  label: `Cares about ${capitalize(pluralize(tribe))}`,
  description: `References the ${capitalize(tribe)} creature type.`,
  pairsWith: ['effect.create_creature_token'],
  category: 'theme',
}));
