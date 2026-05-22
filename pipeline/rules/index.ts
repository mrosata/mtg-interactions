// pipeline/rules/index.ts
export { aggregateRules as allRulesAsync, ensureWarmed } from './aggregator';
import { aggregateRulesSync } from './aggregator';
// Proxy keeps the synchronous `allRules` array shape that callers expect, while
// delegating every property access to the aggregator's cached snapshot. Methods
// (including Symbol.iterator) are bound to the live array so `this` is correct.
export const allRules = new Proxy([] as unknown as ReturnType<typeof aggregateRulesSync>, {
  get(_target, prop) {
    const live = aggregateRulesSync();
    const value = Reflect.get(live, prop as keyof Array<unknown>);
    return typeof value === 'function' ? (value as Function).bind(live) : value;
  },
});
