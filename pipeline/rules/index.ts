// pipeline/rules/index.ts
import type { Rule } from './types';

// triggers
import { rule as creatureEtb } from './trigger.creature_etb';
import { rule as creatureDies } from './trigger.creature_dies';
import { rule as creatureLeavesGraveyard } from './trigger.creature_leaves_graveyard';
import { rule as permanentLeavesBattlefield } from './trigger.permanent_leaves_battlefield';
import { rule as tokenCreated } from './trigger.token_created';
import { rule as spellCast } from './trigger.spell_cast';
import { rule as damageDealt } from './trigger.damage_dealt';
import { rule as lifeChangedT } from './trigger.life_changed';
import { rule as cardDrawnDiscarded } from './trigger.card_drawn_discarded';
import { rule as counterChanged } from './trigger.counter_changed';
import { rule as attackOrBlock } from './trigger.attack_or_block';
import { rule as tappedOrUntapped } from './trigger.tapped_or_untapped';

// effects
import { rule as createToken } from './effect.create_token';
import { rule as createCreatureToken } from './effect.create_creature_token';
import { rule as reanimate } from './effect.reanimate';
import { rule as exileFromGraveyard } from './effect.exile_from_graveyard';
import { rule as exileFromBattlefield } from './effect.exile_from_battlefield';
import { rule as sacrificePermanent } from './effect.sacrifice_permanent';
import { rule as dealsDamage } from './effect.deals_damage';
import { rule as drawsOrDiscards } from './effect.draws_or_discards';
import { rule as counterModified } from './effect.counter_modified';
import { rule as lifeChangedE } from './effect.life_changed';
import { rule as bounceOrBlink } from './effect.bounce_or_blink';
import { rule as mill } from './effect.mill';
import { rule as plusOneCounter } from './effect.plus_one_counter';
import { rule as grantsStatBuff } from './effect.grants_stat_buff';

// conditions
import { rule as caresPlusOneCounter } from './condition.cares_plus_one_counter';

// theme: subtype tutor + cares
import { rules as tutorSubtypeRules } from './effect.tutors_subtype';
import { rules as caresSubtypeRules } from './condition.cares_subtype';

export const allRules: Rule[] = [
  creatureEtb, creatureDies, creatureLeavesGraveyard, permanentLeavesBattlefield,
  tokenCreated, spellCast, damageDealt, lifeChangedT, cardDrawnDiscarded,
  counterChanged, attackOrBlock, tappedOrUntapped,
  createToken, createCreatureToken, reanimate, exileFromGraveyard, exileFromBattlefield, sacrificePermanent,
  dealsDamage, drawsOrDiscards, counterModified, lifeChangedE,
  bounceOrBlink, mill, plusOneCounter, grantsStatBuff,
  caresPlusOneCounter,
  ...tutorSubtypeRules,
  ...caresSubtypeRules,
];
