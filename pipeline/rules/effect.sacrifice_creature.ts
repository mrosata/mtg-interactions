// pipeline/rules/effect.sacrifice_creature.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.sacrifice_creature',
  axis: 'effect',
  label: 'Sacrifices a creature',
  description: 'Sacrifices a creature as part of its cost or effect. Includes broad "sacrifice a permanent" phrasing.',
  pairsWith: ['trigger.creature_dies', 'trigger.creature_leaves_battlefield'],
};

// Negative lookahead `(?!aura\b)` after the determiner blocks "sacrifice an
// aura attached to this creature" (Faunsbane Troll) — the noun being
// sacrificed is the Aura, with "creature" appearing only as a modifier.
const PATTERN_OWN =
  /\bsacrifice(?:s)?\s+(?:a\s+|an\s+|another\s+|target\s+|each\s+|all\s+|X\s+|\w+\s+)(?!auras?\b)(?:[\w\-]+\s+){0,4}?creatures?\b/;

const PATTERN_BROAD =
  /\bsacrifice(?:s)?\s+(?:a\s+|an\s+|another\s+|target\s+|each\s+|all\s+|X\s+)(?!(?:[\w\-]+\s+){0,5}noncreature\s+)(?:[\w\-]+\s+){0,5}?permanents?\b/;

// Self-sacrifice via pronoun "it" — Rotisserie Elemental, Attack-in-the-Box,
// and the Mobilize cycle. Type-gated in `matchCard` to a Creature card so
// "sacrifice it" on a Land (Public Thoroughfare) doesn't FP.
const PATTERN_SELF_PRONOUN = /\bsacrifice(?:s)?\s+it\b/;

// v0.13.1 — token-subtype sacrifice. The Apprentice's Folly shape: the same
// oracle text creates a creature token of subtype X earlier, then later says
// "sacrifice ... X(s)". Contextual lookup (rather than a hard-coded subtype
// whitelist) so it generalizes to any creature-type token a card invents.
//
// Why contextual not whitelist:
//   - A whitelist (Spirit, Reflection, Saproling, …) needs maintenance and
//     still risks FPs on hate-bear cards that mention "sacrifice a Goblin"
//     without producing them (e.g. tribal hosers).
//   - Requiring same-text token creation gates the broadening to the
//     self-token-sac shape it's meant to capture and rejects external-
//     reference sacrifices.
//
// Token-subtype is extracted from two frames:
//   (a) "<n>/<n> [...] (subtype) creature token" — explicit creature token
//       with a typed slot. Captures e.g. "1/1 white spirit creature token".
//   (b) "is a (subtype) in addition to" — copy-token reassign-types frame.
//       Captures the Apprentice's Folly "is a reflection in addition to its
//       other types" pattern.
// The sacrifice clause must literally reference the subtype: "sacrifice (a |
// an | all | each | two | three | X )?<subtype>s?\b". The "you control"
// trailer is allowed but not required (handles "sacrifice a spirit:" cost
// shape as well as "sacrifice all reflections you control").
const TOKEN_CREATE_TYPED =
  /\bcreates?\s+(?:a|an|two|three|four|five|six|seven|eight|nine|ten|\d+|x)\s+[^.]{0,80}?\b\d+\/\d+\b[^.]{0,40}?\b([a-z]+)\s+creature\s+tokens?/g;
const TOKEN_REASSIGN_TYPE =
  /\bis\s+a\s+([a-z]+)\s+in\s+addition\s+to\s+its\s+other\s+types/g;

function collectTokenSubtypes(t: string): Set<string> {
  const out = new Set<string>();
  for (const m of t.matchAll(TOKEN_CREATE_TYPED)) {
    const word = m[1];
    if (word && word !== 'creature' && word !== 'colorless') out.add(word);
  }
  for (const m of t.matchAll(TOKEN_REASSIGN_TYPE)) {
    const word = m[1];
    if (word) out.add(word);
  }
  return out;
}

function matchTokenSubtypeSac(t: string): { evidence: string } | false {
  const subtypes = collectTokenSubtypes(t);
  if (subtypes.size === 0) return false;
  for (const sub of subtypes) {
    const re = new RegExp(
      `\\bsacrifice(?:s)?\\s+(?:a\\s+|an\\s+|all\\s+|each\\s+|two\\s+|three\\s+|four\\s+|x\\s+|\\d+\\s+)?${sub}s?\\b`,
    );
    const m = t.match(re);
    if (m) return { evidence: m[0] };
  }
  return false;
}

export const rule: Rule = {
  id: 'effect.sacrifice_creature',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN_OWN) ?? t.match(PATTERN_BROAD);
    if (m) return { evidence: m[0] };
    return matchTokenSubtypeSac(t);
  },
  matchCard: (card, t) => {
    if (!card.types.includes('Creature')) return false;
    const m = t.match(PATTERN_SELF_PRONOUN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['sacrifice'], proximity: ['creature', 'permanent'], window: 8 },
};
