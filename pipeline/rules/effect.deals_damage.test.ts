import { describe, it, expect } from 'vitest';
import { rule } from './effect.deals_damage';

describe('effect.deals_damage', () => {
  it.each([
    ['__self__ deals 2 damage to any target'],
    ['__self__ deals 3 damage to target creature or player'],
    ['__self__ deals 1 damage to each opponent'],
  ])('matches __self__ + literal damage: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  // The card uses "this <type>" as its self-reference instead of being
  // name-substituted. Modern oracle templating ("this creature deals 1
  // damage") and Rooms ("this Room deals damage equal to...") both produce
  // this shape. We accept it for the same self-ref types the trigger.self_etb
  // rule does, plus 'room' (added in Duskmourn).
  it.each([
    ['{t}: this creature deals 1 damage to each opponent'],
    ['{1}{r}: this creature deals 1 damage to any target'],
    ['this artifact deals 2 damage to target creature'],
    ['this room deals damage equal to the number of cards in your hand to target creature an opponent controls'],
    ['this creature deals x damage to each creature and planeswalker'],
    ['this creature deals damage equal to its power to any other target'],
  ])('matches "this <type>" self-references: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['whenever __self__ deals damage'],
    ['whenever __self__ deals combat damage to a player'],
    ['whenever this creature deals combat damage to a player, put a counter on it'],
    ['if __self__ would deal damage'],
    ['if __self__ would deal damage to a creature you control'],
    ['target creature deals 2 damage to any target'], // other creature, not self
    ['create a 2/2 creature token. it deals 2 damage'], // token, not self
  ])('does not match (triggers, prevented damage, other creatures): %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });

  // Regression: Food Fight — grants an activated ability whose effect is "it
  // deals damage...". The "it" refers to the host artifact, scoped via the
  // ": " separator that follows the activated-ability cost.
  it.each([
    ['artifacts you control have "{2}, sacrifice this artifact: it deals damage to any target equal to 1 plus the number of permanents you control"'],
    ['{t}, sacrifice this artifact: it deals 2 damage to any target'],
    ['{r}: it deals x damage to target creature'],
  ])('matches granted-ability "it deals damage" inside quoted text: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  // Regression (Idol of the Deep King, Magmatic Galleon): modern ETB
  // templating uses "When this <type> enters, it deals N damage" — the
  // ", it" lookbehind captures the host reference (distinct from the
  // ". it" token reference).
  it.each([
    ['when this artifact enters, it deals 2 damage to any target.'],
    ['when this vehicle enters, it deals 5 damage to target creature an opponent controls.'],
  ])('matches comma-it ETB self-references: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  // v0.12.9 regression — variable-amount damage that's been previously bound.
  // Imodane the Pyrohammer: "Imodane deals that much damage to each opponent"
  // (after normalization: "__self__ deals that much damage to each opponent").
  // The amount is referenced as "that much" / "that many" earlier in the
  // ability — still a damage-dealing effect.
  it.each([
    ['__self__ deals that much damage to each opponent'],
    ['this creature deals that much damage to any target'],
  ])('matches __self__ + variable bound damage: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });
});
