// pipeline/rules/effect.has_first_strike.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.has_first_strike',
  axis: 'effect',
  label: 'Has first strike or double strike',
  description:
    'Has first strike (or double strike — double strike is a superset). Carries metadata { doubleStrike: true } when matched on double strike.',
  pairsWith: [],
};

export const rule: Rule = {
  id: 'effect.has_first_strike',
  axis: 'effect',
  match: (t) => {
    // Check double strike first so its evidence + metadata wins over the
    // first-strike fallback ("double strike" also contains "first strike"'s
    // semantic, but we want the more-specific match.)
    const ds = t.match(/\bdouble strike\b/);
    if (ds) return { evidence: ds[0], metadata: { doubleStrike: true } };
    const fs = t.match(/\bfirst strike\b/);
    if (fs) return { evidence: fs[0] };
    return false;
  },
};
