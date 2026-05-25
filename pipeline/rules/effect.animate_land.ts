// pipeline/rules/effect.animate_land.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.animate_land',
  axis: 'effect',
  label: 'Animates a land into a creature',
  description: 'Turns a land into a creature ("target land becomes a N/N creature"). Distinct from effect.is_manland (intrinsic). Living Lands / Awaken / Brave the Wilds family.',
  pairsWith: ['condition.cares_lands'],
};

// "target land [...] becomes a N/N [...] creature" — non-self land animation.
// The structure is: "land" then optional filler (e.g. "you control") then
// "becomes a N/N ... creature". Distinguished from `effect.is_manland` (which
// uses __self__ self-reference) by requiring an external `(?:target|each|another)`
// land qualifier or no qualifier — never starting with `__self__`.
const PATTERN =
  /\b(?:target |another |each )?lands?\s+(?:[^.]{0,40}?\s+)?becomes?\s+(?:a |an )?\d+\/\d+\s+[^.]{0,30}?creature\b/;

export const rule: Rule = {
  id: 'effect.animate_land',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['becomes', 'creature'], proximity: ['land', 'target'], window: 8 },
};
