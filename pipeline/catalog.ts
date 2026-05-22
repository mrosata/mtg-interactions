// pipeline/catalog.ts
import type { TagDef } from '../shared/types';
import { aggregateTagDefsSync } from './rules/aggregator';

// Proxy keeps the synchronous `tagCatalog` array shape that callers expect, while
// delegating every property access to the aggregator's cached snapshot. Methods
// (including Symbol.iterator) are bound to the live array so `this` is correct.
export const tagCatalog: TagDef[] = new Proxy([] as TagDef[], {
  get(_target, prop) {
    const live = aggregateTagDefsSync();
    const value = Reflect.get(live, prop as keyof Array<unknown>);
    return typeof value === 'function' ? (value as Function).bind(live) : value;
  },
});

export const RULE_VERSION = 'v0.6.0'; // bumped to v0.7.0 in Phase 2
