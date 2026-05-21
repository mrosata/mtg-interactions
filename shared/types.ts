// shared/types.ts
export type Color = 'W' | 'U' | 'B' | 'R' | 'G';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'mythic';

export type TagAxis = 'trigger' | 'effect';

export type CardTag = {
  tagId: string;
  axis: TagAxis;
  evidence: string;
  metadata?: Record<string, unknown>;
};

export type Card = {
  oracleId: string;
  name: string;
  set: string;
  collectorNumber: string;
  manaCost: string | null;
  cmc: number;
  colors: Color[];
  colorIdentity: Color[];
  typeLine: string;
  types: string[];
  subtypes: string[];
  supertypes: string[];
  oracleText: string;
  keywords: string[];
  power: string | null;
  toughness: string | null;
  rarity: Rarity;
  imageUrl: string;
  tags: CardTag[];
};

export type InteractionEdge = {
  source: string;
  target: string;
  reason: {
    sourceTagId: string;
    targetTagId: string;
    direction: 'source_produces_for_target';
  };
};

export type TagDef = {
  tagId: string;
  axis: TagAxis;
  label: string;
  description: string;
  pairsWith: string[];
};

export type Artifact = {
  cards: Card[];
  edges: InteractionEdge[];
  tagCatalog: TagDef[];
  generatedAt: string;
  sourceSet: string;
  ruleVersion: string;
};
