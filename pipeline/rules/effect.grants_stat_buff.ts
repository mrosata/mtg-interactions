// pipeline/rules/effect.grants_stat_buff.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.grants_stat_buff',
  axis: 'effect',
  label: 'Grants stat buff',
  description: 'Grants an anthem-style +N/+N buff to one or more creatures (no counter involved).',
  pairsWith: [],
};

// Matches anthem-style stat buffs: "[creatures|target X] get(s) +N/+N".
// Only positive buffs — negative pumps (e.g. "-3/-3") read as combat tricks/removal.
// `(?:\d+|x)` accepts variable-anthem buffs like Moonshaker Cavalry's "+X/+X
// until end of turn, where X is the number of creatures you control" — same
// anthem axis, just scaled by a count.
const PATTERN =
  /(?:creatures?|permanents?|attackers?|blockers?|target [a-z]+(?: [a-z]+)?)[^.]{0,40}? gets? \+(?:\d+|x)\/\+(?:\d+|x)/;

export const rule: Rule = {
  id: 'effect.grants_stat_buff',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
};
