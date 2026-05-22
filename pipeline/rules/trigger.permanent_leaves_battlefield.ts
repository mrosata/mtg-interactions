// pipeline/rules/trigger.permanent_leaves_battlefield.ts
import type { Rule } from './types';

export const rule: Rule = {
  id: 'trigger.permanent_leaves_battlefield',
  axis: 'trigger',
  match: (t) => {
    const m = t.match(/when(?:ever)? [^.]{1,80}? leaves the battlefield/);
    return m ? { evidence: m[0] } : false;
  },
};
