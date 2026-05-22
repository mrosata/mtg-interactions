// pipeline/rules/effect.copy_permanent.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'effect.copy_permanent',
  axis: 'effect',
  label: 'Copies a permanent',
  description: 'Creates a token that is a copy of a permanent.',
  // A copy enters the battlefield: ETB and token-created triggers should fire.
  pairsWith: ['trigger.another_creature_etb', 'trigger.token_created'],
};

// "create [N] [adjectives] token(s) that('s|are) [...] cop(y|ies) of".
// The `[\w-]+ ` slot before "tokens" admits modifiers like "tapped and attacking".
const CREATE_COPY_TOKEN = /\bcreate(?:s)? (?:a|an|\d+|x|one|two|three|four|five|six|seven|eight|nine|ten|that many)(?: [\w\-]+){0,4} tokens? that(?:'s| are| is)(?: [\w\-]+){0,3} cop(?:y|ies) of\b/;
// Bare "copy target/that/the [adjectives] (creature|permanent|artifact|enchantment|planeswalker|land)".
// Excludes "spell|instant|sorcery" — those belong to effect.copy_spell.
const COPY_DIRECT = /\bcopy (?:target |that |the )?(?:[\w\-]+ )?(?:creature|permanent|artifact|enchantment|planeswalker|land)\b/;
// "X becomes a copy of …" — transforms an existing permanent into a copy.
// We require "permanent|creature|artifact|enchantment|planeswalker|land|it|that" as the
// thing being copied so we don't capture stray "becomes a copy" in flavor text.
const BECOMES_COPY = /\bbecomes? a copy of (?:target |another target |another |that |the |any |an? )?(?:[\w\-]+ ){0,3}(?:creature|permanent|artifact|enchantment|planeswalker|land|it)\b/;
// "you may have this creature enter as a copy of …" — Mockingbird-style ETB-as-copy.
const ENTER_AS_COPY = /\benter(?:s)? as a copy of\b/;

export const rule: Rule = {
  id: 'effect.copy_permanent',
  axis: 'effect',
  match: (t) => {
    const m =
      t.match(CREATE_COPY_TOKEN) ??
      t.match(COPY_DIRECT) ??
      t.match(BECOMES_COPY) ??
      t.match(ENTER_AS_COPY);
    return m ? { evidence: m[0] } : false;
  },
  nearMiss: { anchors: ['copy', 'copies'], proximity: ['creature', 'permanent', 'token'], window: 6 },
};
