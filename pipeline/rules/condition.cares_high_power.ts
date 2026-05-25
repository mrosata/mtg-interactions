// pipeline/rules/condition.cares_high_power.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'condition.cares_high_power',
  axis: 'condition',
  label: 'Cares about high-power creatures',
  description: 'Triggers, scales, or gates on creatures with power N or greater (N >= 3). The Big Score / stompy / Outlaw payoff archetype.',
  pairsWith: ['effect.grants_stat_buff', 'effect.plus_one_counter'],
};

// "power N or greater" / "power N or more" / "with the greatest power" /
// "with power N+" — discrete archetype gate. Threshold N >= 3 to avoid
// matching low-stat tribal effects ("power 1 or less" is a different axis).
const PATTERN =
  /\bpower (?:[3-9]|\d{2,}) or (?:greater|more|higher)\b|\bwith the greatest power\b|\b(?:[3-9]|\d{2,}) or greater power\b/;

export const rule: Rule = {
  id: 'condition.cares_high_power',
  axis: 'condition',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['power'], proximity: ['or greater', 'or more', 'greatest'], window: 4 },
};
