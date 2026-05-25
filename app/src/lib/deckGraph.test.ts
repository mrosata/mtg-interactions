import { describe, it, expect } from 'vitest';
import type { Card, InteractionEdge } from '@shared/types';
import {
  scoreCandidate,
  buildDeckGraph,
  buildFocusedGraph,
  neighborStats,
  deckConnectionSummary,
  type CandidateScoreInput,
  type FilterState,
  type GraphEdge,
  type GraphInput,
} from './deckGraph';

function card(id: string, colorIdentity: Card['colorIdentity'] = []): Card {
  return {
    oracleId: id,
    name: id,
    set: 'tst',
    printings: ['tst'],
    collectorNumber: '1',
    manaCost: null,
    cmc: 0,
    colors: colorIdentity,
    colorIdentity,
    typeLine: 'Creature',
    types: ['Creature'],
    subtypes: [],
    supertypes: [],
    oracleText: '',
    keywords: [],
    power: null,
    toughness: null,
    rarity: 'common',
    imageUrl: '',
    tags: [],
  };
}

function edge(source: string, target: string, sourceTagId: string, targetTagId: string): InteractionEdge {
  return {
    source, target,
    reason: { sourceTagId, targetTagId, direction: 'source_produces_for_target' },
  };
}

const noFilter: FilterState = {
  offFamilies: new Set(),
  onColors: new Set(), // empty = no color restriction
};

