// pipeline/rules/types.ts
import type { TagAxis } from '../../shared/types';

export type TagMatch = {
  evidence: string;
  metadata?: Record<string, unknown>;
};

export type NearMissSpec = {
  anchors: string[];     // words that must appear in the normalized text
  proximity: string[];   // words that must appear within `window` whitespace-tokens of any anchor
  window: number;        // token distance (typical: 6–10)
};

export type Rule = {
  id: string;            // matches a TagDef.tagId
  axis: TagAxis;
  match: (normalizedText: string) => boolean | TagMatch;
  nearMiss?: NearMissSpec; // optional on legacy v0.6 rules; required on all rules added in v0.7
};
