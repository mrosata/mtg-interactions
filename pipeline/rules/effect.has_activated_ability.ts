// pipeline/rules/effect.has_activated_ability.ts
//
// "This permanent has at least one activated ability" — the enabler side for
// payoffs like Agatha of the Vile Cauldron, Training Grounds, Biomancer's
// Familiar, Mishra/Goldspan, Inspiring Statuary. Originally creature-only;
// broadened in v0.12.2 to all permanent types because the payoff family
// already accepts artifact (Goldspan), enchantment, land (Restless manlands),
// and planeswalker activations. We look for the canonical "cost: effect"
// colon, anchored on a mana symbol in the cost portion so we don't false-
// positive on Saga chapters or other colon-bearing oracle prose.
//
// Spells (Instant/Sorcery) are explicitly EXCLUDED — their "costs" are spell
// costs, not activations.
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';
import { normalizeOracleText } from '../normalize';

export const tagDef: TagDef = {
  tagId: 'effect.has_activated_ability',
  axis: 'effect',
  label: 'Has an activated ability',
  description:
    'This permanent (creature, artifact, enchantment, land, or planeswalker) has at least one activated ability (a "cost: effect" line).',
  pairsWith: ['condition.cares_activated_abilities'],
};

// Activation costs in oracle text always contain at least one mana symbol or
// the {T}/{Q} symbol, possibly followed by additional components ("{1}, {T},
// sacrifice this creature: ..."). Match a mana/tap symbol, allow up to ~60
// characters of additional cost tokens, then require a colon-space.
const ACTIVATED_PATTERN = /\{[wubrgcxstq0-9](?:\/[wubrgcps])?\}[^.\n]{0,60}?:\s/;

const PERMANENT_TYPES = ['Creature', 'Artifact', 'Enchantment', 'Land', 'Planeswalker', 'Battle'];

export const rule: Rule = {
  id: 'effect.has_activated_ability',
  axis: 'effect',
  matchCard: (card) => {
    if (!card.types.some((t) => PERMANENT_TYPES.includes(t))) return false;
    const normalized = normalizeOracleText(card.oracleText, card.name);
    const m = normalized.match(ACTIVATED_PATTERN);
    return m ? { evidence: m[0] } : false;
  },
};
