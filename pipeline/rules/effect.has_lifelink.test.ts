import { describe, it, expect } from 'vitest';
import { rule } from './effect.has_lifelink';

describe('effect.has_lifelink', () => {
  it.each([
    ['lifelink'],
    ['flying, lifelink'],
    ['lifelink\nwhen this creature attacks, draw a card'],
    ['target creature gains lifelink until end of turn'],
    ['other creatures you control have lifelink'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['flying'],
    ['deathtouch'],
    ['whenever you gain life, draw a card'],
    ['gain 3 life'],
    ['draw a card'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
