import { describe, it, expect } from 'vitest';
import { rule } from './effect.has_first_strike';

describe('effect.has_first_strike', () => {
  it.each([
    ['first strike'],
    ['flying, first strike'],
    ['first strike\nwhen this creature enters, draw a card'],
    ['target creature gains first strike until end of turn'],
    ['other creatures you control have first strike'],
  ])('matches first strike: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it('matches double strike and sets metadata.doubleStrike', () => {
    const r = rule.match('double strike');
    expect(r).toBeTruthy();
    expect(r).toMatchObject({ metadata: { doubleStrike: true } });
  });

  it('matches "gains double strike" and sets metadata.doubleStrike', () => {
    const r = rule.match('target creature gains double strike until end of turn');
    expect(r).toBeTruthy();
    expect(r).toMatchObject({ metadata: { doubleStrike: true } });
  });

  it('matches "first strike" without doubleStrike metadata', () => {
    const r = rule.match('first strike');
    expect(r).toBeTruthy();
    if (typeof r === 'object' && r !== false) {
      expect(r.metadata).toBeUndefined();
    }
  });

  it.each([
    ['flying'],
    ['deathtouch'],
    ['trample'],
    ['draw a card'],
    ['this creature gets +1/+1'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
