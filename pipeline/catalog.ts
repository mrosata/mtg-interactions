import type { TagDef } from '../shared/types';
import { THEME_SUBTYPES, capitalize, pluralize } from './themes';

export const tagCatalog: TagDef[] = [
  // ---- triggers ----
  { tagId: 'trigger.creature_etb', axis: 'trigger', label: 'Triggers on creature ETB',
    description: 'Has an ability that triggers when a creature enters the battlefield.',
    pairsWith: ['effect.create_creature_token', 'effect.reanimate', 'effect.bounce_or_blink'] },

  { tagId: 'trigger.creature_dies', axis: 'trigger', label: 'Triggers on creature death',
    description: 'Has an ability that triggers when a creature dies.',
    pairsWith: ['effect.sacrifice_permanent', 'effect.deals_damage', 'effect.exile_from_battlefield'] },

  { tagId: 'trigger.creature_leaves_graveyard', axis: 'trigger', label: 'Triggers on cards leaving graveyard',
    description: 'Triggers when cards leave or are exiled from a graveyard.',
    pairsWith: ['effect.reanimate', 'effect.exile_from_graveyard'] },

  { tagId: 'trigger.permanent_leaves_battlefield', axis: 'trigger', label: 'Triggers when a permanent leaves the battlefield',
    description: 'Triggers when a permanent leaves the battlefield (broader than death; covers exile and bounce too).',
    pairsWith: ['effect.exile_from_battlefield', 'effect.sacrifice_permanent', 'effect.bounce_or_blink', 'effect.deals_damage'] },

  { tagId: 'trigger.token_created', axis: 'trigger', label: 'Triggers on token creation',
    description: 'Triggers when one or more tokens are created.',
    pairsWith: ['effect.create_token'] },

  { tagId: 'trigger.spell_cast', axis: 'trigger', label: 'Triggers on spell cast',
    description: 'Triggers when a spell is cast.',
    pairsWith: [] },

  { tagId: 'trigger.damage_dealt', axis: 'trigger', label: 'Triggers on damage dealt',
    description: 'Triggers when damage is dealt.',
    pairsWith: ['effect.deals_damage'] },

  { tagId: 'trigger.life_changed', axis: 'trigger', label: 'Triggers on life total change',
    description: 'Triggers when a player gains or loses life.',
    pairsWith: ['effect.life_changed', 'effect.deals_damage'] },

  { tagId: 'trigger.card_drawn_discarded', axis: 'trigger', label: 'Triggers on draw or discard',
    description: 'Triggers when a card is drawn or discarded.',
    pairsWith: ['effect.draws_or_discards'] },

  { tagId: 'trigger.counter_changed', axis: 'trigger', label: 'Triggers on counter change',
    description: 'Triggers when counters are placed or removed.',
    pairsWith: ['effect.counter_modified'] },

  { tagId: 'trigger.attack_or_block', axis: 'trigger', label: 'Triggers on attack or block',
    description: 'Triggers when a creature attacks or blocks.',
    pairsWith: [] },

  { tagId: 'trigger.tapped_or_untapped', axis: 'trigger', label: 'Triggers on tap or untap',
    description: 'Triggers when a permanent becomes tapped or untapped.',
    pairsWith: [] },

  // ---- effects ----
  { tagId: 'effect.create_token', axis: 'effect', label: 'Creates tokens',
    description: 'Creates one or more tokens of any kind (creatures, Treasures, Roles, etc.).',
    pairsWith: ['trigger.token_created'] },

  { tagId: 'effect.create_creature_token', axis: 'effect', label: 'Creates a creature token',
    description: 'Creates a creature token specifically. Tighter than effect.create_token — excludes Treasures, Roles, Foods, etc. that aren\'t creatures.',
    pairsWith: ['trigger.creature_etb', 'trigger.token_created'] },

  { tagId: 'effect.reanimate', axis: 'effect', label: 'Reanimates from graveyard',
    description: 'Returns a card from a graveyard to the battlefield.',
    pairsWith: ['trigger.creature_etb', 'trigger.creature_leaves_graveyard'] },

  { tagId: 'effect.exile_from_graveyard', axis: 'effect', label: 'Exiles from graveyard',
    description: 'Removes cards from a graveyard by exiling them.',
    pairsWith: ['trigger.creature_leaves_graveyard'] },

  { tagId: 'effect.exile_from_battlefield', axis: 'effect', label: 'Exiles from the battlefield',
    description: 'Exiles a creature or permanent from the battlefield, including replacement effects that exile instead of die.',
    pairsWith: ['trigger.creature_dies', 'trigger.permanent_leaves_battlefield'] },

  { tagId: 'effect.sacrifice_permanent', axis: 'effect', label: 'Sacrifices a permanent',
    description: 'Sacrifices a permanent as part of its cost or effect.',
    pairsWith: ['trigger.creature_dies', 'trigger.permanent_leaves_battlefield'] },

  { tagId: 'effect.deals_damage', axis: 'effect', label: 'Deals damage',
    description: 'Deals damage to a player, permanent, or planeswalker.',
    pairsWith: ['trigger.damage_dealt', 'trigger.life_changed'] },

  { tagId: 'effect.draws_or_discards', axis: 'effect', label: 'Draws or discards cards',
    description: 'Draws or discards cards.',
    pairsWith: ['trigger.card_drawn_discarded'] },

  { tagId: 'effect.counter_modified', axis: 'effect', label: 'Adds or removes counters',
    description: 'Places or removes counters.',
    pairsWith: ['trigger.counter_changed'] },

  { tagId: 'effect.life_changed', axis: 'effect', label: 'Changes life total',
    description: 'Causes a player to gain or lose life.',
    pairsWith: ['trigger.life_changed'] },

  { tagId: 'effect.bounce_or_blink', axis: 'effect', label: 'Bounces or blinks',
    description: 'Returns a permanent to hand, or exiles and returns it (re-triggering ETB).',
    pairsWith: ['trigger.creature_etb', 'trigger.permanent_leaves_battlefield'] },

  { tagId: 'effect.mill', axis: 'effect', label: 'Mills cards',
    description: 'Puts cards from a library into a graveyard.',
    pairsWith: [] },

  { tagId: 'effect.plus_one_counter', axis: 'effect', label: 'Puts +1/+1 counters',
    description: 'Puts +1/+1 counters on creatures (direct, ETB-with, blink-with, or doubling).',
    pairsWith: ['condition.cares_plus_one_counter'] },

  { tagId: 'effect.grants_stat_buff', axis: 'effect', label: 'Grants stat buff',
    description: 'Grants an anthem-style +N/+N buff to one or more creatures (no counter involved).',
    pairsWith: [] },

  // ---- conditions ----
  { tagId: 'condition.cares_plus_one_counter', axis: 'condition', label: 'Cares about +1/+1 counters',
    description: 'Has an effect or trigger that checks whether a creature has a +1/+1 counter.',
    pairsWith: ['effect.plus_one_counter'] },
];

// ---- themes (subtype tutor ↔ cares pairs) ----
for (const subtype of THEME_SUBTYPES) {
  const cap = capitalize(subtype);
  const plural = capitalize(pluralize(subtype));
  tagCatalog.push({
    tagId: `effect.tutors_subtype.${subtype}`,
    axis: 'effect',
    label: `Tutors a ${cap}`,
    description: `Searches library for a ${cap} card.`,
    pairsWith: [`condition.cares_subtype.${subtype}`],
    category: 'theme',
  });
  tagCatalog.push({
    tagId: `condition.cares_subtype.${subtype}`,
    axis: 'condition',
    label: `Cares about ${plural}`,
    description: `References the ${cap} subtype.`,
    pairsWith: [`effect.tutors_subtype.${subtype}`],
    category: 'theme',
  });
}

export const RULE_VERSION = 'v0.6.0';
