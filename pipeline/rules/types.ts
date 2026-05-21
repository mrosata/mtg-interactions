// pipeline/rules/types.ts
import type { TagAxis } from '../../shared/types';

export type TagMatch = {
  evidence: string;
  metadata?: Record<string, unknown>;
};

export type Rule = {
  id: string;             // matches a TagDef.tagId in the catalog
  axis: TagAxis;
  match: (normalizedText: string) => boolean | TagMatch;
};
