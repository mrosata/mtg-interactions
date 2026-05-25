// pipeline/rules/condition.cares_lands.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'condition.cares_lands',
  axis: 'condition',
  label: 'Cares about lands',
  description: 'Triggers, scales, or pays off on lands you control, land cards in graveyard, or manland-style land creatures.',
  pairsWith: ['effect.is_manland', 'effect.animate_land', 'effect.ramp_nonland', 'effect.play_extra_land'],
};

// Cares-about-lands phrasings: lands-you-control payoffs, lands-in-graveyard payoffs,
// land-count gates, and manland buffs ("land creatures"). Excludes tutor/destroy
// effects that just *mention* lands without caring about them as a count or class.
const PATTERN = new RegExp(
  '\\b(?:' +
    'lands? you control' +
    '|lands? (?:in|from) (?:your|a) graveyard' +
    '|land cards? (?:in|from) (?:your|a) graveyard' +
    '|each land you control' +
    '|for each land' +
    '|(?:two|three|four|five|six|seven|eight|nine|ten|\\d+) or more lands' +
    '|land creatures? you control' +
    '|number of lands' +
  ')\\b',
);

export const rule: Rule = {
  id: 'condition.cares_lands',
  axis: 'condition',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['land'], proximity: ['you control', 'graveyard', 'each', 'or more'], window: 4 },
};
