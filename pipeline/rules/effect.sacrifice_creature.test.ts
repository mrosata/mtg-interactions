import { describe, it, expect } from 'vitest';
import { rule } from './effect.sacrifice_creature';

describe('effect.sacrifice_creature', () => {
  it.each([
    ['sacrifice a creature'],
    ['sacrifice another creature'],
    ['sacrifice target creature'],
    ['sacrifice three creatures'],
    ['as an additional cost to cast this spell, sacrifice a creature'],
    ['sacrifice a permanent'],
    ['sacrifice a nonland permanent'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['sacrifice a noncreature permanent'],
    ['sacrifice an artifact'],
    ['sacrifice a land'],
    ['destroy target creature'],
    ['exile target creature'],
    // Regression: Faunsbane Troll — "sacrifice an aura attached to this
    // creature" sacrifices the Aura, not the creature. The creature noun
    // appears only as a modifier on the aura.
    ['{1}, sacrifice an aura attached to this creature: this creature fights target creature you don\'t control'],
    ['sacrifice an aura attached to a creature'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
