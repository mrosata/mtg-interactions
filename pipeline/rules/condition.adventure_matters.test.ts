import { describe, it, expect } from 'vitest';
import { rule } from './condition.adventure_matters';

describe('condition.adventure_matters', () => {
  it.each([
    ['whenever you cast an adventure spell, draw a card'],
    ['whenever you cast an adventure, this creature gets +1/+1 until end of turn'],
    ['whenever you cast another adventure spell, scry 1'],
    ['adventure spells you cast cost {1} less to cast'],
    ['return target adventure card from your graveyard to your hand'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['draw a card'],
    ['destroy target creature'],
    ['flying'],
    ['create a treasure token'],
    ['gain 3 life'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
