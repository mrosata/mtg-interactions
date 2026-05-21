import { describe, it, expect } from 'vitest';
import { rule } from './effect.exile_from_graveyard';

describe('effect.exile_from_graveyard', () => {
  it.each([
    ['exile target card from a graveyard'],
    ['exile two cards from your graveyard'],
    ["exile target card from target opponent's graveyard"],
    ['exile any number of cards from your graveyard'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });
  it.each([
    ['exile target creature'],
    ['exile target artifact from the battlefield'],
    ['exile cards from your hand'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
