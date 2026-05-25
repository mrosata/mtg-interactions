// pipeline/rules/effect.sacrifice_artifact.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.sacrifice_artifact',
  axis: 'effect',
  label: 'Sacrifices an artifact',
  description: 'Sacrifices an artifact as part of its cost or effect. Includes broad "sacrifice a permanent" phrasing.',
  pairsWith: ['trigger.artifact_leaves_battlefield'],
};

const PATTERN_OWN =
  /\bsacrifice(?:s)?\s+(?:a\s+|an\s+|another\s+|target\s+|each\s+|all\s+|X\s+|\w+\s+)(?:[\w\-]+\s+){0,4}?artifacts?\b/;

const PATTERN_BROAD =
  /\bsacrifice(?:s)?\s+(?:a\s+|an\s+|another\s+|target\s+|each\s+|all\s+|X\s+)(?!(?:[\w\-]+\s+){0,5}nonartifact\s+)(?:[\w\-]+\s+){0,5}?permanents?\b/;

// Artifact-subtype sacrifice — "Sacrifice a Food", "Sacrifice three Treasures",
// etc. All of these subtypes denote permanents whose card type is Artifact, so
// the sac IS an artifact sacrifice and should fire this tag for graph edges.
const PATTERN_SUBTYPE =
  /\bsacrifice(?:s)?\s+(?:a\s+|an\s+|another\s+|target\s+|each\s+|all\s+|X\s+|\d+\s+|two\s+|three\s+|four\s+)?(?:food|treasure|clue|map|blood|powerstone|equipment|vehicle|junk|shard|gold|incubator|attraction|contraption)s?\b/;

// Self-sac as activation cost ("Sacrifice __SELF__:") on an artifact card.
// Text-only matching misses these because the post-normalization "__self__"
// doesn't carry the type info. The matchCard branch fills the gap by ANDing
// type_line.Artifact with self-sac text.
const SELF_SAC = /\bsacrifices?\s+__self__\b/;

export const rule: Rule = {
  id: 'effect.sacrifice_artifact',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN_OWN) ?? t.match(PATTERN_BROAD) ?? t.match(PATTERN_SUBTYPE);
    return m ? { evidence: m[0] } : false;
  },
  matchCard: (card, text) => {
    if (!card.types.includes('Artifact')) return false;
    const m = text.match(SELF_SAC);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['sacrifice'], proximity: ['artifact', 'permanent'], window: 8 },
};
