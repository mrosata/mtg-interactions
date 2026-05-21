import { describe, it, expect } from 'vitest';
import { rule } from './effect.reanimate';

describe('effect.reanimate', () => {
  it.each([
    ['return target creature card from a graveyard to the battlefield'],
    ['return target creature card from your graveyard to the battlefield'],
    ['return target card from a graveyard to the battlefield'],
    ['return a creature card that was in a graveyard to the battlefield'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });
  it.each([
    ["return target creature to its owner's hand"],
    ['return target permanent to the battlefield'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
