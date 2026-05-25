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
//   "when you next cast an instant or sorcery..." (Gadwick's First Duel Saga III)
//   "instant and sorcery spells you control have/get/cost..." (Heartflame Duelist)
// The leading "whenever <subject> cast(s|ed) ..." structure deliberately
// excludes both "search your library for an instant or sorcery" (look, don't
// cast) and the self-cast "whenever you cast this spell" (lacks the noncreature
// / instant-or-sorcery descriptor).
const PATTERNS = [
  /\bwhenever [\w\s']+? cast(?:s|ed)?\s+(?:a|an|one|another)\s+noncreature\s+spell\b/,
  /\bwhenever [\w\s']+? cast(?:s|ed)?\s+(?:a|an|one|another)\s+instant\s+(?:spell\s+)?or\s+sorcery\b/,
  /\bwhenever [\w\s']+? cast(?:s|ed)?\s+(?:a|an|one|another)\s+sorcery\s+(?:spell\s+)?or\s+instant\b/,
  // "When you next cast / when the next time you cast" — Saga III triggers,
  // copy-next-spell effects (Gadwick's First Duel).
  /\bwhen (?:you next|the next time you) cast\s+(?:a|an|one)?\s*(?:instant\s+(?:spell\s+)?or\s+sorcery|sorcery\s+(?:spell\s+)?or\s+instant|noncreature\s+spell)\b/,
  // Spell-anthem framings: "instant and sorcery spells you control have/get/cost X"
  // (Heartflame Duelist's "Instant and sorcery spells you control have lifelink").
  // "you cast" added alongside "you control" — Mocking Sprite's cost-reduction
  // frame ("instant and sorcery spells you cast cost {1} less") gates on the
  // SAME spell axis (noncreature-spell casts) and should pair the same way.
  /\b(?:instant\s+and\s+sorcery|sorcery\s+and\s+instant|noncreature)\s+spells?\s+you\s+(?:control|cast)\s+(?:have|has|get|gets|cost|costs)\b/,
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
