// pipeline/rules/trigger.spell_cast.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'trigger.spell_cast',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/whenever you cast (?:a |an )?(?:noncreature |instant |sorcery )?spell/);
    return m ? { evidence: m[0] } : false;
  },
};
