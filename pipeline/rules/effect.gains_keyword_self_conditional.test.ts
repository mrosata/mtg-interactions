import { describe, it, expect } from 'vitest';
import { rule } from './effect.gains_keyword_self_conditional';

describe('effect.gains_keyword_self_conditional', () => {
  it.each([
    // Didact Echo — descend gating
    ['descend 4 — this creature has flying as long as there are four or more permanent cards in your graveyard.'],
    // __SELF__ form, "as long as"
    ['__self__ has menace as long as you control three or more artifacts.'],
    // "while" gating
    ['__self__ has flying while there is a +1/+1 counter on it.'],
    // "if" gating, paired with stat boost
    ['this creature gets +2/+2 and has flying if you control a swamp.'],
    // Combined "this <type> has <kw>" with as long as
    ['this artifact has flying as long as it is enchanted.'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    // Other-creature anthem — handled by grants_evasion
    ['creatures you control have flying.'],
    // Token creation — handled by grants_evasion
    ['create a 1/1 white spirit creature token with flying.'],
    // Bare grant without self anchor
    ['target creature gains flying until end of turn.'],
    // Cares-about — handled by condition.cares_evasion
    ['creatures with flying you control get +1/+1.'],
    // Unrelated keyword
    ['this creature has trample as long as you control four lands.'],
    // Plain prose
    ['draw a card.'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
