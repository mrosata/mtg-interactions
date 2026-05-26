// pipeline/rules/effect.untap.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.untap',
  axis: 'effect',
  label: 'Untaps a permanent',
  description: 'Untaps a target permanent.',
  pairsWith: ['trigger.tapped_or_untapped'],
};

// Match "untap [up to N | all] [target] [adjectives] (creature|permanent|artifact|land)[s]".
// The verb-noun structure intentionally excludes the steady-state phrase
// "doesn't untap during your untap step" — that phrase has no permanent-typed
// noun immediately after "untap" (it's followed by "during"). `__self__` is
// added to the noun alternation so self-untap effects (Yenna, Redtooth Regent
// — "untap Yenna") match. Self-untap on a creature card is a meaningful
// effect (lets a tap-cost activation be re-used in the same turn) — unlike
// self-tap which is typically a cost (handled by effect.tap's exclusion).
const PATTERN = /\buntap (?:up to (?:one|two|three|four|five|six|seven|eight|nine|ten|\d+) |all )?(?:target )?(?:[\w\-]+ ){0,3}(?:creature|permanent|artifact|land|enchantment|__self__)s?\b/;

// Pronoun form (v0.12.9): "Untap it." / "Untap them." following a sentence
// that established a target creature(s) referent (Leaping Ambush, Acrobatic
// Leap). Bounded back-reference window keeps this from firing across
// unrelated paragraphs.
const PRONOUN_PATTERN = /\btarget (?:[\w\-]+\s+){0,4}creatures?[^.]*\.\s*untap (?:it|them)\b/;

export const rule: Rule = {
  id: 'effect.untap',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN) ?? t.match(PRONOUN_PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['untap'], proximity: ['creature', 'permanent', 'target', 'all'], window: 6 },
};
