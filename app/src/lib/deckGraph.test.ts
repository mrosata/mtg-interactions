import { describe, it, expect } from 'vitest';
import type { Card, InteractionEdge } from '@shared/types';
import {
  scoreCandidate,
  type CandidateScoreInput,
  type FilterState,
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
  onColors: new Set(['W', 'U', 'B', 'R', 'G']),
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

  it('treats colorless cards as always color-eligible', () => {
    const input: CandidateScoreInput = {
      candidate: card('c1', []),
      edgesByPair: new Map([
        ['c1|d1', [edge('c1', 'd1', 'effect.destroy_creature', 'trigger.creature_dies')]],
      ]),
      deckOracleIds: new Set(['d1']),
      filters: { offFamilies: new Set(), onColors: new Set(['B']) },
    };
    expect(scoreCandidate(input)).toBeGreaterThan(0);
  });
});
