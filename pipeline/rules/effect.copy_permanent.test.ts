import { describe, it, expect } from 'vitest';
import { rule } from './effect.copy_permanent';

describe('effect.copy_permanent', () => {
  it.each([
    ["create a token that's a copy of target creature"],
    ["create a token that's a copy of"],
    ["create two tokens that are copies of target creature"],
    ['copy target creature'],
    ['copy that creature'],
    ['create a tapped token that is a copy of target permanent'],
    ['copy target artifact'],
    ['create a tapped and attacking token that is a copy of it'],
    ['you may have this creature enter as a copy of any creature on the battlefield'],
    ['this creature becomes a copy of target creature'],
    ['each nonland permanent you control becomes a copy of target non-aura permanent'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['copy target spell'],                                   // -> effect.copy_spell
    ['copy target instant or sorcery spell'],                // -> effect.copy_spell
    ['copy that spell'],                                     // -> effect.copy_spell
    ['draw a card'],                                         // unrelated
    ['destroy target creature'],                             // unrelated
    ['create a 1/1 white spirit creature token'],            // token but not a copy
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
