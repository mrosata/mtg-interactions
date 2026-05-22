import { describe, it, expect } from 'vitest';
import { rule } from './effect.sacrifice_land';

describe('effect.sacrifice_land', () => {
  it.each([
    ['sacrifice a land'],
    ['sacrifice another land'],
    ['sacrifice target land'],
    ['sacrifice two lands'],
    ['as an additional cost to cast this spell, sacrifice a land'],
    ['sacrifice a permanent'],
    ['sacrifice a noncreature permanent'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['sacrifice a nonland permanent'],
    ['sacrifice a creature'],
    ['destroy target land'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
