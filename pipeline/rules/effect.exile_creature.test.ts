import { describe, it, expect } from 'vitest';
import { rule } from './effect.exile_creature';

describe('effect.exile_creature', () => {
  it.each([
    ['exile target creature'],
    ['exile target attacking creature'],
    ['exile all creatures'],
    ['exile each creature with mana value 3 or less'],
    // Replacement form
    ['if a creature would die, exile it instead'],
    ['if that creature would die this turn, exile it instead'],
    // Broad / qualified-broad including creature
    ['exile target permanent'],
    ['exile target nonland permanent'],
    // Regression: Cooped Up — Aura-frame activated exile.
    ['{2}{w}: exile enchanted creature'],
    ['exile enchanted creature'],
    ['exile equipped creature'],
    // Regression (Werefox Bodyguard): "up to one other target" — determiner
    // includes "other" between "up to N" and "target".
    ['exile up to one other target non-fox creature until __self__ leaves the battlefield'],
    ['exile another target creature you control'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['exile target noncreature permanent'],
    ['exile target artifact'],
    ['exile target enchantment'],
    ['destroy target creature'],
    ['return target creature to its owner\'s hand'],
    // Regression (Abuelo, Ancestral Echo): "exile … Return it to the battlefield"
    // is a flicker (bounce/blink axis), not removal. effect.bounce_creature covers it.
    ['{1}{w}{u}: exile another target creature or artifact you control. return it to the battlefield under its owner\'s control at the beginning of the next end step.'],
    ['exile target creature. return it to the battlefield under its owner\'s control at the beginning of the next end step.'],
    ['exile target creature, then return it to the battlefield under its owner\'s control'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
