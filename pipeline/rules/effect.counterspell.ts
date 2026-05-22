// pipeline/rules/effect.counterspell.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.counterspell',
  axis: 'effect',
  label: 'Counters a spell',
  description: 'Counters a target spell on the stack.',
  pairsWith: [],
};

// The verb form ("counter target spell/ability") is what we want.
// The noun form ("+1/+1 counter", "a counter on", "remove a counter")
// is excluded because we require "spell" or "ability" to follow "counter(s)"
// within a short window, and we anchor on word-initial "counter target" /
// "counter <words> spell|ability".
const PATTERN =
  /\bcounters?\s+(?:up to (?:one|two|three|\w+)\s+)?(?:target\s+)?(?:[\w\-]+\s+){0,3}?(?:spell|ability)\b/;

export const rule: Rule = {
  id: 'effect.counterspell',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['counter'], proximity: ['spell', 'ability'], window: 6 },
};
