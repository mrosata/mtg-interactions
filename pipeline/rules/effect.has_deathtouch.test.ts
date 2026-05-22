import { describe, it, expect } from 'vitest';
import { rule } from './effect.has_deathtouch';

describe('effect.has_deathtouch', () => {
  it.each([
    ['deathtouch'],
    ['flying, deathtouch'],
    ['deathtouch\nwhen this creature enters, draw a card'],
    ['target creature gains deathtouch until end of turn'],
    ['other creatures you control have deathtouch'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['flying'],
    ['lifelink'],
    ['trample'],
    ['draw a card'],
    ['this creature gets +1/+1'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
