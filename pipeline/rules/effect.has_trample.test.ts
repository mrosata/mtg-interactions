import { describe, it, expect } from 'vitest';
import { rule } from './effect.has_trample';

describe('effect.has_trample', () => {
  it.each([
    ['trample'],
    ['flying, trample'],
    ['trample\nwhen this creature attacks, draw a card'],
    ['target creature gains trample until end of turn'],
    ['other creatures you control have trample'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['flying'],
    ['deathtouch'],
    ['lifelink'],
    ['draw a card'],
    ['this creature gets +1/+1'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
