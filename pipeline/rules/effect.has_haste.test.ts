import { describe, it, expect } from 'vitest';
import { rule } from './effect.has_haste';

describe('effect.has_haste', () => {
  it.each([
    ['haste'],
    ['flying, haste'],
    ['haste\nwhen this creature enters, draw a card'],
    ['target creature gains haste until end of turn'],
    ['creatures you control have haste'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['flying'],
    ['lifelink'],
    ['trample'],
    ['draw a card'],
    // word boundary
    ['hastener of the dawn'],
    ['this creature gets +1/+0'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
