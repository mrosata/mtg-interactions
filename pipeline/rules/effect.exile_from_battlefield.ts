// pipeline/rules/effect.exile_from_battlefield.ts
import type { Rule } from './types';

const patterns = [
  // Targeted exile: "exile target [adjective ]?(creature|permanent|...)".
  // Negative lookahead on " card" so graveyard/hand exile doesn't match here.
  /exile target (?:[a-z]+ )?(?:creature|permanent|nonland)(?! cards?)/,
  // Mass exile: "exile all/each [adjective ]?(creatures?|permanents?)".
  /exile (?:all|each)(?: [a-z]+){0,3} (?:creatures?|permanents?)(?! cards?)/,
  // Replacement: "would die ... exile it instead" (Scorching Dragonfire).
  /(?:would die|would be destroyed)[^.]*?, exile (?:it|that creature|that permanent|them) instead/,
];

export const rule: Rule = {
  id: 'effect.exile_from_battlefield',
  axis: 'effect',
  match: (t) => {
    for (const p of patterns) {
      const m = t.match(p);
      if (m) return { evidence: m[0] };
    }
    return false;
  },
};
