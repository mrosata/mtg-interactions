import { describe, it, expect } from 'vitest';
import { rule } from './effect.has_evasion';

describe('effect.has_evasion', () => {
  it.each([
    ['flying'],
    ['flying, vigilance'],
    ['flying\nwhen this creature enters, draw a card'],
    ['menace'],
    ['intimidate'],
    ['target creature gains flying until end of turn'],
    ['other creatures you control have menace'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['trample'],
    ['deathtouch'],
    ['vigilance'],
    ['lifelink'],
    ['draw a card'],
    ['this creature gets +1/+1'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
