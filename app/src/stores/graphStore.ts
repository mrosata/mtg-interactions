// app/src/stores/graphStore.ts
import { create } from 'zustand';
import type { Card, InteractionEdge, TagDef, Artifact } from '@shared/types';
import { db } from '../lib/db';

type GraphState = {
  cards: Map<string, Card>;
  edges: Map<string, InteractionEdge[]>;
  edgesInbound: Map<string, InteractionEdge[]>;
  tagCatalog: Map<string, TagDef>;
  ruleVersion: string;
  status: 'loading' | 'ready' | 'error';
  hydrate: (url: string) => Promise<void>;
};

export const useGraphStore = create<GraphState>((set) => ({
  cards: new Map(),
  edges: new Map(),
  edgesInbound: new Map(),
  tagCatalog: new Map(),
  ruleVersion: '',
  status: 'loading',
  hydrate: async (url) => {
    set({ status: 'loading' });
    try {
      const resp = await fetch(url);
      if (!resp.ok) {
        console.error('[graphStore] hydrate failed: response not ok', resp.status, resp.statusText);
        set({ status: 'error' });
        return;
      }
      const artifact = (await resp.json()) as Artifact;
      const cards = new Map(artifact.cards.map((c) => [c.oracleId, c]));
      const edges = new Map<string, InteractionEdge[]>();
      const edgesInbound = new Map<string, InteractionEdge[]>();
      for (const edge of artifact.edges) {
        const out = edges.get(edge.source) ?? [];
        out.push(edge);
        edges.set(edge.source, out);
        const inb = edgesInbound.get(edge.target) ?? [];
        inb.push(edge);
        edgesInbound.set(edge.target, inb);
      }
      const tagCatalog = new Map(artifact.tagCatalog.map((t) => [t.tagId, t]));

      // Cache (fire and forget — failures don't break hydration)
      db.artifactCache.put({
        ruleVersion: artifact.ruleVersion,
        sourceSet: artifact.sourceSet,
        fetchedAt: Date.now(),
        artifact,
      }).catch(() => undefined);

      set({
        cards, edges, edgesInbound, tagCatalog,
        ruleVersion: artifact.ruleVersion,
        status: 'ready',
      });
    } catch (err) {
      console.error('[graphStore] hydrate failed:', err);
      set({ status: 'error' });
    }
  },
}));
