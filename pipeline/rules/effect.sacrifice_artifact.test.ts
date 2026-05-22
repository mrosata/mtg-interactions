import { describe, it, expect } from 'vitest';
import { rule } from './effect.sacrifice_artifact';

describe('effect.sacrifice_artifact', () => {
  it.each([
    ['sacrifice an artifact'],
    ['sacrifice another artifact'],
    ['sacrifice target artifact'],
    ['sacrifice two artifacts'],
    ['sacrifice a permanent'],
    ['sacrifice a nonland permanent'],
    ['sacrifice a noncreature permanent'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['sacrifice a nonartifact permanent'],
    ['sacrifice a creature'],
    ['sacrifice a land'],
    ['destroy target artifact'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
