// pipeline/rules/effect.grants_evasion.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './effect.grants_evasion';

describe('effect.grants_evasion', () => {
  it.each([
    // The Archon clause that motivated the split
    ['other creatures you control that are enchanted by auras you control have base power and toughness 4/4 and have flying'],
    // Common phrasings
    ['creatures you control have flying'],
    ['target creature gains flying until end of turn'],
    ['__SELF__ gains menace until end of turn'],
    ['each creature you control has menace'],
    // Token creation
    ['create a 1/1 white spirit creature token with flying'],
    ['create two 2/2 black zombie creature tokens with menace'],
    // Transformation
    ['target creature becomes a 4/4 flying angel'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    // Pure intrinsic keyword line — handled by has_flying / has_menace, not here
    ['flying'],
    ['flying, vigilance'],
    ['menace'],
    // Cares-about patterns — handled by condition.cares_evasion
    ['creatures with flying you control get +1/+1'],
    ['whenever a creature with flying attacks, draw a card'],
    // Self-conditional patterns — split into `effect.gains_keyword_self_conditional` in v0.14.0
    // Didact Echo: "this creature has flying as long as there are four or more permanent cards in your graveyard"
    ['descend 4 — this creature has flying as long as there are four or more permanent cards in your graveyard.'],
    // __SELF__ (lowercase, post-normalize) self-conditional grant
    ['__self__ has flying as long as you control three or more artifacts.'],
    ['__self__ gains menace while it has a +1/+1 counter on it.'],
    // Unrelated keywords
    ['target creature gains trample'],
    ['creatures you control have lifelink'],
    ['draw a card'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
