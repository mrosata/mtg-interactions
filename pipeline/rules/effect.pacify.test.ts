import { describe, it, expect } from 'vitest';
import { rule } from './effect.pacify';

describe('effect.pacify', () => {
  it.each([
    // Cooped Up
    ["enchanted creature can't attack or block"],
    // Pacifism
    ["enchanted creature can't attack"],
    // Falter / Bellowing Bruiser adventure
    ["up to two target creatures can't block this turn"],
    ["target creature can't block this turn"],
    // Aura/Equipment frame
    ["equipped creature can't block"],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    // The actual attack — a buff, not a lockdown
    ["target creature attacks if able"],
    // ETB / tap modifiers — different axis
    ["this creature enters tapped"],
    ["doesn't untap during your untap step"],
    ['draw a card'],
    ['flying'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
