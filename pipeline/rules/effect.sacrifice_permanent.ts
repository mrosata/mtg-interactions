// pipeline/rules/effect.sacrifice_permanent.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.sacrifice_permanent',
  axis: 'effect',
  label: 'Sacrifices any permanent',
  description: 'Sacrifices a permanent without type restriction. Type-specific sacrifice is tagged on the typed children (effect.sacrifice_creature / _artifact / _enchantment / _planeswalker / _land).',
  pairsWith: ['trigger.permanent_leaves_battlefield'],
  children: [
    'effect.sacrifice_creature',
    'effect.sacrifice_artifact',
    'effect.sacrifice_enchantment',
    'effect.sacrifice_planeswalker',
    'effect.sacrifice_land',
  ],
};

const PATTERN =
  /\bsacrifice(?:s)?\s+(?:a\s+|an\s+|another\s+|target\s+|each\s+|all\s+|X\s+|\w+\s+)(?!(?:[\w\-]+\s+){0,5}(?:noncreature|nonartifact|nonenchantment|nonplaneswalker|nonland)\s+)(?:[\w\-]+\s+){0,5}?permanents?\b/;

export const rule: Rule = {
  id: 'effect.sacrifice_permanent',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['sacrifice'], proximity: ['permanent'], window: 8 },
};
