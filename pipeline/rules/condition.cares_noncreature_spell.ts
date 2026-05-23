// pipeline/rules/condition.cares_noncreature_spell.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'condition.cares_noncreature_spell',
  axis: 'condition',
  label: 'Cares about noncreature spells',
  description: 'Triggers or scales off casting noncreature (instant/sorcery) spells.',
  pairsWith: ['trigger.spell_cast', 'effect.cast_noncreature_spell'],
};

// Phrasings:
//   "whenever you cast a noncreature spell, ..."
//   "whenever you cast an instant or sorcery (spell), ..."
//   "whenever you cast a sorcery or instant, ..."
// The leading "whenever <subject> cast(s|ed) ..." structure deliberately
// excludes both "search your library for an instant or sorcery" (look, don't
// cast) and the self-cast "whenever you cast this spell" (lacks the noncreature
// / instant-or-sorcery descriptor).
const PATTERNS = [
  /\bwhenever [\w\s']+? cast(?:s|ed)?\s+(?:a|an|one|another)\s+noncreature\s+spell\b/,
  /\bwhenever [\w\s']+? cast(?:s|ed)?\s+(?:a|an|one|another)\s+instant\s+(?:spell\s+)?or\s+sorcery\b/,
  /\bwhenever [\w\s']+? cast(?:s|ed)?\s+(?:a|an|one|another)\s+sorcery\s+(?:spell\s+)?or\s+instant\b/,
];

export const rule: Rule = {
  id: 'condition.cares_noncreature_spell',
  axis: 'condition',
  match: (t) => {
    for (const p of PATTERNS) {
      const m = t.match(p);
      if (m) return { evidence: m[0] };
    }
    return false;
  },
  nearMiss: { anchors: ['noncreature', 'instant', 'sorcery'], proximity: ['cast', 'spell'], window: 6 },
};
