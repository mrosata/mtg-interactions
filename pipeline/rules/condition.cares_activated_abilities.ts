// pipeline/rules/condition.cares_activated_abilities.ts
//
// Payoff side of the "activated abilities matter" theme — Agatha of the Vile
// Cauldron, Training Grounds, Heartstone, Biomancer's Familiar, Pithing
// Needle, Phyrexian Revoker. We require structural context ("activated
// abilities of ...", "whenever ... activates an ability", "activated ability
// resolves") rather than the bare phrase "activated ability" so a card that
// merely *has* an activated ability doesn't tag itself as a payoff.
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'condition.cares_activated_abilities',
  axis: 'condition',
  label: 'Cares about activated abilities',
  description: 'References activated abilities of other permanents — cost reducers, activate triggers, or activation restrictions.',
  pairsWith: ['effect.has_activated_ability'],
  category: 'theme',
};

const PATTERNS = [
  // Payoff scoping: Agatha, Training Grounds, Heartstone, Pithing Needle.
  /\bactivated abilities? of\b/,
  // Activate triggers: "whenever you activate an ability" / "whenever a
  // creature activates an ability". Allow up to ~30 chars of subject between
  // "whenever" and the verb so phrases like "whenever an opponent" work.
  /\bwhenever (?:you|[a-z' ]{0,30}?)\s+activates?\s+an?\s+ability\b/,
  // Resolve/trigger references to an activated ability.
  /\bactivated abilit(?:y|ies)\s+(?:resolves?|triggers?)/,
];

export const rule: Rule = {
  id: 'condition.cares_activated_abilities',
  axis: 'condition',
  match: (t) => {
    for (const re of PATTERNS) {
      const m = t.match(re);
      if (m) return { evidence: m[0] };
    }
    return false;
  },
  nearMiss: {
    anchors: ['activated'],
    proximity: ['ability', 'abilities', 'cost', 'activate', 'whenever'],
    window: 6,
  },
};
