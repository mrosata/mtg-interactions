// pipeline/rules/trigger.spell_cast.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.spell_cast';

describe('trigger.spell_cast', () => {
  it.each([
    ['whenever you cast a spell'],
    ['whenever you cast an instant spell'],
    // Regression (Scalding Viper): opponent-cast / "an opponent casts" form —
    // the punisher / pingback shape.
    ['whenever an opponent casts a spell with mana value 3 or less, __self__ deals 1 damage to that player'],
    ['whenever a player casts a noncreature spell, draw a card'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['create a token when you cast'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
