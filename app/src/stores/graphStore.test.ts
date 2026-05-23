// app/src/stores/graphStore.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useGraphStore } from './graphStore';
import type { Artifact } from '@shared/types';

const fixtureArtifact: Artifact = {
  cards: [
    {
      oracleId: 'a', name: 'A', set: 't', printings: ['t'], collectorNumber: '1',
      manaCost: null, cmc: 0, colors: [], colorIdentity: [],
      typeLine: 'Creature', types: ['Creature'], subtypes: [], supertypes: [],
      oracleText: '', keywords: [], power: '1', toughness: '1',
      rarity: 'common', imageUrl: '', tags: [],
    },
  ],
  edges: [],
  tagCatalog: [],
  generatedAt: '2026-01-01T00:00:00Z',
  sourceSet: 't',
  sourceSets: ['t'],
  ruleVersion: 'test',
};

beforeEach(() => {
  vi.restoreAllMocks();
  useGraphStore.setState({
    cards: new Map(), edges: new Map(), edgesInbound: new Map(),
    tagCatalog: new Map(), ruleVersion: '', status: 'loading',
  });
});

describe('graphStore.hydrate', () => {
  it('loads artifact from fetch and populates maps', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => fixtureArtifact,
    }));
    await useGraphStore.getState().hydrate('/data/cards-t.json');
    expect(useGraphStore.getState().status).toBe('ready');
    expect(useGraphStore.getState().cards.size).toBe(1);
    expect(useGraphStore.getState().cards.get('a')?.name).toBe('A');
  });

  it('sets status to error on fetch failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, statusText: 'Internal Server Error' }));
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    await useGraphStore.getState().hydrate('/data/cards-t.json');
    expect(useGraphStore.getState().status).toBe('error');
    expect(errSpy).toHaveBeenCalledWith(
      '[graphStore] hydrate failed: response not ok',
      500,
      'Internal Server Error',
    );
  });
});
