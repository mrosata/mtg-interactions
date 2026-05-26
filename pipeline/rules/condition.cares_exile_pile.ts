// pipeline/rules/condition.cares_exile_pile.ts
//
// "The exile zone is a deckbuilding resource" — scales or gates an effect off
// cards already in exile. Three core phrasings in modern oracle text:
//   (1) "cards you own in exile" — counts the whole pile (Ashiok −7, Cosmogoyf,
//       Slime Against Humanity).
//   (2) "cards exiled with __self__" — counts the pile rooted to a specific
//       permanent (Agatha's Soul Cauldron, Valgavoth Terror Eater, Maralen).
//   (3) "if a card was put into exile this turn" / "a card was exiled this
//       turn" — turn-scoped trigger gating (Ashiok's Nightmare tokens).
//
// Pairs with `effect.exile_from_library` (and other library / battlefield /
// graveyard exile producers via the bidirectional graph builder).
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'condition.cares_exile_pile',
  axis: 'condition',
  label: 'Cares about exile pile',
  description: 'Scales or gates off the exile zone as a resource (cards you own in exile, cards exiled with this permanent, or cards exiled this turn).',
  pairsWith: ['effect.exile_from_library'],
};

const PATTERNS = [
  // (1) "cards you own in exile" / "the cards owned by you in exile"
  /\bcards (?:you own|owned by you) in exile\b/,
  // (2) "cards exiled with __self__" / "cards exiled with this <type>"
  // (Intrepid Paleontologist: "cards you own exiled with this creature").
  // Optional "you own" / "owned by you" qualifier between cards and exiled.
  /\bcards? (?:you own |owned by you )?exiled with (?:__self__|this (?:creature|artifact|enchantment|land|permanent|vehicle|equipment|saga|planeswalker))\b/,
  // (3) Turn-scoped exile gating — "if a card was put into exile this turn",
  // "if a card was exiled this turn". The Nightmare-token frame from Ashiok.
  /\bif a card was (?:put into exile|exiled) this turn\b/,
];

export const rule: Rule = {
  id: 'condition.cares_exile_pile',
  axis: 'condition',
  match: (t) => {
    for (const re of PATTERNS) {
      const m = t.match(re);
      if (m) return { evidence: m[0] };
    }
    return false;
  },
  nearMiss: { anchors: ['exile', 'exiled'], proximity: ['cards', 'you', 'own'], window: 6 },
};
