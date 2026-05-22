import { describe, it, expect } from 'vitest';
import { rule } from './effect.has_prowess';

describe('effect.has_prowess', () => {
  it.each([
    ['prowess'],
    ['flying, prowess'],
    ['prowess\nwhenever you cast a noncreature spell, draw a card'],
    ['target creature gains prowess until end of turn'],
    ['other creatures you control have prowess'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['vigilance'],
    ['flying'],
    ['draw a card'],
    ['destroy target creature'],
    ['whenever you cast a noncreature spell, this creature gets +1/+1 until end of turn'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
