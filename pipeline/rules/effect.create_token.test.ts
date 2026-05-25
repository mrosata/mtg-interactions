import { describe, it, expect } from 'vitest';
import { rule } from './effect.create_token';

describe('effect.create_token', () => {
  it.each([
    ['create a 1/1 white soldier creature token'],
    ['create a treasure token'],
    ['create two 2/2 green wolf creature tokens'],
    ['create a 1/1 colorless thopter artifact creature token'],
    // Regression (Stroke of Midnight): "its controller creates a ... token"
    // (third-person form when a different player creates the token).
    ['its controller creates a 1/1 white human creature token'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });
  it.each([
    ['whenever a token is created'],
    ['if a token was put onto the battlefield'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
