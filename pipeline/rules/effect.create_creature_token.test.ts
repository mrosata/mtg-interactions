import { describe, it, expect } from 'vitest';
import { rule } from './effect.create_creature_token';

describe('effect.create_creature_token', () => {
  it.each([
    ['create a 1/1 white soldier creature token'],
    ['create two 2/2 green wolf creature tokens'],
    ['create a 1/1 colorless thopter artifact creature token'],
    ['create three 1/1 white spirit creature tokens with flying'],
    ['create a 1/1 token copy of it'],
    ['create a 4/4 angel creature token with flying and vigilance'],
    ['create a 2/2 colorless cat artifact creature token named pet'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['create a treasure token'],
    ['create a monster role token attached to target creature you control'],
    ['create a food token'],
    ['create a clue token'],
    ['create a tapped colorless artifact token named meteorite'],
    ['create a powerstone token'],
    ['draw a card'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
