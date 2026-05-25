import { describe, it, expect } from 'vitest';
import { rule } from './effect.has_reach';

describe('effect.has_reach', () => {
  it.each([
    ['reach'],
    ['flying, reach'],
    ['reach\nwhen this creature enters, draw a card'],
    ['target creature gains reach until end of turn'],
    ['other creatures you control have reach'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['flying'],
    ['deathtouch'],
    ['lifelink'],
    ['draw a card'],
    // word-boundary protects from compound words
    ['breach the wall'],
    ['this spell costs {1} less to cast'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
