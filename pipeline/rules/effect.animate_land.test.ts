import { describe, it, expect } from 'vitest';
import { rule } from './effect.animate_land';

describe('effect.animate_land', () => {
  it.each([
    // Brave the Wilds (bargained) — animates land into elemental
    ['target land you control becomes a 3/3 elemental creature with haste that\'s still a land'],
    // Awaken / Nissa, Worldwaker style
    ['target land you control becomes a 4/4 creature'],
    ['each land you control becomes a 1/1 creature until end of turn'],
    // With type added
    ['target land becomes a 2/2 white knight creature with first strike'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    // Self-animate via activated ability — that's effect.is_manland, not animate_land
    ['{2}{r}: __self__ becomes a 4/4 creature with haste until end of turn'],
    // Tutor
    ['search your library for a land card'],
    // Land destruction
    ['destroy target land'],
    // Normal mana production
    ['{t}: add {g}'],
    ['flying'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
