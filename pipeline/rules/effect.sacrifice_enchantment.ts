// pipeline/rules/effect.sacrifice_enchantment.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.sacrifice_enchantment',
  axis: 'effect',
  label: 'Sacrifices an enchantment',
  description: 'Sacrifices an enchantment as part of its cost or effect. Includes broad "sacrifice a permanent" phrasing.',
  pairsWith: ['trigger.enchantment_leaves_battlefield'],
};

// Filler `[\w\-]+[,\s]+` accepts comma-and-space so multi-type sac lists
// ("sacrifice an artifact, enchantment, or token" — Bargain phrasing)
// match: the comma after "artifact" is the separator between list items.
// Tempered guard `(?!create\s)` prevents the filler from spanning across a
// "create an aura" clause (Hopeful Vigil / Tales' Token cards' "sacrifice a
// creature, then create an aura" frame), which would otherwise FP now that
// `auras?` is accepted as a target noun.
// Noun alternation `(?:enchantments?|auras?)` — Auras are an enchantment
// subtype, so sacrifices targeting an Aura should fire this rule (Faunsbane
// Troll, Eriette's Whisper-style cards).
const PATTERN_OWN =
  /\bsacrifice(?:s)?\s+(?:a\s+|an\s+|another\s+|target\s+|each\s+|all\s+|X\s+|\w+\s+)(?:(?!create\s)[\w\-]+[,\s]+){0,4}?(?:enchantments?|auras?)\b/;

const PATTERN_BROAD =
  /\bsacrifice(?:s)?\s+(?:a\s+|an\s+|another\s+|target\s+|each\s+|all\s+|X\s+)(?!(?:[\w\-]+\s+){0,5}nonenchantment\s+)(?:[\w\-]+\s+){0,5}?permanents?\b/;

export const rule: Rule = {
  id: 'effect.sacrifice_enchantment',
  axis: 'effect',
  match: (t) => {
    const m = t.match(PATTERN_OWN) ?? t.match(PATTERN_BROAD);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['sacrifice'], proximity: ['enchantment', 'permanent'], window: 8 },
};
