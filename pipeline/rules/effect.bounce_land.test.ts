import { describe, it, expect } from 'vitest';
import { rule } from './effect.bounce_land';

describe('effect.bounce_land', () => {
  it.each([
    ['return target land to its owner\'s hand'],
    ['return target nonbasic land to its owner\'s hand'],
    ['exile target land, then return that land to the battlefield'],
    ['return target permanent to its owner\'s hand'],
    ['return target noncreature permanent to its owner\'s hand'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['return target nonland permanent to its owner\'s hand'],
    ['return target creature to its owner\'s hand'],
    ['destroy target land'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
