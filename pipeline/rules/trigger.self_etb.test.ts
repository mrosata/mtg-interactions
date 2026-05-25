// pipeline/rules/trigger.self_etb.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.self_etb';

describe('trigger.self_etb', () => {
  it.each([
    // legacy templating
    ['when __self__ enters, draw a card'],
    ['when __self__ enters the battlefield, scry 2'],
    ['__self__ enters with a +1/+1 counter on it. when __self__ enters, gain 2 life'],
    // modern oracle templating
    ['when this creature enters, draw a card'],
    ['when this creature enters, scry 2.'],
    ['when this artifact enters, scry 2.'],
    ['when this enchantment enters, create a token'],
    ['when this land enters, scry 1.'],
    ['when this permanent enters, gain 1 life'],
    ['when this planeswalker enters, draw a card'],
    // "Whenever ... enters or attacks" (Impending cycle: Overlord of the Balemurk et al.)
    ['whenever this permanent enters or attacks, mill four cards'],
    ['whenever this creature enters or attacks, draw a card'],
    // reversed order
    ['whenever this creature attacks or enters, scry 1'],
    // Regression: Bitter Chill — "this Aura" / "this Room" / "this Equipment"
    // are valid modern self-references on those typed permanents.
    ['when this aura enters, tap enchanted creature'],
    ['when this room enters, draw two cards'],
    ['when this equipment enters, attach to target creature you control'],
    ['when this vehicle enters, crew it'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['whenever a creature enters, draw a card'],
    ['whenever another creature enters the battlefield'],
    ['__self__ enters with a +1/+1 counter on it'],
    ['this creature enters with two +1/+1 counters'],
    ['draw a card'],
    // "whenever <something other than self>" must still not fire
    ['whenever another creature enters or attacks, draw a card'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
