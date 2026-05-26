import { describe, it, expect } from 'vitest';
import { rules, tagDefs } from './effect.grants_keyword';

function ruleFor(id: string) {
  const r = rules.find((r) => r.id === id);
  if (!r) throw new Error(`rule ${id} not found`);
  return r;
}

describe('effect.grants_keyword parametric', () => {
  it('exports one rule + tagDef per grantable keyword', () => {
    expect(rules.length).toBe(11);
    expect(tagDefs.length).toBe(11);
    const ids = new Set(rules.map((r) => r.id));
    expect(ids.has('effect.grants_haste')).toBe(true);
    expect(ids.has('effect.grants_trample')).toBe(true);
    expect(ids.has('effect.grants_first_strike')).toBe(true);
    expect(ids.has('effect.grants_double_strike')).toBe(true);
  });

  it('all tagDefs are effect-axis', () => {
    for (const def of tagDefs) {
      expect(def.axis).toBe('effect');
    }
  });

  describe('grants_haste', () => {
    const r = ruleFor('effect.grants_haste');

    it.each([
      // Temporary grant — Become Brutes
      ['one or two target creatures each gain haste until end of turn'],
      // Anthem — "creatures you control have haste"
      ['creatures you control have haste'],
      // Aura grant — "Enchanted creature has haste"
      ['enchanted creature has haste'],
      // Equipment grant
      ['equipped creature has haste'],
      // Other-creatures anthem
      ['other creatures you control have haste'],
    ])('matches: %s', (text) => {
      expect(r.match(text)).toBeTruthy();
    });

    it.each([
      // Bare "haste" alone is intrinsic (effect.has_haste, not grants_haste)
      ['haste'],
      ['flying, haste'],
      // Trigger / condition — different axes
      ['whenever you cast a haste creature'],
      ['draw a card'],
    ])('does not match: %s', (text) => {
      expect(r.match(text)).toBe(false);
    });
  });

  describe('grants_trample', () => {
    const r = ruleFor('effect.grants_trample');

    it.each([
      // Charging Hooligan — conditional self-grant via "gains"
      ['if a rat is attacking, this creature gains trample until end of turn'],
      ['target creature gains trample until end of turn'],
      ['other creatures you control have trample'],
      ['enchanted creature gets +1/+1 and has trample'],
      // Grand Ball Guest — Celebration conditional self-grant via "has"
      ['this creature gets +1/+1 and has trample as long as two or more nonland permanents entered the battlefield under your control this turn'],
      // Bare __SELF__ conditional grant
      ['__self__ has trample as long as you control three or more lands'],
      // Regression (Syr Ginger): comma-list grant — KW is the LEADING item.
      ['__self__ has trample, hexproof, and haste as long as an opponent controls a planeswalker'],
    ])('matches: %s', (text) => {
      expect(r.match(text)).toBeTruthy();
    });

    it.each([
      // Intrinsic-only
      ['trample'],
      ['flying, trample'],
      ['draw a card'],
    ])('does not match: %s', (text) => {
      expect(r.match(text)).toBe(false);
    });
  });

  describe('grants_vigilance — token-creation frame', () => {
    // Regression (Virtue of Loyalty // Ardenvale Fealty): keyword baked into
    // the created token — "create a 2/2 white Knight creature token with
    // vigilance" should fire grants_vigilance.
    it('matches "create a … creature token with <kw>"', () => {
      const r = ruleFor('effect.grants_vigilance');
      expect(r.match('create a 2/2 white knight creature token with vigilance')).toBeTruthy();
    });

    it('does NOT match plain "create a token" without a kw clause', () => {
      const r = ruleFor('effect.grants_vigilance');
      expect(r.match('create a 1/1 white soldier creature token')).toBe(false);
    });

    // Regression (The Apprentice's Folly, v0.12.9): keyword baked into a
    // copy-token's "is a Reflection ..., and has haste" clause. The token-
    // creation frame must accept "create a token that's a copy of it ...
    // and has <kw>" (the "and has <kw>" continuation instead of "with <kw>").
    it('matches "create a token that\'s a copy ... and has <kw>"', () => {
      const r = ruleFor('effect.grants_haste');
      expect(r.match(
        "create a token that's a copy of it, except it isn't legendary, is a reflection in addition to its other types, and has haste",
      )).toBeTruthy();
    });
  });

  describe('grants_hexproof — 2-item "X and Y" (no comma)', () => {
    // Regression (Water Wings): "gains flying and hexproof" — two-item list
    // joined by bare "and". Frame (f) requires comma between items.
    it('grants_hexproof matches "gains flying and hexproof"', () => {
      const r = ruleFor('effect.grants_hexproof');
      expect(r.match('target creature you control gains flying and hexproof until end of turn')).toBeTruthy();
    });
  });

  describe('grants_hexproof and grants_haste — comma-list continuation', () => {
    // Regression (Syr Ginger): "__self__ has trample, hexproof, and haste"
    // — only the leading keyword (trample) fires via Frame (d) which requires
    // "has KW" adjacency. The 2nd and 3rd items in the list also need to fire.
    it('grants_hexproof matches second item in has-list', () => {
      const r = ruleFor('effect.grants_hexproof');
      expect(r.match('__self__ has trample, hexproof, and haste as long as an opponent controls a planeswalker')).toBeTruthy();
    });

    it('grants_haste matches third (and-prefixed) item in has-list', () => {
      const r = ruleFor('effect.grants_haste');
      expect(r.match('__self__ has trample, hexproof, and haste as long as an opponent controls a planeswalker')).toBeTruthy();
    });

    // Sanity: bare "flying, trample" (no has-verb) is still not a grant.
    it('grants_trample does NOT fire on bare keyword list without has-verb', () => {
      const r = ruleFor('effect.grants_trample');
      expect(r.match('flying, trample')).toBe(false);
    });
  });

  describe('grants_double_strike', () => {
    const r = ruleFor('effect.grants_double_strike');

    it.each([
      ['target creature gains double strike until end of turn'],
      ['equipped creature has double strike'],
      // Gallant Pie-Wielder — Celebration self-grant via "has"
      ['this creature has double strike as long as two or more nonland permanents entered the battlefield under your control this turn'],
    ])('matches: %s', (text) => {
      expect(r.match(text)).toBeTruthy();
    });

    it.each([
      ['double strike'], // intrinsic
      ['first strike'], // different keyword
      ['draw a card'],
    ])('does not match: %s', (text) => {
      expect(r.match(text)).toBe(false);
    });
  });

  describe('grants via type-transformation ("is a X with…")', () => {
    // Goddric pattern: "is a Dragon with base power and toughness 4/4, flying"
    // Should match grants_<flying-like-keyword>. We use grants_trample since
    // flying isn't a grantable keyword in this rule family (grants_evasion
    // handles flying/menace/intimidate via a separate rule).
    it('matches "is a [type] with…, trample" frame', () => {
      const r = ruleFor('effect.grants_trample');
      expect(r.match('this creature is a beast with base power and toughness 4/4, trample, and "{r}: this creature gets +1/+0 until end of turn"')).toBeTruthy();
    });

    it('matches "becomes a [type] with…lifelink" frame', () => {
      const r = ruleFor('effect.grants_lifelink');
      expect(r.match('until end of turn, this creature becomes a 4/4 angel with flying and lifelink')).toBeTruthy();
    });
  });

  describe('grants_lifelink — spell-grants frame', () => {
    // Regression (Heartflame Duelist): "Instant and sorcery spells you control
    // have lifelink" — the lifelink applies to noncreature spells, not to a
    // creature. The grant frames historically scoped to "creature(s)"; this
    // adds a separate spell-scoped frame.
    const r = ruleFor('effect.grants_lifelink');

    it.each([
      ['instant and sorcery spells you control have lifelink'],
      ['spells you control have lifelink'],
      ['instant spells you control have lifelink'],
      ['sorcery spells you control gain lifelink'],
    ])('matches: %s', (text) => {
      expect(r.match(text)).toBeTruthy();
    });
  });

  describe('grants_first_strike — multi-word spelling', () => {
    const r = ruleFor('effect.grants_first_strike');

    it.each([
      ['target creature gains first strike until end of turn'],
      ['equipped creature has first strike'],
      ['creatures you control have first strike'],
    ])('matches: %s', (text) => {
      expect(r.match(text)).toBeTruthy();
    });

    it.each([
      ['first strike'], // intrinsic
      ['double strike'], // different keyword
      ['gains double strike'], // sanity: shouldn't false-positive
    ])('does not match: %s', (text) => {
      expect(r.match(text)).toBe(false);
    });
  });
});
