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
// noun immediately after "untap" (it's followed by "during").
const PATTERN = /\buntap (?:up to (?:one|two|three|four|five|six|seven|eight|nine|ten|\d+) |all )?(?:target )?(?:[\w\-]+ ){0,3}(?:creature|permanent|artifact|land|enchantment)s?\b/;

export const rule: Rule = {
  id: 'effect.untap',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['untap'], proximity: ['creature', 'permanent', 'target', 'all'], window: 6 },
};