describe('scoreCandidate', () => {
  it('returns 0 for a candidate with no edges to the deck', () => {
    const input: CandidateScoreInput = {
      candidate: card('c1'),
      edgesByPair: new Map(),
      deckOracleIds: new Set(['d1']),
      filters: noFilter,
    };
    expect(scoreCandidate(input)).toBe(0);
  });

  it('scores a single edge in a single family at the base weight', () => {
    const pair = edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies');
    const input: CandidateScoreInput = {
      candidate: card('c1'),
      edgesByPair: new Map([['c1|d1', [pair]]]),
      deckOracleIds: new Set(['d1']),
      filters: noFilter,
    };
    expect(scoreCandidate(input)).toBeCloseTo(1.0);
  });

  it('applies diminishing returns to multiple edges in the same family/pair', () => {
    const e1 = edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies');
    const e2 = edge('c1', 'd1', 'effect.destroy_artifact', 'trigger.artifact_leaves_battlefield');
    const e3 = edge('c1', 'd1', 'effect.board_wipe', 'trigger.creature_dies');
    const input: CandidateScoreInput = {
      candidate: card('c1'),
      edgesByPair: new Map([['c1|d1', [e1, e2, e3]]]),
      deckOracleIds: new Set(['d1']),
      filters: noFilter,
    };
    // 3 destruction edges → weight = 1 + 0.3*2 = 1.6, breadth(1) = 1.0
    expect(scoreCandidate(input)).toBeCloseTo(1.6);
  });

  it('rewards breadth: 3 distinct deck targets > 3 edges to one target', () => {
    const broad: CandidateScoreInput = {
      candidate: card('c1'),
      edgesByPair: new Map([
        ['c1|d1', [edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies')]],
        ['c1|d2', [edge('c1', 'd2', 'effect.destroy_creature', 'trigger.creature_dies')]],
        ['c1|d3', [edge('c1', 'd3', 'effect.destroy_creature', 'trigger.creature_dies')]],
      ]),
      deckOracleIds: new Set(['d1', 'd2', 'd3']),
      filters: noFilter,
    };
    const narrow: CandidateScoreInput = {
      candidate: card('c1'),
      edgesByPair: new Map([
        ['c1|d1', [
          edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies'),
          edge('c1', 'd1', 'effect.destroy_artifact', 'trigger.artifact_leaves_battlefield'),
          edge('c1', 'd1', 'effect.board_wipe', 'trigger.creature_dies'),
        ]],
      ]),
      deckOracleIds: new Set(['d1', 'd2', 'd3']),
      filters: noFilter,
    };
    expect(scoreCandidate(broad)).toBeGreaterThan(scoreCandidate(narrow));
  });

  it('sums across multiple families', () => {
    const input: CandidateScoreInput = {
      candidate: card('c1'),
      edgesByPair: new Map([
        ['c1|d1', [edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies')]],
        ['c1|d2', [edge('c1', 'd2', 'effect.life_changed', 'condition.cares_lifegain')]],
      ]),
      deckOracleIds: new Set(['d1', 'd2']),
      filters: noFilter,
    };
    // 1 destruction edge × 1 deck card + 1 lifegain edge × 1 deck card = 1 + 1 = 2
    expect(scoreCandidate(input)).toBeCloseTo(2.0);
  });

  it('zeros families toggled off', () => {
    const input: CandidateScoreInput = {
      candidate: card('c1'),
      edgesByPair: new Map([
        ['c1|d1', [edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies')]],
      ]),
      deckOracleIds: new Set(['d1']),
      filters: {
        offFamilies: new Set(['destruction']),
        onColors: new Set(['W', 'U', 'B', 'R', 'G']),
      },
    };
    expect(scoreCandidate(input)).toBe(0);
  });

  it('zeros candidates whose color identity is not a subset of toggled-on colors', () => {
    const input: CandidateScoreInput = {
      candidate: card('c1', ['W', 'U', 'G']),
      edgesByPair: new Map([
        ['c1|d1', [edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies')]],
      ]),
      deckOracleIds: new Set(['d1']),
      filters: {
        offFamilies: new Set(),
        onColors: new Set(['W', 'B', 'R', 'G']), // U is off
      },
    };
    expect(scoreCandidate(input)).toBe(0);
  });

  it('allows mono-color cards when their color is on', () => {
    const input: CandidateScoreInput = {
      candidate: card('c1', ['B']),
      edgesByPair: new Map([
        ['c1|d1', [edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies')]],
      ]),
      deckOracleIds: new Set(['d1']),
      filters: {
        offFamilies: new Set(),
        onColors: new Set(['B', 'G']),
      },
    };
    expect(scoreCandidate(input)).toBeGreaterThan(0);
  });

  it('treats an empty onColors set as no color restriction', () => {
    const input: CandidateScoreInput = {
      candidate: card('c1', ['W', 'U', 'B', 'R', 'G']),
      edgesByPair: new Map([
        ['c1|d1', [edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies')]],
      ]),
      deckOracleIds: new Set(['d1']),
      filters: { offFamilies: new Set(), onColors: new Set() },
    };
    expect(scoreCandidate(input)).toBeGreaterThan(0);
  });

  it('excludes colorless candidates when "C" is not in onColors', () => {
    const input: CandidateScoreInput = {
      candidate: card('c1', []),
      edgesByPair: new Map([
        ['c1|d1', [edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies')]],
      ]),
      deckOracleIds: new Set(['d1']),
      filters: { offFamilies: new Set(), onColors: new Set(['B']) },
    };
    expect(scoreCandidate(input)).toBe(0);
  });

  it('includes colorless candidates when "C" is in onColors', () => {
    const input: CandidateScoreInput = {
      candidate: card('c1', []),
      edgesByPair: new Map([
        ['c1|d1', [edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies')]],
      ]),
      deckOracleIds: new Set(['d1']),
      filters: { offFamilies: new Set(), onColors: new Set(['B', 'C']) },
    };
    expect(scoreCandidate(input)).toBeGreaterThan(0);
  });
});

describe('buildDeckGraph', () => {
  function inputWith(opts: {
    deckIds: string[];
    deckCards: Card[];
    candidateCards: Card[];
    edges: InteractionEdge[];
    filters?: FilterState;
  }): GraphInput {
    const cards = new Map<string, Card>();
    for (const c of [...opts.deckCards, ...opts.candidateCards]) cards.set(c.oracleId, c);
    const outbound = new Map<string, InteractionEdge[]>();
    const inbound = new Map<string, InteractionEdge[]>();
    for (const e of opts.edges) {
      const out = outbound.get(e.source) ?? [];
      out.push(e);
      outbound.set(e.source, out);
      const inb = inbound.get(e.target) ?? [];
      inb.push(e);
      inbound.set(e.target, inb);
    }
    return {
      deckOracleIds: opts.deckIds,
      cards,
      outbound,
      inbound,
      filters: opts.filters ?? noFilter,
    };
  }

  it('returns empty nodes/edges for an empty deck', () => {
    const g = buildDeckGraph(inputWith({
      deckIds: [], deckCards: [], candidateCards: [card('c1')], edges: [],
    }));
    expect(g.nodes).toEqual([]);
    expect(g.edges).toEqual([]);
  });

  it('returns deck-only nodes when deck has no edges to outside cards', () => {
    const g = buildDeckGraph(inputWith({
      deckIds: ['d1', 'd2'],
      deckCards: [card('d1'), card('d2')],
      candidateCards: [card('c1')],
      edges: [],
    }));
    expect(g.nodes.map((n) => n.id).sort()).toEqual(['d1', 'd2']);
    expect(g.nodes.every((n) => n.cls === 'deck')).toBe(true);
    expect(g.edges).toEqual([]);
  });

  it('includes candidates that have edges to deck cards, ranked by score', () => {
    const g = buildDeckGraph(inputWith({
      deckIds: ['d1', 'd2'],
      deckCards: [card('d1'), card('d2')],
      candidateCards: [card('c1'), card('c2'), card('c3')],
      edges: [
        edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies'),
        edge('c2', 'd1', 'effect.destroy_creature', 'trigger.creature_dies'),
        edge('c2', 'd2', 'effect.life_changed', 'condition.cares_lifegain'),
      ],
    }));
    const candidateNodes = g.nodes.filter((n) => n.cls === 'candidate').map((n) => n.id);
    expect(candidateNodes).toEqual(['c2', 'c1']);
  });

  it('builds one edge per (source, target) pair with dominant family + breakdown', () => {
    const g = buildDeckGraph(inputWith({
      deckIds: ['d1'],
      deckCards: [card('d1')],
      candidateCards: [card('c1')],
      edges: [
        edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies'),
        edge('c1', 'd1', 'effect.board_wipe', 'trigger.creature_dies'),
        edge('c1', 'd1', 'effect.life_changed', 'condition.cares_lifegain'),
      ],
    }));
    expect(g.edges).toHaveLength(1);
    const e = g.edges[0]!;
    const endpoints = [e.source, e.target].sort();
    expect(endpoints).toEqual(['c1', 'd1']);
    expect(e.dominantFamily).toBe('destruction');
    expect(e.totalEdgeCount).toBe(3);
    const breakdownIds = e.familyBreakdown.map((b) => b.familyId).sort();
    expect(breakdownIds).toEqual(['destruction', 'lifegain']);
  });

  it('caps candidates at MAX_CANDIDATES', () => {
    const deck = [card('d1')];
    const candidates: Card[] = [];
    const edges: InteractionEdge[] = [];
    for (let i = 0; i < 70; i++) {
      candidates.push(card(`c${i}`));
      edges.push(edge(`c${i}`, 'd1', 'effect.destroy_creature', 'trigger.creature_dies'));
    }
    const g = buildDeckGraph(inputWith({
      deckIds: ['d1'], deckCards: deck, candidateCards: candidates, edges,
    }));
    const candCount = g.nodes.filter((n) => n.cls === 'candidate').length;
    expect(candCount).toBe(50);
  });

  it('drops candidates filtered out by color', () => {
    const g = buildDeckGraph(inputWith({
      deckIds: ['d1'],
      deckCards: [card('d1')],
      candidateCards: [card('c-mono-blue', ['U']), card('c-mono-black', ['B'])],
      edges: [
        edge('c-mono-blue', 'd1', 'effect.destroy_creature', 'trigger.creature_dies'),
        edge('c-mono-black', 'd1', 'effect.destroy_creature', 'trigger.creature_dies'),
      ],
      filters: { offFamilies: new Set(), onColors: new Set(['B', 'G']) },
    }));
    const candidateIds = g.nodes.filter((n) => n.cls === 'candidate').map((n) => n.id);
    expect(candidateIds).toEqual(['c-mono-black']);
  });

  it('drops edges whose family is toggled off, and candidates whose score drops to 0', () => {
    const g = buildDeckGraph(inputWith({
      deckIds: ['d1'],
      deckCards: [card('d1')],
      candidateCards: [card('c1')],
      edges: [
        edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies'),
      ],
      filters: {
        offFamilies: new Set(['destruction']),
        onColors: new Set(['W', 'U', 'B', 'R', 'G']),
      },
    }));
    expect(g.nodes.filter((n) => n.cls === 'candidate')).toEqual([]);
    expect(g.edges).toEqual([]);
  });
});

describe('buildFocusedGraph', () => {
  it('centers on the focused card and includes its 1-hop neighbors', () => {
    const cards = new Map<string, Card>();
    for (const id of ['f1', 'n1', 'n2', 'far']) cards.set(id, card(id));
    const outbound = new Map<string, InteractionEdge[]>();
    const inbound = new Map<string, InteractionEdge[]>();
    const allEdges = [
      edge('f1', 'n1', 'effect.destroy_creature', 'trigger.creature_dies'),
      edge('n2', 'f1', 'effect.life_changed', 'condition.cares_lifegain'),
      // 'far' is 2 hops away (via n1), should not appear
      edge('n1', 'far', 'effect.destroy_creature', 'trigger.creature_dies'),
    ];
    for (const e of allEdges) {
      const out = outbound.get(e.source) ?? [];
      out.push(e);
      outbound.set(e.source, out);
      const inb = inbound.get(e.target) ?? [];
      inb.push(e);
      inbound.set(e.target, inb);
    }
    const g = buildFocusedGraph({
      focusOracleId: 'f1',
      cards, outbound, inbound,
      filters: noFilter,
    });
    const ids = g.nodes.map((n) => n.id).sort();
    expect(ids).toEqual(['f1', 'n1', 'n2']);
    expect(g.nodes.find((n) => n.id === 'f1')?.cls).toBe('deck');
  });

  it('respects family and color filters', () => {
    const cards = new Map<string, Card>();
    cards.set('f1', card('f1'));
    cards.set('n1', card('n1', ['U']));
    cards.set('n2', card('n2', ['B']));
    const outbound = new Map<string, InteractionEdge[]>();
    const inbound = new Map<string, InteractionEdge[]>();
    const allEdges = [
      edge('f1', 'n1', 'effect.destroy_creature', 'trigger.creature_dies'),
      edge('f1', 'n2', 'effect.destroy_creature', 'trigger.creature_dies'),
    ];
    for (const e of allEdges) {
      const out = outbound.get(e.source) ?? [];
      out.push(e);
      outbound.set(e.source, out);
      const inb = inbound.get(e.target) ?? [];
      inb.push(e);
      inbound.set(e.target, inb);
    }
    const g = buildFocusedGraph({
      focusOracleId: 'f1', cards, outbound, inbound,
      filters: { offFamilies: new Set(), onColors: new Set(['B']) }, // U off
    });
    const ids = g.nodes.map((n) => n.id).sort();
    expect(ids).toEqual(['f1', 'n2']);
  });
});

describe('neighborStats', () => {
  function graphEdge(source: string, target: string, weight: number, totalEdgeCount: number): GraphEdge {
    return {
      source, target,
      dominantFamily: 'destruction',
      totalEdgeCount,
      weight,
      familyBreakdown: [{ familyId: 'destruction', count: totalEdgeCount, score: weight }],
      kind: 'base',
    };
  }

  it('returns one stat per incident edge, with neighbor card + deck count', () => {
    const cards = new Map([['d1', card('d1')], ['d2', card('d2')]]);
    const stats = neighborStats(
      'sel',
      [graphEdge('sel', 'd1', 1, 1), graphEdge('d2', 'sel', 2, 2)],
      cards,
      new Map([['d1', 4], ['d2', 2]]),
    );
    expect(stats).toHaveLength(2);
    expect(stats.map((s) => s.oracleId).sort()).toEqual(['d1', 'd2']);
    const d1 = stats.find((s) => s.oracleId === 'd1');
    expect(d1?.deckCount).toBe(4);
    expect(d1?.inDeck).toBe(true);
  });

  it('skips edges whose neighbor is not in the card map', () => {
    const cards = new Map([['d1', card('d1')]]);
    const stats = neighborStats(
      'sel',
      [graphEdge('sel', 'd1', 1, 1), graphEdge('sel', 'missing', 1, 1)],
      cards,
      new Map(),
    );
    expect(stats).toHaveLength(1);
    expect(stats[0]?.oracleId).toBe('d1');
  });

  it('marks neighbors not in the deck as inDeck=false with deckCount=0', () => {
    const cards = new Map([['cand', card('cand')]]);
    const [stat] = neighborStats('sel', [graphEdge('sel', 'cand', 1, 1)], cards, new Map());
    expect(stat?.inDeck).toBe(false);
    expect(stat?.deckCount).toBe(0);
  });

  it('sorts by weight desc, then deck count desc, then name asc', () => {
    const cards = new Map([
      ['a', card('a')],
      ['b', card('b')],
      ['c', card('c')],
      ['d', card('d')],
    ]);
    const stats = neighborStats(
      'sel',
      [
        graphEdge('sel', 'a', 2, 2),   // weight 2
        graphEdge('sel', 'b', 5, 5),   // weight 5 — wins
        graphEdge('sel', 'c', 2, 2),   // weight 2, deck 3 — beats a (deck 1) at tie
        graphEdge('sel', 'd', 2, 2),   // weight 2, deck 0 — last
      ],
      cards,
      new Map([['a', 1], ['c', 3]]),
    );
    expect(stats.map((s) => s.oracleId)).toEqual(['b', 'c', 'a', 'd']);
  });
});

describe('deckConnectionSummary', () => {
  function makeStat(oracleId: string, deckCount: number) {
    return {
      oracleId,
      card: card(oracleId),
      weight: 1,
      totalEdgeCount: 1,
      familyBreakdown: [],
      deckCount,
      inDeck: deckCount > 0,
    };
  }

  it('counts unique deck cards and total copies', () => {
    const summary = deckConnectionSummary([makeStat('a', 4), makeStat('b', 2), makeStat('c', 1)]);
    expect(summary).toEqual({ uniqueCards: 3, totalCopies: 7 });
  });

  it('ignores neighbors not in the deck', () => {
    const summary = deckConnectionSummary([makeStat('a', 4), makeStat('cand', 0)]);
    expect(summary).toEqual({ uniqueCards: 1, totalCopies: 4 });
  });

  it('handles an empty neighbor list', () => {
    expect(deckConnectionSummary([])).toEqual({ uniqueCards: 0, totalCopies: 0 });
  });
});
