import { describe, it, expect } from 'vitest';
import { rule } from './effect.copy_spell';

describe('effect.copy_spell', () => {
  it.each([
    ['copy target spell'],
    ['copy target instant or sorcery spell'],
    ['copy that spell'],
    ['copy the spell'],
    ['copy target instant'],
    ['copy target sorcery'],
    ['whenever you cast an instant or sorcery spell, copy it'],
    ['copy it for each other instant and sorcery spell you cast'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['copy target creature'],                                     // -> effect.clone_in_place
    ['create a token that is a copy of target creature'],         // -> effect.copy_permanent_token
    ['create a token that\'s a copy of target permanent'],        // -> effect.copy_permanent_token
    ['draw a card'],                                              // unrelated
    ['destroy target creature'],                                  // unrelated
    ['copy this creature'],                                       // not target/that/the spell phrasing
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
