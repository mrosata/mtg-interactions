// pipeline/rules/effect.grants_stat_buff.ts
import type { Rule } from './types';

// Matches anthem-style stat buffs: "[creatures|target X] get(s) +N/+N".
// Only positive buffs — negative pumps (e.g. "-3/-3") read as combat tricks/removal.
const PATTERN =
  /(?:creatures?|permanents?|attackers?|blockers?|target [a-z]+(?: [a-z]+)?)[^.]{0,40}? gets? \+\d+\/\+\d+/;

export const rule: Rule = {
  id: 'effect.grants_stat_buff',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN);
    return m ? { evidence: m[0] } : false;
  },
};
