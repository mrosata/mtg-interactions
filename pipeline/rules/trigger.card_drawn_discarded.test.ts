// pipeline/rules/trigger.card_drawn_discarded.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.card_drawn_discarded';

describe('trigger.card_drawn_discarded', () => {
  it.each([
    ['whenever you draw a card'],
    ['whenever an opponent discards a card'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['draw a card'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
