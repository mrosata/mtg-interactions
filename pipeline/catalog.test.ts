import { describe, it, expect } from 'vitest';
import { tagCatalog } from './catalog';
import { allRules } from './rules';

describe('tag catalog', () => {
  it('every rule id is in the catalog', () => {
    const catalogIds = new Set(tagCatalog.map((t) => t.tagId));
    for (const rule of allRules) {
      expect(catalogIds.has(rule.id), `rule ${rule.id} missing from catalog`).toBe(true);
    }
  });

  it('every catalog axis matches its rule axis', () => {
    const rulesById = new Map(allRules.map((r) => [r.id, r]));
    for (const tag of tagCatalog) {
      const rule = rulesById.get(tag.tagId);
      if (rule) expect(tag.axis).toBe(rule.axis);
    }
  });

  it('every pairsWith reference resolves to a catalog entry', () => {
    const catalogIds = new Set(tagCatalog.map((t) => t.tagId));
    for (const tag of tagCatalog) {
      for (const pair of tag.pairsWith) {
        expect(catalogIds.has(pair), `${tag.tagId} pairs with unknown ${pair}`).toBe(true);
      }
    }
  });

  it('effects only pair with triggers and vice versa', () => {
    const tagsById = new Map(tagCatalog.map((t) => [t.tagId, t]));
    for (const tag of tagCatalog) {
      for (const pair of tag.pairsWith) {
        const other = tagsById.get(pair);
        if (!other) continue;
        expect(other.axis).not.toBe(tag.axis);
      }
    }
  });
});
