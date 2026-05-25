// pipeline/rules/trigger.card_drawn_discarded.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.card_drawn_discarded';

describe('trigger.card_drawn_discarded', () => {
  it.each([
    ['whenever you draw a card'],
    ['whenever an opponent discards a card'],
    // Nth-draw triggers are a recurring set theme (e.g. MKM).
    ['whenever you draw your second card each turn'],
    ['whenever you draw your first card each turn'],
    ['whenever you draw your third card each turn'],
    ['whenever a player draws their second card each turn'],
    // Regression (Talion's Messenger): "When you discard a card this way" —
    // single-fire "when" trigger anchored to a preceding ability's discard,
    // not "whenever".
    ['when you discard a card this way, put a +1/+1 counter on target faerie you control'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['draw a card'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
