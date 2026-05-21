// pipeline/rules/index.ts
import type { Rule } from './types';

import { rule as creatureEtb } from './trigger.creature_etb';
import { rule as creatureDies } from './trigger.creature_dies';
import { rule as creatureLeavesGraveyard } from './trigger.creature_leaves_graveyard';
import { rule as tokenCreated } from './trigger.token_created';
import { rule as spellCast } from './trigger.spell_cast';
import { rule as damageDealt } from './trigger.damage_dealt';
import { rule as lifeChanged } from './trigger.life_changed';
import { rule as cardDrawnDiscarded } from './trigger.card_drawn_discarded';
import { rule as counterChanged } from './trigger.counter_changed';
import { rule as attackOrBlock } from './trigger.attack_or_block';
import { rule as tappedOrUntapped } from './trigger.tapped_or_untapped';

export const allRules: Rule[] = [
  creatureEtb,
  creatureDies,
  creatureLeavesGraveyard,
  tokenCreated,
  spellCast,
  damageDealt,
  lifeChanged,
  cardDrawnDiscarded,
  counterChanged,
  attackOrBlock,
  tappedOrUntapped,
];
