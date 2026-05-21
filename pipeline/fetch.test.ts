// pipeline/fetch.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { stripScryfallCard, fetchSetFromScryfall } from './fetch';
import fixture from './fixtures/scryfall-tdm-sample.json' with { type: 'json' };

describe('stripScryfallCard', () => {
  it('keeps only the fields we care about', () => {
    const raw = fixture.data[0];
    const card = stripScryfallCard(raw);
    expect(card.oracleId).toBe(raw.oracle_id);
    expect(card.name).toBe('Token Maker');
    expect(card.cmc).toBe(3);
    expect(card.colors).toEqual(['W']);
    expect(card.types).toContain('Creature');
    expect(card.subtypes).toEqual(['Human', 'Soldier']);
    expect(card.imageUrl).toBe('https://example.test/token-maker.jpg');
    expect(card.tags).toEqual([]);
  });

  it('handles cards with no power/toughness', () => {
    const raw = fixture.data[2];
    const card = stripScryfallCard(raw);
    expect(card.power).toBeNull();
    expect(card.toughness).toBeNull();
  });

  it('concatenates oracle text from card_faces when top-level oracle_text is empty', () => {
    const dfc = {
      oracle_id: '00000000-0000-0000-0000-00000000FACE',
      name: 'Flip Card',
      set: 'tdm', collector_number: '99',
      cmc: 3, type_line: 'Creature // Land',
      oracle_text: '',
      rarity: 'rare',
      card_faces: [
        { oracle_text: 'Whenever a creature enters, draw a card.' },
        { oracle_text: 'Create a 1/1 token.' },
      ],
    };
    const card = stripScryfallCard(dfc as any);
    expect(card.oracleText).toContain('Whenever a creature enters');
    expect(card.oracleText).toContain('Create a 1/1 token');
  });
});

describe('fetchSetFromScryfall', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns stripped cards from a single page response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => fixture,
    }));
    const cards = await fetchSetFromScryfall('tdm');
    expect(cards).toHaveLength(5);
    expect(cards[0].name).toBe('Token Maker');
  });

  it('throws on non-ok response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      statusText: 'Service Unavailable',
    }));
    await expect(fetchSetFromScryfall('tdm')).rejects.toThrow(/503/);
  });
});
