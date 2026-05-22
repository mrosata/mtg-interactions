import { describe, it, expect } from 'vitest';
import { rule } from './trigger.permanent_leaves_battlefield';

describe('trigger.permanent_leaves_battlefield', () => {
  it.each([
    ['whenever a creature leaves the battlefield'],
    ['whenever a permanent leaves the battlefield'],
    ['when this creature leaves the battlefield'],
    ['when __self__ leaves the battlefield'],
    ['whenever another creature you control leaves the battlefield'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    // No trigger keyword — just descriptive prose.
    ['the creature leaves the battlefield'],
    // Death is its own tag; this rule is for the broader LTB phrasing.
    ['whenever a creature dies'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
