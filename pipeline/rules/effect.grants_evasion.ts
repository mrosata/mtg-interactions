// pipeline/rules/effect.grants_evasion.ts
//
// The card grants flying / menace / intimidate to other creatures, either as a
// continuous static ability ("creatures you control have flying"), a temporary
// pump ("target creature gains flying until end of turn"), or by creating
// tokens that carry the keyword ("create a 1/1 white Spirit creature token
// with flying"). The intrinsic-keyword case is handled separately by the
// per-keyword `effect.has_flying` / `effect.has_menace` rules (which read
// card.keywords) — these replaced the umbrella `effect.has_evasion_intrinsic`
// retired in v0.14.0. So the patterns here intentionally require a granting
// verb/preposition and never match the bare keyword line at the top of a
// card.
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.grants_evasion',
  axis: 'effect',
  label: 'Grants evasion',
  description: 'Gives flying, menace, or intimidate to other creatures or to tokens it creates.',
  pairsWith: ['condition.cares_evasion'],
};

const PATTERNS = [
  // "creatures you control have flying", "each creature has menace".
  // Negative lookbehind for self-conditional subjects ("this creature has
  // flying as long as …", "__self__ has menace while …") — those belong to
  // `effect.gains_keyword_self_conditional`, not the grants/anthem axis. The
  // self-subject pattern is bounded: "this <single-word-type> " or "__self__ ".
  /(?<!\bthis (?:creature|artifact|enchantment|land|permanent|vehicle|equipment|saga|planeswalker) )(?<!\b__self__ )\b(?:have|has|gain|gains) (?:flying|menace|intimidate)\b/,
  // "create a 1/1 white Spirit creature token with flying"
  /\btokens? with (?:flying|menace|intimidate)\b/,
  // "becomes a 4/4 flying creature"
  /\bbecomes? a [^.]{0,40}\b(?:flying|menace|intimidate)\b/,
];

export const rule: Rule = {
  id: 'effect.grants_evasion',
  axis: 'effect',
  match: (t) => {
    for (const re of PATTERNS) {
      const m = t.match(re);
      if (m) return { evidence: m[0] };
    }
    return false;
  },
  nearMiss: { anchors: ['have', 'gain', 'gains', 'with'], proximity: ['flying', 'menace', 'intimidate'], window: 4 },
};
