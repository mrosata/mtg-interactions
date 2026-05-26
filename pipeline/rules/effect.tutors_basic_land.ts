// pipeline/rules/effect.tutors_basic_land.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.tutors_basic_land',
  axis: 'effect',
  label: 'Tutors a basic land',
  description: 'Searches library for a basic land card. Cultivate / Lay of the Land / Brave the Wilds family — distinct from `effect.ramp_nonland` which puts the land directly into play.',
  pairsWith: ['condition.cares_lands'],
};

// "Search your library for a basic land card" / "search your library for up to
// two basic land cards" — the basic-land tutor family. Doesn't distinguish
// to-hand vs to-play; `effect.ramp_nonland` separately handles direct-to-play.
// Accepts "basic land" and the typed forms "basic Plains/Island/Swamp/
// Mountain/Forest" — Clay-Fired Bricks searches for "a basic Plains card".
const BASIC_NOUN = '(?:lands?|plains|islands?|swamps?|mountains?|forests?)';
const PATTERN = new RegExp(
  `\\bsearch (?:your|target player's) library for (?:up to (?:one|two|three|four|five|six|seven|\\d+) )?(?:a |an )?basic ${BASIC_NOUN} cards?\\b`,
);
// Hybrid "<other-type> or basic land card" form (Huntsman's Redemption II) —
// "or" connector precedes "basic land card", trailing noun shared.
const PATTERN_HYBRID = new RegExp(
  `\\bsearch (?:your|target player's) library for (?:a |an )?[\\w\\s\\-]{1,30}? or basic ${BASIC_NOUN} cards?\\b`,
);

export const rule: Rule = {
  id: 'effect.tutors_basic_land',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN) ?? t.match(PATTERN_HYBRID);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['basic land'], proximity: ['search', 'library'], window: 4 },
};
