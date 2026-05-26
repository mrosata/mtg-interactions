// pipeline/rules/condition.cares_artifacts.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'condition.cares_artifacts',
  axis: 'condition',
  label: 'Cares about artifacts',
  description: 'References artifact count, artifact ETBs, or artifacts you control.',
  pairsWith: [],
};

const PATTERNS = [
  /\bwhenever [\w\s]+? (?:cast(?:s)?\s+(?:an?\s+)?artifact|artifact [\w\s]+? enters)\b/,
  /\bfor each (?:[\w\s\-]+? )?artifacts? (?:you control )?/,
  /\bartifacts? you control\b/,
  /\bif you control (?:[\d]+ or more |[\w\s\-]+ )?artifacts?\b/,
  // "while/as long as/— you control N or more artifacts" — Case mechanic and similar count-based scaling.
  /\byou control (?:\d+|one|two|three|four|five|six|seven|eight|nine|ten) or more artifacts?\b/,
  // v0.12.9: ETB-this-turn gating — "if an artifact entered the battlefield
  // under your control this turn" (Akal Pakal, First Among Equals).
  /\b(?:if|when) (?:an?|one or more) artifacts? (?:has |have )?entered the battlefield under your control this turn\b/,
];

export const rule: Rule = {
  id: 'condition.cares_artifacts',
  axis: 'condition',
  match: (t) => {
    for (const re of PATTERNS) {
      const m = t.match(re);
      if (m) return { evidence: m[0] };
    }
    return false;
  },
  nearMiss: { anchors: ['artifact', 'artifacts'], proximity: ['cast', 'control', 'enters', 'each'], window: 6 },
};
