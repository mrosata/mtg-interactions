// pipeline/rules/effect.mill.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.mill',
  axis: 'effect',
  label: 'Mills cards',
  description: 'Puts cards from a library into a graveyard.',
  pairsWith: [],
};

const NUM = '(?:\\d+|one|two|three|four|five|six|seven|eight|nine|ten|twenty)';

export const rule: Rule = {
  id: 'effect.mill',
  axis: 'effect',
  match: (t) => {
    const re = new RegExp(
      `\\bmills? ${NUM} cards?\\b` +
      `|\\bputs? the top ${NUM} cards? of [\\w\\s]+? library into [\\w\\s]+? graveyard`,
    );
    const m = t.match(re);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['mill', 'graveyard'], proximity: ['cards'], window: 8 },
};
