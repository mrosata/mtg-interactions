// pipeline/rules/effect.has_activated_ability.ts
//
// "This creature has at least one activated ability" — the enabler side for
// payoffs like Agatha of the Vile Cauldron, Training Grounds, Biomancer's
// Familiar. We scope to creatures (the type that benefits most from the
// payoff group; activated-ability matters decks usually mean creature abilities)
// and look for the canonical "cost: effect" colon, anchored on a mana symbol
// in the cost portion so we don't false-positive on things like Saga chapters
// or other colon-bearing oracle prose.
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';
import { normalizeOracleText } from '../normalize';

export const tagDef: TagDef = {
  tagId: 'effect.has_activated_ability',
  axis: 'effect',
  label: 'Has an activated ability',
  description: 'This creature has at least one activated ability (a "cost: effect" line).',
  pairsWith: ['condition.cares_activated_abilities'],
};

// Activation costs in oracle text always contain at least one mana symbol or
// the {T}/{Q} symbol, possibly followed by additional components ("{1}, {T},
// sacrifice this creature: ..."). Match a mana/tap symbol, allow up to ~60
// characters of additional cost tokens, then require a colon-space.
const ACTIVATED_PATTERN = /\{[wubrgcxstq0-9](?:\/[wubrgcps])?\}[^.\n]{0,60}?:\s/;

export const rule: Rule = {
  id: 'effect.has_activated_ability',
  axis: 'effect',
  matchCard: (card) => {
    if (!card.types.includes('Creature')) return false;
    const normalized = normalizeOracleText(card.oracleText, card.name);
    const m = normalized.match(ACTIVATED_PATTERN);
    return m ? { evidence: m[0] } : false;
  },
};
