// pipeline/rules/effect.edict.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './effect.edict';

describe('effect.edict', () => {
  it.each([
    // Diabolic Edict / Tribute to Hunger / Consumed by Greed
    ['target opponent sacrifices a creature.'],
    // Gix's Command / Deadly Brew / Pick Your Poison
    ['each opponent sacrifices a creature.'],
    // Innocent Blood / Season of Loss / Social Snub
    ['each player sacrifices a creature.'],
    // Liliana, Dreadhorde General / Rankle's Prank / Abyssal Gorestalker
    ['each player sacrifices two creatures.'],
    // Susurian Dirgecraft
    ['each opponent sacrifices a nontoken creature.'],
    // Throne of the Grim Captain
    ['each opponent sacrifices a nonland permanent.'],
    // Kefka, Ruler of Ruin
    ['each opponent sacrifices a permanent.'],
    // Meathook Massacre II
    ['each player sacrifices x creatures.'],
    // Sporogenic Infection / Gatekeeper of Malakir
    ['target player sacrifices a creature.'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    // Controller-side sacrifice — NOT an edict
    ['as an additional cost to cast this spell, sacrifice a creature.'],
    ['sacrifice a creature: add one mana of any color.'],
    ['sacrifice another creature.'],
    // Unrelated
    ['target opponent loses 2 life.'],
    ['each opponent draws a card.'],
    // Edict-adjacent but not a sacrifice (discard)
    ['each opponent discards a card.'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
