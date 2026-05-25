import { describe, it, expect } from 'vitest';
import { rule } from './condition.cares_high_power';

describe('condition.cares_high_power', () => {
  it.each([
    // Boundary Lands Ranger style — power 4 or greater gate
    ['if you control a creature with power 4 or greater, draw a card'],
    ['creatures with power 5 or greater'],
    ['target creature with power 3 or more'],
    ['whenever a creature with power 4 or greater you control attacks'],
    ['target creature with the greatest power'],
    // Cheeky House-Mouse style — block-by-high-power restriction
    ["it can't be blocked by creatures with power 3 or greater"],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    // Low power doesn't count — different axis
    ['creatures with power 1 or less'],
    ['creatures with power 2 or less'],
    ['this creature gets +1/+0'],
    ['power and toughness are equal to'],
    ['flying'],
    ['draw a card'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
