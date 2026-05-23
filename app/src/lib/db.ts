// app/src/lib/db.ts
import Dexie, { Table } from 'dexie';
import type { Artifact } from '@shared/types';

export type Deck = {
  id: string;
  name: string;
  format: 'standard';
  cards: { oracleId: string; count: number; name?: string }[];
  createdAt: number;
  updatedAt: number;
};

export type ArtifactCacheRow = {
  ruleVersion: string;
  sourceSet: string;
  fetchedAt: number;
  artifact: Artifact;
};

export class MtgDb extends Dexie {
  decks!: Table<Deck, string>;
  artifactCache!: Table<ArtifactCacheRow, string>;

  constructor() {
    super('mtg-graph');
    this.version(1).stores({
      decks: 'id, name, updatedAt',
      artifactCache: '&ruleVersion',
    });
  }
}

export const db = new MtgDb();
