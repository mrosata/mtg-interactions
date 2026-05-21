import { describe, it, expect } from 'vitest';
import { rule } from './effect.bounce_or_blink';

describe('effect.bounce_or_blink', () => {
  it.each([
    ["return target creature to its owner's hand"],
    ["return target permanent to its owner's hand"],
    ["return target nonland permanent to your hand"],
    ['exile target creature, then return it to the battlefield'],
    ['exile target creature. return it to the battlefield'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });
  it.each([
    ['exile target creature card from a graveyard'],
    ['exile target artifact'],
    ['destroy target creature'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
