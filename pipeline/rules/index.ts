// pipeline/rules/index.ts
import type { Rule } from './types';

// triggers
import { rule as creatureEtb } from './trigger.creature_etb';
import { rule as creatureDies } from './trigger.creature_dies';
import { rule as creatureLeavesGraveyard } from './trigger.creature_leaves_graveyard';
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
import { rule as reanimate } from './effect.reanimate';
import { rule as exileFromGraveyard } from './effect.exile_from_graveyard';
import { rule as sacrificePermanent } from './effect.sacrifice_permanent';
import { rule as dealsDamage } from './effect.deals_damage';
import { rule as drawsOrDiscards } from './effect.draws_or_discards';
import { rule as counterModified } from './effect.counter_modified';
import { rule as lifeChangedE } from './effect.life_changed';
import { rule as bounceOrBlink } from './effect.bounce_or_blink';
import { rule as mill } from './effect.mill';

export const allRules: Rule[] = [
  creatureEtb, creatureDies, creatureLeavesGraveyard, tokenCreated,
  spellCast, damageDealt, lifeChangedT, cardDrawnDiscarded,
  counterChanged, attackOrBlock, tappedOrUntapped,
  createToken, reanimate, exileFromGraveyard, sacrificePermanent,
  dealsDamage, drawsOrDiscards, counterModified, lifeChangedE,
  bounceOrBlink, mill,
];
