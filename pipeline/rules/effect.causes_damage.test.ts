import { describe, it, expect } from 'vitest';
import { rule } from './effect.causes_damage';

describe('effect.causes_damage', () => {
  it.each([
    // Callous Sell-Sword adventure (Burn Together)
    ['target creature you control deals damage equal to its power to any other target'],
    // Soul's Fire-style fling
    ['target creature you control deals damage equal to its power to any target'],
    // Toughness-based fling
    ['target creature you control deals damage equal to its toughness to target creature you don\'t control'],
    // Literal-amount, external creature
    ['target creature deals 2 damage to any target'],
    // X-damage, external creature
    ['target creature you control deals x damage to target creature an opponent controls'],
    // Aura/Equipment frame
    ['enchanted creature deals damage equal to its power'],
    ['equipped creature deals 3 damage to target creature'],
    // "Another creature" frame
    ['another creature you control deals damage equal to its toughness'],
    // Plural "creatures … each deal damage" frame (Graceful Takedown)
    ['any number of target enchanted creatures you control and up to one other target creature you control each deal damage equal to their power to target creature you don\'t control'],
    ['target creatures you control each deal damage equal to their power to target creature'],
  ])('matches indirect damage: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    // Self damage — covered by effect.deals_damage, not this rule
    ['__self__ deals 2 damage to any target'],
    ['this creature deals 1 damage to each opponent'],
    ['this creature deals damage equal to its power to any target'],
    // Trigger contexts — different axis
    ['whenever a creature deals damage'],
    ['whenever target creature deals combat damage to a player, draw a card'],
    // Conditional/prevention — different axis
    ['if a creature would deal damage'],
    // Token creation + "it deals damage" — pronoun back-reference; we don't
    // resolve "it" so this isn't tagged. Edge case; not common in standard.
    ['create a 2/2 creature token. it deals 2 damage to any target'],
    // Unrelated
    ['draw a card'],
    ['flying'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
