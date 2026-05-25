import { describe, it, expect } from 'vitest';
import { rule } from './effect.exile_from_graveyard';

describe('effect.exile_from_graveyard', () => {
  it.each([
    // Targeted graveyard-hate, foreign-graveyard form.
    ['exile target card from a graveyard'],
    ['exile target creature card from a graveyard'],
    ["exile target card from target opponent's graveyard"],
    // Regression (Lord Skitter, Sewer King): "from an opponent's graveyard"
    // (indefinite "an" rather than "target") — surrogate for exile-each.
    ["exile up to one target card from an opponent's graveyard"],
    // "from your graveyard" only counts as an effect when `target` qualifies it.
    ['exile up to two target cards from your graveyard'],
    ['exile target nonland card with mana value 3 or less from your graveyard'],
    // Regression (Specter of Mortality): "exile one or more X cards from your
    // graveyard" — variable-scope graveyard exile that scales an effect by the
    // count chosen. Not a cost form (no colon), so admissible.
    ['you may exile one or more creature cards from your graveyard'],
    // Mass-wipe form (e.g. Soul-Guide Lantern's sacrifice ability).
    ['exile each opponent\'s graveyard'],
    // Regression (Sentinel of Lost Lore): singular "target player's graveyard"
    // (bulk single-graveyard exile).
    ["exile target player's graveyard"],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['exile target creature'],
    ['exile target artifact from the battlefield'],
    ['exile cards from your hand'],
    // Self-exile activation costs (Renew-style) — paying a cost, not producing
    // a graveyard-hate effect another card can interact with.
    ['{1}{g}, exile __self__ from your graveyard: search your library for a desert card.'],
    ['renew — {1}{g}, exile __self__ from your graveyard: put a +1/+1 counter on target creature.'],
    ['{5}, exile __self__ from your graveyard: discover 5.'],
    // Generic untargeted cost-form on the activator's own graveyard.
    ['{t}, exile a card from your graveyard: add one mana of any color.'],
    ['exile two cards from your graveyard: draw a card.'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
