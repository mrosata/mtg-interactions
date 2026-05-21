import type { TagDef } from '../shared/types';

export const tagCatalog: TagDef[] = [
  // ---- triggers ----
  { tagId: 'trigger.creature_etb', axis: 'trigger', label: 'Triggers on creature ETB',
    description: 'Has an ability that triggers when a creature enters the battlefield.',
    pairsWith: ['effect.create_token', 'effect.reanimate', 'effect.bounce_or_blink'] },

  { tagId: 'trigger.creature_dies', axis: 'trigger', label: 'Triggers on creature death',
    description: 'Has an ability that triggers when a creature dies.',
    pairsWith: ['effect.sacrifice_permanent', 'effect.deals_damage'] },

  { tagId: 'trigger.creature_leaves_graveyard', axis: 'trigger', label: 'Triggers on cards leaving graveyard',
    description: 'Triggers when cards leave or are exiled from a graveyard.',
    pairsWith: ['effect.reanimate', 'effect.exile_from_graveyard'] },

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
    description: 'Creates one or more token creatures or other tokens.',
    pairsWith: ['trigger.creature_etb', 'trigger.token_created'] },

  { tagId: 'effect.reanimate', axis: 'effect', label: 'Reanimates from graveyard',
    description: 'Returns a card from a graveyard to the battlefield.',
    pairsWith: ['trigger.creature_etb', 'trigger.creature_leaves_graveyard'] },

  { tagId: 'effect.exile_from_graveyard', axis: 'effect', label: 'Exiles from graveyard',
    description: 'Removes cards from a graveyard by exiling them.',
    pairsWith: ['trigger.creature_leaves_graveyard'] },

  { tagId: 'effect.sacrifice_permanent', axis: 'effect', label: 'Sacrifices a permanent',
    description: 'Sacrifices a permanent as part of its cost or effect.',
    pairsWith: ['trigger.creature_dies'] },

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
    pairsWith: ['trigger.creature_etb'] },

  { tagId: 'effect.mill', axis: 'effect', label: 'Mills cards',
    description: 'Puts cards from a library into a graveyard.',
    pairsWith: [] },
];

export const RULE_VERSION = 'v0.1.0';
