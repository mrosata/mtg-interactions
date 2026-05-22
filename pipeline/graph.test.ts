// pipeline/graph.test.ts
import { describe, it, expect } from 'vitest';
import { buildEdges } from './graph';
import type { Card, TagDef } from '../shared/types';

const catalog: TagDef[] = [
  { tagId: 'effect.create_token', axis: 'effect', label: '', description: '',
    pairsWith: ['trigger.creature_etb'] },
  { tagId: 'trigger.creature_etb', axis: 'trigger', label: '', description: '',
    pairsWith: ['effect.create_token'] },
];

function card(
  oracleId: string,
  tagIds: { id: string; axis: 'trigger' | 'effect' | 'condition' }[],
): Card {
  return {
    oracleId, name: oracleId, set: 't', printings: ['t'], collectorNumber: '1',
    manaCost: null, cmc: 0, colors: [], colorIdentity: [],
    typeLine: '', types: [], subtypes: [], supertypes: [],
    oracleText: '', keywords: [], power: null, toughness: null,
    rarity: 'common', imageUrl: '',
    tags: tagIds.map((t) => ({ tagId: t.id, axis: t.axis, evidence: '' })),
  };
}

describe('buildEdges', () => {
  it('creates edges from effect-bearing card to trigger-bearing card', () => {
    const A = card('A', [{ id: 'effect.create_token', axis: 'effect' }]);
    const B = card('B', [{ id: 'trigger.creature_etb', axis: 'trigger' }]);
    const edges = buildEdges([A, B], catalog);
    expect(edges).toHaveLength(1);
    expect(edges[0].source).toBe('A');
    expect(edges[0].target).toBe('B');
    expect(edges[0].reason).toEqual({
      sourceTagId: 'effect.create_token',
      targetTagId: 'trigger.creature_etb',
      direction: 'source_produces_for_target',
    });
  });

  it('creates bidirectional edges when both cards have both axes', () => {
    const A = card('A', [
      { id: 'effect.create_token', axis: 'effect' },
      { id: 'trigger.creature_etb', axis: 'trigger' },
    ]);
    const B = card('B', [
      { id: 'effect.create_token', axis: 'effect' },
      { id: 'trigger.creature_etb', axis: 'trigger' },
    ]);
    const edges = buildEdges([A, B], catalog);
    // A→B and B→A
    expect(edges).toHaveLength(2);
    expect(new Set(edges.map((e) => `${e.source}->${e.target}`)))
      .toEqual(new Set(['A->B', 'B->A']));
  });

  it('does not create self-edges', () => {
    const A = card('A', [
      { id: 'effect.create_token', axis: 'effect' },
      { id: 'trigger.creature_etb', axis: 'trigger' },
    ]);
    expect(buildEdges([A], catalog)).toEqual([]);
  });

  it('creates edges from effect-bearing card to condition-bearing card', () => {
    const conditionCatalog: TagDef[] = [
      { tagId: 'effect.plus_one_counter', axis: 'effect', label: '', description: '',
        pairsWith: ['condition.cares_plus_one_counter'] },
      { tagId: 'condition.cares_plus_one_counter', axis: 'condition', label: '', description: '',
        pairsWith: ['effect.plus_one_counter'] },
    ];
    const A = card('A', [{ id: 'effect.plus_one_counter', axis: 'effect' }]);
    const B = card('B', [{ id: 'condition.cares_plus_one_counter', axis: 'condition' }]);
    const edges = buildEdges([A, B], conditionCatalog);
    expect(edges).toHaveLength(1);
    expect(edges[0].source).toBe('A');
    expect(edges[0].target).toBe('B');
    expect(edges[0].reason.targetTagId).toBe('condition.cares_plus_one_counter');
  });

  it('produces no duplicate edges for the same tag pair', () => {
    const A = card('A', [
      { id: 'effect.create_token', axis: 'effect' },
      { id: 'effect.create_token', axis: 'effect' }, // duplicate tag (shouldn't happen but guard)
    ]);
    const B = card('B', [{ id: 'trigger.creature_etb', axis: 'trigger' }]);
    const edges = buildEdges([A, B], catalog);
    expect(edges).toHaveLength(1);
  });

  it('emits an edge when only the condition side declares the pairing', () => {
    // The effect has empty pairsWith; only the condition declares it.
    const oneSidedCatalog: TagDef[] = [
      { tagId: 'effect.life_changed', axis: 'effect', label: '', description: '', pairsWith: [] },
      { tagId: 'condition.cares_lifegain', axis: 'condition', label: '', description: '',
        pairsWith: ['effect.life_changed'] },
    ];
    const A = card('A', [{ id: 'effect.life_changed', axis: 'effect' }]);
    const B = card('B', [{ id: 'condition.cares_lifegain', axis: 'condition' }]);
    const edges = buildEdges([A, B], oneSidedCatalog);
    expect(edges).toHaveLength(1);
    expect(edges[0]).toMatchObject({
      source: 'A',
      target: 'B',
      reason: { sourceTagId: 'effect.life_changed', targetTagId: 'condition.cares_lifegain' },
    });
  });

  it('emits an edge when only the trigger side declares the pairing', () => {
    const oneSidedCatalog: TagDef[] = [
      { tagId: 'effect.create_token', axis: 'effect', label: '', description: '', pairsWith: [] },
      { tagId: 'trigger.creature_etb', axis: 'trigger', label: '', description: '',
        pairsWith: ['effect.create_token'] },
    ];
    const A = card('A', [{ id: 'effect.create_token', axis: 'effect' }]);
    const B = card('B', [{ id: 'trigger.creature_etb', axis: 'trigger' }]);
    const edges = buildEdges([A, B], oneSidedCatalog);
    expect(edges).toHaveLength(1);
  });

  it('does not duplicate edges when both sides declare the pairing', () => {
    // catalog (top of file) already declares the pairing on both sides.
    const A = card('A', [{ id: 'effect.create_token', axis: 'effect' }]);
    const B = card('B', [{ id: 'trigger.creature_etb', axis: 'trigger' }]);
    const edges = buildEdges([A, B], catalog);
    expect(edges).toHaveLength(1);
  });

  it('tribe edge only forms when token creature type matches', () => {
    const humansMaker: Card = {
      ...card('humans-maker', [{ id: 'effect.create_creature_token', axis: 'effect' }]),
      tags: [
        {
          tagId: 'effect.create_creature_token',
          axis: 'effect',
          evidence: 'create a 1/1 white human soldier creature token',
          metadata: { creatureTypes: ['human', 'soldier'] },
        },
      ],
    };
    const zombiesMaker: Card = {
      ...card('zombies-maker', [{ id: 'effect.create_creature_token', axis: 'effect' }]),
      tags: [
        {
          tagId: 'effect.create_creature_token',
          axis: 'effect',
          evidence: 'create a 2/2 black zombie creature token',
          metadata: { creatureTypes: ['zombie'] },
        },
      ],
    };
    const humansPayoff = card('humans-payoff', [
      { id: 'condition.cares_tribe.human', axis: 'condition' },
    ]);
    const tribeCatalog: TagDef[] = [
      { tagId: 'effect.create_creature_token', axis: 'effect', label: '', description: '', pairsWith: [] },
      { tagId: 'condition.cares_tribe.human', axis: 'condition', label: '', description: '',
        pairsWith: ['effect.create_creature_token'] },
    ];
    const edges = buildEdges([humansMaker, zombiesMaker, humansPayoff], tribeCatalog);
    const tribeEdges = edges.filter((e) => e.reason.targetTagId === 'condition.cares_tribe.human');
    expect(tribeEdges).toHaveLength(1);
    expect(tribeEdges[0]?.source).toBe('humans-maker');
  });
});
