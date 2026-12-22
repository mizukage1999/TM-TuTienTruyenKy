import { STATUSES, getUnitDef, skillsOf } from '@/data';
import { isFrontRow } from '@/domain/rules/team';
import type { SkillDef } from '@/domain/types';
import { calculateDamage, damageModifier, effectiveStat, getShield, getSkillBlock, getUnit } from './engine';
import { alliesOf, getSelectableTargets, hasStatus, needsTargetChoice, opponentsOf } from './targeting';
import type { BattleAction, BattleState, BattleUnit } from './types';

/** Mức nguy hiểm: ATK cao và gần đủ Nộ thì càng đáng khống chế. */
const threat = (unit: BattleUnit): number => effectiveStat(unit, 'atk') * (1 + unit.rage / 100);

function targetsFor(state: BattleState, actor: BattleUnit, skill: SkillDef, chosen?: BattleUnit): BattleUnit[] {
  const selectable = getSelectableTargets(state, actor, skill);
  if (!chosen) return selectable;
  if (skill.target !== 'enemy-row') return [chosen];
  return selectable.filter((unit) => isFrontRow(unit.slot) === isFrontRow(chosen.slot));
}

/** Ước lượng giá trị của một hành động, quy về đơn vị sát thương. Không dùng RNG. */
function scoreAction(state: BattleState, actor: BattleUnit, skill: SkillDef, chosen?: BattleUnit): number {
  const atk = effectiveStat(actor, 'atk');
  const targets = targetsFor(state, actor, skill, chosen);
  const randomShare = skill.target === 'enemy-random' ? (skill.hits ?? 1) / Math.max(1, targets.length) : 1;
  let score = skill.kind === 'basic' ? atk * 0.25 : 0;

  for (const effect of skill.effects) {
    const affected =
      effect.scope === 'self' ? [actor]
      : effect.scope === 'allies' ? alliesOf(state, actor)
      : effect.scope === 'enemies' ? opponentsOf(state, actor)
      : targets;

    for (const target of affected) {
      const hpRatio = target.hp / target.stats.hp;
      switch (effect.type) {
        case 'damage': {
          const expected = calculateDamage({
            atk,
            multiplier: effect.multiplier,
            def: effectiveStat(target, 'def') * (1 - (effect.ignoreDef ?? 0)),
            randomFactor: 1,
            critMultiplier: 1 + actor.stats.crit * (actor.stats.critDmg - 1),
            modifier: damageModifier(actor, target, effect),
          });
          const remaining = target.hp + getShield(target);
          score += Math.min(expected, remaining) * randomShare;
          if (expected >= remaining) score += threat(target) * 2.5 * randomShare;
          else score += (1 - hpRatio) * atk * 0.2;
          if (effect.lifesteal) score += Math.min(expected * effect.lifesteal, actor.stats.hp - actor.hp) * 0.6;
          break;
        }
        case 'heal': {
          const amount = Math.min(atk * effect.multiplier * (1 + actor.healBonus), target.stats.hp - target.hp);
          score += amount * (hpRatio < 0.35 ? 2.4 : hpRatio < 0.6 ? 1.3 : 0.5);
          break;
        }
        case 'shield':
          score += Math.max(0, actor.stats.hp * effect.hpPct - getShield(target)) * (hpRatio < 0.5 ? 1.2 : 0.7);
          break;
        case 'status': {
          const def = STATUSES[effect.status];
          if (def.kind === 'debuff' && getUnitDef(target.heroId).immunities?.includes(effect.status)) break;
          const chance = def.kind === 'debuff' ? effect.chance * (1 - target.stats.res) : effect.chance;
          const owned = hasStatus(target, effect.status);
          if (def.tick) score += chance * atk * (effect.value ?? 0) * (effect.stacks ?? 1) * effect.duration * 0.7;
          else if (owned) break;
          else if (effect.status === 'stun') score += chance * threat(target) * 0.8;
          else if (effect.status === 'silence') score += chance * threat(target) * (target.rage >= 50 ? 0.7 : 0.25);
          else if (effect.status === 'taunt') score += atk * 0.6;
          else score += chance * (effect.value ?? 0) * effectiveStat(target, 'atk') * effect.duration * 0.8;
          break;
        }
        case 'cleanse':
          score += Math.min(effect.count, target.statuses.filter((s) => STATUSES[s.id].kind === 'debuff').length) * atk * 0.3;
          break;
        case 'dispel':
          score += Math.min(effect.count, target.statuses.filter((s) => STATUSES[s.id].kind === 'buff').length) * atk * 0.3;
          break;
        case 'rage':
          score += (Math.min(Math.abs(effect.amount), effect.amount > 0 ? 100 - target.rage : target.rage) / 100) * atk;
          break;
        case 'detonate':
          score += target.statuses.reduce((sum, s) => sum + (STATUSES[s.id].tick ? s.value * s.stacks : 0), 0) * effect.pct;
          break;
      }
    }
  }
  return score;
}

/** Chọn hành động có điểm cao nhất. Tất định: cùng trạng thái luôn cho cùng kết quả. */
export function chooseAction(state: BattleState): BattleAction {
  if (!state.activeUid) throw new Error('Không có nhân vật nào đang chờ lệnh');
  const actor = getUnit(state, state.activeUid);
  let best: { action: BattleAction; score: number } | null = null;

  for (const skill of skillsOf(getUnitDef(actor.heroId))) {
    if (getSkillBlock(actor, skill)) continue;
    const options = needsTargetChoice(skill) ? getSelectableTargets(state, actor, skill) : [undefined];
    for (const target of options) {
      const score = scoreAction(state, actor, skill, target);
      if (!best || score > best.score) {
        best = { action: { uid: actor.uid, skillId: skill.id, targetUid: target?.uid }, score };
      }
    }
  }
  if (!best) throw new Error(`${actor.name} không có hành động hợp lệ`);
  return best.action;
}
