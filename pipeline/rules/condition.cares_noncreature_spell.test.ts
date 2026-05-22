import { describe, it, expect } from 'vitest';
import { rule } from './condition.cares_noncreature_spell';

describe('condition.cares_noncreature_spell', () => {
  it.each([
    ['whenever you cast a noncreature spell, draw a card'],
    ['whenever you cast an instant or sorcery spell, this creature gets +1/+1 until end of turn'],
    ['whenever you cast a sorcery or instant, scry 1'],
    ['whenever a player casts a noncreature spell, you may draw a card'],
    ['whenever you cast an instant or sorcery, deal 1 damage to any target'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['whenever you cast a creature spell, draw a card'],         // opposite — creature spells
    ['whenever you cast this spell, gain 2 life'],                // self-cast
    ['search your library for an instant or sorcery card'],       // looking, not casting
    ['draw a card'],
    ['destroy target creature'],
    ['flying'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
