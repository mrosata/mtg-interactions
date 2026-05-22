import { describe, it, expect } from 'vitest';
import { rule } from './effect.destroy_land';

describe('effect.destroy_land', () => {
  it.each([
    ['destroy target land'],
    ['destroy all lands'],
    ['destroy target nonbasic land'],
    ['destroy target permanent'],
    ['destroy each nontoken permanent'],
    ['destroy target noncreature permanent'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['destroy target nonland permanent'],
    ['destroy target creature'],
    ['destroy target artifact'],
    ['sacrifice a land'],
    ['target land becomes a 4/4 elemental creature'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
