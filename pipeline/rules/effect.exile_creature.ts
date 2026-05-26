// pipeline/rules/effect.exile_creature.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.exile_creature',
  axis: 'effect',
  label: 'Exiles a creature',
  description: 'Exiles a target creature from the battlefield, including replacement effects that exile instead of die.',
  pairsWith: ['trigger.creature_dies', 'trigger.creature_leaves_battlefield'],
};

const PATTERN_OWN =
  /\bexile(?:s)?\s+(?:up to (?:one|two|three|four|five|\w+)\s+(?:other\s+|another\s+)?)?(?:another\s+|target\s+|each\s+|all\s+|enchanted\s+|equipped\s+)(?:[\w\-]+[,\s]+){0,6}?creatures?(?! cards?)\b/;

const PATTERN_BROAD =
  /\bexile(?:s)?\s+(?:up to (?:one|two|three|four|five|\w+)\s+)?(?:another\s+|target\s+|each\s+|all\s+)(?!(?:[\w\-]+\s+){0,5}noncreature\s+)(?:[\w\-]+\s+){0,5}?(?:nonland\s+|nontoken\s+)?permanents?(?! cards?)\b/;

// Replacement: "if [a creature|it|that creature] would die ... exile [it|that creature] instead"
const PATTERN_REPLACEMENT =
  /(?:would die|would be destroyed)[^.]*?,\s+exile (?:it|that creature|them) instead/;

// Flicker frame: "exile … Return [it|them|that creature|target creature] to the
// battlefield". This is bounce/blink (covered by `effect.bounce_creature`), not
// removal. If the local tail contains a "return … to the battlefield" clause we
// suppress the exile-as-removal interpretation.
const FLICKER_TAIL = /\breturn (?:it|them|that creature|target creature|those creatures|each of those cards)\b[^.]*?\bto the battlefield\b/;

export const rule: Rule = {
  id: 'effect.exile_creature',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN_OWN) ?? t.match(PATTERN_BROAD) ?? t.match(PATTERN_REPLACEMENT);
    if (!m || m.index === undefined) return false;
    // Check the next ~160 chars after the match for a flicker tail.
    const tail = t.slice(m.index + m[0].length, m.index + m[0].length + 200);
    if (FLICKER_TAIL.test(tail)) return false;
    return { evidence: m[0] };
  },
  nearMiss: { anchors: ['exile'], proximity: ['creature', 'permanent', 'die'], window: 10 },
};
