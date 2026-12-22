import type { SkillDef } from '@/domain/types';
import { isFrontRow } from '@/domain/rules/team';
import type { BattleState, BattleUnit } from './types';

export const hasStatus = (unit: BattleUnit, id: BattleUnit['statuses'][number]['id']): boolean =>
  unit.statuses.some((status) => status.id === id);

export const aliveOn = (state: BattleState, side: BattleUnit['side']): BattleUnit[] =>
  state.units.filter((unit) => unit.side === side && unit.alive);

export const opponentsOf = (state: BattleState, unit: BattleUnit): BattleUnit[] =>
  aliveOn(state, unit.side === 'player' ? 'enemy' : 'player');

export const alliesOf = (state: BattleState, unit: BattleUnit): BattleUnit[] => aliveOn(state, unit.side);

/** Hàng được ưu tiên; nếu hàng đó đã bị hạ hết thì hàng còn lại bị lộ. */
function exposedRow(units: BattleUnit[], front: boolean): BattleUnit[] {
  const row = units.filter((unit) => isFrontRow(unit.slot) === front);
  return row.length > 0 ? row : units;
}

const lowestHp = (units: BattleUnit[]): BattleUnit[] =>
  [...units].sort((a, b) => a.hp / a.stats.hp - b.hp / b.stats.hp || a.slot - b.slot).slice(0, 1);

/** Các mục tiêu người chơi được phép bấm chọn cho kỹ năng. */
export function getSelectableTargets(state: BattleState, actor: BattleUnit, skill: SkillDef): BattleUnit[] {
  const foes = opponentsOf(state, actor);
  const allies = alliesOf(state, actor);
  switch (skill.target) {
    case 'enemy-front': {
      const taunting = foes.filter((unit) => hasStatus(unit, 'taunt'));
      return taunting.length > 0 ? taunting : exposedRow(foes, true);
    }
    case 'enemy-back':
      return exposedRow(foes, false);
    case 'enemy-front-row':
      return exposedRow(foes, true);
    case 'enemy-any':
    case 'enemy-row':
    case 'enemy-all':
    case 'enemy-random':
      return foes;
    case 'ally-lowest':
      return lowestHp(allies);
    case 'ally-strongest':
      return [...allies].sort((a, b) => b.stats.atk - a.stats.atk || a.slot - b.slot).slice(0, 1);
    case 'ally-all':
      return allies;
    case 'self':
      return [actor];
  }
}

export const needsTargetChoice = (skill: SkillDef): boolean =>
  skill.target === 'enemy-front' ||
  skill.target === 'enemy-back' ||
  skill.target === 'enemy-any' ||
  skill.target === 'enemy-row';

/** Danh sách mục tiêu thực sự chịu tác động. Mục tiêu ngẫu nhiên có thể lặp lại. */
export function resolveTargets(
  state: BattleState,
  actor: BattleUnit,
  skill: SkillDef,
  chosen: BattleUnit | undefined,
  random: () => number,
): BattleUnit[] {
  const selectable = getSelectableTargets(state, actor, skill);
  if (skill.target === 'enemy-random') {
    return Array.from({ length: skill.hits ?? 1 }, () => selectable[Math.floor(random() * selectable.length)]).filter(
      (unit): unit is BattleUnit => unit !== undefined,
    );
  }
  if (!needsTargetChoice(skill)) return selectable;
  const target = chosen ?? selectable[0];
  if (!target) return [];
  if (skill.target === 'enemy-row') {
    return selectable.filter((unit) => isFrontRow(unit.slot) === isFrontRow(target.slot));
  }
  return [target];
}
