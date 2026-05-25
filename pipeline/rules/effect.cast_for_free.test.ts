import { describe, it, expect } from 'vitest';
import { rule } from './effect.cast_for_free';

describe('effect.cast_for_free', () => {
  it.each([
    // Beseech the Mirror
    ['you may cast the exiled card without paying its mana cost'],
    // Cascade-style
    ['you may cast that card without paying its mana cost'],
    // Cosmic Intervention / generic
    ['cast a spell without paying its mana cost'],
    // Variants
    ['cast that spell without paying its mana cost'],
    ['cast it without paying its mana cost'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    // Normal cast — paid
    ['you may cast this spell from your graveyard'],
    ['cast target creature card from your hand'],
    // Tutor — finds a card but doesn't cast it free
    ['search your library for a card and put it into your hand'],
    // Cost reduction is a different axis
    ['this spell costs {2} less to cast'],
    ['flying'],
    ['draw a card'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
