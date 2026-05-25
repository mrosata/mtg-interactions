// pipeline/rules/trigger.another_creature_etb.ts
import type { Rule } from './types';
import type { TagDef } from '../../shared/types';

export const tagDef: TagDef = {
  tagId: 'trigger.another_creature_etb',
  axis: 'trigger',
  label: 'Triggers when another creature enters',
  description: 'Has an ability that triggers when a creature (other than itself) enters the battlefield.',
  pairsWith: ['effect.create_creature_token', 'effect.reanimate', 'effect.bounce_or_blink'],
};

export const rule: Rule = {
  id: 'trigger.another_creature_etb',
  axis: 'trigger',
  match: (t) => {
    // Subject and verb relaxed to plural: "whenever one or more (nontoken )?
    // creatures ... enter" (Extraordinary Journey, plural-form ETB triggers).
    // Pre-noun adjective slot `(?:[\w\-]+ ){0,3}` admits "a legendary creature"
    // (The Irencrag), "a nontoken creature", "a colorless creature", etc.
    const m = t.match(
      /whenever (?:a |another |one or more (?:nontoken )?)?(?:[\w\-]+ ){0,3}creatures?(?:\s+\w+){0,3}\s+enters?/,
    );
    if (m) return { evidence: m[0] };
    // Tribal arm: "whenever another <tribe> you control enters" (Lord Skitter
    // Sewer King, Obyra Dreaming Duelist, and any tribal ETB lord). The next
    // word after "another" names a creature TYPE, not "creature" itself. We
    // exclude the other permanent-type words so we don't poach edges from the
    // dedicated trigger.another_<type>_etb tags.
    const tribal = t.match(
      /whenever another\s+(?!(?:artifact|enchantment|land|planeswalker|battle|permanent|token)\b)[\w\-]+\s+(?:you control\s+)?enters?/,
    );
    return tribal ? { evidence: tribal[0] } : false;
  },
  nearMiss: { anchors: ['enters'], proximity: ['creature'], window: 6 },
};
