// pipeline/rules/trigger.another_creature_etb.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.another_creature_etb';

describe('trigger.another_creature_etb', () => {
  it.each([
    ['whenever a creature enters, draw a card'],
    ['whenever another creature you control enters'],
    ['whenever a creature you control enters the battlefield, gain 1 life'],
    // Regression: Extraordinary Journey — plural "one or more (nontoken)?
    // creatures enter" form. The trigger fires when ANY creature ETBs; the
    // plural quantifier is a "this ability triggers only once each turn"
    // dedupe, not a semantic change.
    ['whenever one or more nontoken creatures enter, you draw a card'],
    ['whenever one or more creatures you control enter the battlefield'],
    // Regression (Lord Skitter, Sewer King; Obyra, Dreaming Duelist): tribal
    // "another <Tribe>" frame — names a creature type instead of "creature".
    ['whenever another rat you control enters, exile up to one target card from an opponent\'s graveyard'],
    ['whenever another faerie you control enters, each opponent loses 1 life'],
    // Regression (The Irencrag): adjective between quantifier and "creature".
    ['whenever a legendary creature you control enters, you may have __self__ become a legendary equipment'],
    // Other common adjective-before-creature forms.
    ['whenever a nontoken creature you control enters, draw a card'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['when __self__ enters, scry 2'],
    ['draw a card'],
    ['__self__ enters with a +1/+1 counter'],
    // The new tribal arm must NOT fire on other permanent-type ETBs — those
    // have their own trigger.another_<type>_etb tags.
    ['whenever another artifact you control enters, draw a card'],
    ['whenever another enchantment you control enters, scry 1'],
    ['whenever another land you control enters, gain 1 life'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
