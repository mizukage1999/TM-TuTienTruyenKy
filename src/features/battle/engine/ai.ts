import { getUnitDef } from '@/data';
import { getSkillBlock, getUnit } from './engine';
import type { BattleAction, BattleState } from './types';

/**
 * Chiến đấu tự động: đủ Nộ và không bị câm lặng thì dùng kỹ năng Nộ, nếu không thì đánh thường.
 * Mục tiêu do luật kỹ năng và chiến thuật của đội quyết định, không do AI chọn tay.
 */
export function chooseAction(state: BattleState): BattleAction {
  if (!state.activeUid) throw new Error('Không có nhân vật nào đang chờ hành động');
  const actor = getUnit(state, state.activeUid);
  const def = getUnitDef(actor.heroId);
  const skill = getSkillBlock(actor, def.ultimate) ? def.basic : def.ultimate;
  return { uid: actor.uid, skillId: skill.id };
}
