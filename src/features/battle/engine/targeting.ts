import type { SkillDef, TacticId } from '@/domain/types';
import { isFrontRow } from '@/domain/rules/team';
import type { BattleState, BattleUnit } from './types';

export const hasStatus = (unit: BattleUnit, id: BattleUnit['statuses'][number]['id']): boolean =>
  unit.statuses.some((status) => status.id === id);

export const skipsTurn = (unit: BattleUnit): boolean =>
  unit.statuses.some((status) => status.id === 'stun' || status.id === 'freeze');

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

const byHp = (units: BattleUnit[]) =>
  [...units].sort((a, b) => a.hp / a.stats.hp - b.hp / b.stats.hp || a.slot - b.slot);

const byAtk = (units: BattleUnit[]) => [...units].sort((a, b) => b.stats.atk - a.stats.atk || a.slot - b.slot);

/** Chọn một mục tiêu trong nhóm hợp lệ theo chiến thuật của đội. */
function pickOne(units: BattleUnit[], actor: BattleUnit, tactic: TacticId): BattleUnit | undefined {
  if (units.length === 0) return undefined;
  if (tactic === 'finish') return byHp(units)[0];
  if (tactic === 'threat') return byAtk(units)[0];
  return units.find((unit) => unit.slot % 3 === actor.slot % 3) ?? units[0];
}

/** Các mục tiêu hợp lệ trước khi áp dụng chiến thuật chọn một người. */
export function getCandidateTargets(state: BattleState, actor: BattleUnit, skill: SkillDef): BattleUnit[] {
  const foes = opponentsOf(state, actor);
  const allies = alliesOf(state, actor);
  switch (skill.target) {
    case 'enemy-front': {
      const taunting = foes.filter((unit) => hasStatus(unit, 'taunt'));
      return taunting.length > 0 ? taunting : exposedRow(foes, true);
    }
    case 'enemy-back':
      return exposedRow(foes, false);
    case 'enemy-weakest':
      return byHp(foes).slice(0, 1);
    case 'enemy-strongest':
      return byAtk(foes).slice(0, 1);
    case 'enemy-front-row':
      return exposedRow(foes, true);
    case 'enemy-back-row':
      return exposedRow(foes, false);
    case 'enemy-column': {
      const column = actor.slot % 3;
      const same = foes.filter((unit) => unit.slot % 3 === column);
      if (same.length > 0) return same;
      const fallback = foes.find((unit) => unit.slot % 3 !== column);
      return fallback ? foes.filter((unit) => unit.slot % 3 === fallback.slot % 3) : [];
    }
    case 'enemy-all':
    case 'enemy-random':
      return foes;
    case 'ally-lowest':
      return byHp(allies).slice(0, 1);
    case 'ally-strongest':
      return byAtk(allies).slice(0, 1);
    case 'ally-all':
      return allies;
    case 'self':
      return [actor];
  }
}

const SINGLE: SkillDef['target'][] = ['enemy-front', 'enemy-back'];

/** Danh sách mục tiêu thực sự chịu tác động. Mục tiêu ngẫu nhiên có thể lặp lại. */
export function resolveTargets(
  state: BattleState,
  actor: BattleUnit,
  skill: SkillDef,
  random: () => number,
): BattleUnit[] {
  const candidates = getCandidateTargets(state, actor, skill);
  if (skill.target === 'enemy-random') {
    return Array.from({ length: skill.hits ?? 1 }, () => candidates[Math.floor(random() * candidates.length)]).filter(
      (unit): unit is BattleUnit => unit !== undefined,
    );
  }
  if (!SINGLE.includes(skill.target)) return candidates;
  const chosen = pickOne(candidates, actor, state.tactics[actor.side]);
  return chosen ? [chosen] : [];
}
