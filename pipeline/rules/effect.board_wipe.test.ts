import { describe, it, expect } from 'vitest';
import { rule } from './effect.board_wipe';

describe('effect.board_wipe', () => {
  it.each([
    ['destroy all creatures'],
    ['destroy all creatures with mana value 3 or less'],
    ['exile all creatures'],
    ['destroy each creature'],
    ['destroy all nonland permanents'],
    ['destroy all attacking creatures'],
    ['exile each nontoken creature'],
    ['destroy all artifacts and enchantments'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['destroy target creature'],
    ['all creatures get +1/+1 until end of turn'],
    ['target creature gets -3/-3 until end of turn'],
    ['return all creatures to their owners hands'],
    ['draw a card'],
    ['counter target spell'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
