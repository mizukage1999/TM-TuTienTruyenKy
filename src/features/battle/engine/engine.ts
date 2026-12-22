import { STATUSES, getUnitDef, skillsOf } from '@/data';
import { buildTeam, isFrontRow } from '@/domain/rules/team';
import type { PassiveDef, PassiveTrigger, SkillDef, SkillEffect, StatusId } from '@/domain/types';
import {
  alliesOf, aliveOn, hasStatus, opponentsOf, resolveTargets, skipsTurn,
} from './targeting';
import type {
  BattleAction, BattleConfig, BattleEvent, BattleEventBody, BattleState, BattleStep, BattleUnit, Side, TeamConfig,
} from './types';

export const MAX_ROUNDS = 30;

export class BattleRuleError extends Error {}

interface Context {
  state: BattleState;
  events: BattleEvent[];
  /** Đang xử lý phản kích, không cho phản kích lồng nhau. */
  countering: boolean;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** mulberry32: trạng thái RNG nằm trong BattleState nên trận đấu tái lập được từ seed. */
function random(ctx: Context): number {
  ctx.state.rng = (ctx.state.rng + 0x6d2b79f5) | 0;
  let t = ctx.state.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function getUnit(state: BattleState, uid: string): BattleUnit {
  const unit = state.units.find((candidate) => candidate.uid === uid);
  if (!unit) throw new BattleRuleError(`Không tìm thấy đơn vị ${uid}`);
  return unit;
}

function emit(ctx: Context, body: BattleEventBody, ...changed: BattleUnit[]) {
  const snapshots = changed.map(({ uid, hp, rage, alive, statuses }) => ({
    uid, hp, rage, alive, statuses: statuses.map((status) => ({ ...status })),
  }));
  ctx.events.push({ ...body, snapshots });
}

export function effectiveStat(unit: BattleUnit, stat: 'atk' | 'def' | 'spd'): number {
  let factor = 1;
  for (const status of unit.statuses) {
    const modifies = STATUSES[status.id].modifies;
    if (modifies?.stat === stat) factor += modifies.sign * status.value;
  }
  return unit.stats[stat] * Math.max(0.1, factor);
}

export const getShield = (unit: Pick<BattleUnit, 'statuses'>): number =>
  unit.statuses.find((status) => status.id === 'shield')?.value ?? 0;

export function calculateDamage(input: {
  atk: number;
  multiplier: number;
  def: number;
  randomFactor: number;
  critMultiplier: number;
  modifier: number;
}): number {
  const base = (input.atk * input.multiplier * 1000) / (1000 + input.def);
  return Math.max(1, Math.round(base * input.randomFactor * input.critMultiplier * input.modifier));
}

function passivesOf(unit: BattleUnit): PassiveDef[] {
  return getUnitDef(unit.heroId).passives;
}

function modifierOf(unit: BattleUnit, type: NonNullable<PassiveDef['modifier']>['type']) {
  return passivesOf(unit).map((passive) => passive.modifier).find((modifier) => modifier?.type === type);
}

/** Hệ số sát thương từ nội tại và điều kiện kết liễu. */
export function damageModifier(
  source: BattleUnit,
  target: BattleUnit,
  effect: Extract<SkillEffect, { type: 'damage' }>,
): number {
  let modifier = 1;
  const low = modifierOf(source, 'lowHpDamage');
  if (low?.type === 'lowHpDamage' && source.hp / source.stats.hp < low.below) modifier += low.pct;
  const afflicted = modifierOf(source, 'afflictedDamage');
  if (afflicted?.type === 'afflictedDamage' && afflicted.statuses.some((id) => hasStatus(target, id))) modifier += afflicted.pct;
  if (effect.execute && target.hp / target.stats.hp < effect.execute.below) modifier *= 1 + effect.execute.bonus;
  return modifier;
}

export function getSkill(unit: BattleUnit, skillId: string): SkillDef {
  const skill = skillsOf(getUnitDef(unit.heroId)).find((candidate) => candidate.id === skillId);
  if (!skill) throw new BattleRuleError(`${unit.name} không có kỹ năng ${skillId}`);
  return skill;
}

export function getSkillBlock(unit: BattleUnit, skill: SkillDef): string | null {
  if (skill.kind !== 'ultimate') return null;
  if (hasStatus(unit, 'silence')) return 'Đang bị câm lặng';
  if (unit.rage < unit.rageCost) return `Còn thiếu ${unit.rageCost - unit.rage} Nộ`;
  return null;
}

function changeRage(ctx: Context, unit: BattleUnit, amount: number, announce = true) {
  if (!unit.alive) return;
  const before = unit.rage;
  unit.rage = clamp(unit.rage + amount, 0, unit.rageCost);
  if (announce && unit.rage !== before) emit(ctx, { type: 'rage', target: unit.uid, amount: unit.rage - before }, unit);
}

function heal(ctx: Context, unit: BattleUnit, rawAmount: number) {
  if (!unit.alive) return;
  const amount = Math.min(Math.round(rawAmount), unit.stats.hp - unit.hp);
  if (amount <= 0) return;
  unit.hp += amount;
  emit(ctx, { type: 'heal', target: unit.uid, amount }, unit);
}

function endStatus(
  ctx: Context,
  unit: BattleUnit,
  id: StatusId,
  reason: Extract<BattleEventBody, { type: 'statusEnd' }>['reason'],
) {
  unit.statuses = unit.statuses.filter((status) => status.id !== id);
  emit(ctx, { type: 'statusEnd', target: unit.uid, status: id, reason }, unit);
}

function addShield(ctx: Context, unit: BattleUnit, amount: number, duration: number) {
  if (!unit.alive) return;
  const fresh = ctx.state.activeUid === unit.uid;
  const current = unit.statuses.find((status) => status.id === 'shield');
  if (current) {
    current.value = Math.max(current.value, amount);
    current.duration = Math.max(current.duration, duration);
    current.fresh = fresh;
  } else {
    unit.statuses.push({ id: 'shield', duration, stacks: 1, value: amount, fresh });
  }
  emit(ctx, { type: 'shield', target: unit.uid, amount }, unit);
}

function applyStatus(
  ctx: Context,
  source: BattleUnit,
  target: BattleUnit,
  effect: { status: StatusId; chance: number; duration: number; value?: number; stacks?: number },
) {
  if (!target.alive) return;
  const def = STATUSES[effect.status];
  if (def.kind === 'debuff') {
    const immune = getUnitDef(target.heroId).immunities?.includes(effect.status) ?? false;
    if (immune) return emit(ctx, { type: 'resist', target: target.uid, status: def.id, immune: true });
    if (random(ctx) >= effect.chance * (1 - target.stats.res)) {
      return emit(ctx, { type: 'resist', target: target.uid, status: def.id, immune: false });
    }
  }

  let value = effect.value ?? 0;
  if (def.tick) {
    const amp = modifierOf(source, 'dotAmp');
    value = Math.max(1, Math.round(effectiveStat(source, 'atk') * value * (amp?.type === 'dotAmp' ? 1 + amp.pct : 1)));
  }
  const added = effect.stacks ?? 1;
  const fresh = ctx.state.activeUid === target.uid;
  const current = target.statuses.find((status) => status.id === def.id);
  if (current) {
    current.stacks = Math.min(def.maxStacks, current.stacks + added);
    current.duration = Math.max(current.duration, effect.duration);
    current.value = Math.max(current.value, value);
    current.fresh = fresh;
  } else {
    target.statuses.push({
      id: def.id,
      duration: effect.duration,
      stacks: Math.min(def.maxStacks, added),
      value,
      fresh,
    });
  }
  const stacks = target.statuses.find((status) => status.id === def.id)?.stacks ?? 1;
  emit(ctx, { type: 'status', target: target.uid, status: def.id, stacks }, target);
}

function checkLowHp(ctx: Context, unit: BattleUnit, before: number) {
  if (!unit.alive) return;
  const ratio = unit.hp / unit.stats.hp;
  const previous = before / unit.stats.hp;
  for (const passive of passivesOf(unit)) {
    if (passive.trigger !== 'lowHp') continue;
    const below = passive.below ?? 0;
    if (previous >= below && ratio < below) firePassive(ctx, unit, passive);
  }
}

function kill(ctx: Context, target: BattleUnit, source?: BattleUnit) {
  target.alive = false;
  fireTrigger(ctx, target, 'death', source);
  if (target.alive) return;
  target.statuses = [];
  target.rage = 0;
  emit(ctx, { type: 'death', target: target.uid }, target);
  if (source?.alive) {
    changeRage(ctx, source, getUnitDef(source.heroId).rage.onKill);
    fireTrigger(ctx, source, 'kill', target);
  }
  for (const ally of alliesOf(ctx.state, target)) fireTrigger(ctx, ally, 'allyDeath', target);
}

/** Trừ hộ thuẫn rồi tới HP. Trả về lượng HP thực mất. */
function applyDamage(
  ctx: Context,
  target: BattleUnit,
  amount: number,
  meta: { source?: BattleUnit; crit?: boolean; status?: StatusId; strike?: boolean },
): number {
  if (!target.alive) return 0;
  if (hasStatus(target, 'immune')) {
    emit(ctx, {
      type: 'damage', target: target.uid, source: meta.source?.uid, amount: 0, absorbed: 0, crit: false, status: meta.status, immune: true,
    }, target);
    return 0;
  }

  const before = target.hp;
  const shield = target.statuses.find((status) => status.id === 'shield');
  const absorbed = Math.min(shield?.value ?? 0, amount);
  if (shield) shield.value -= absorbed;
  let lost = Math.min(target.hp, amount - absorbed);
  if (hasStatus(target, 'undying')) lost = Math.min(lost, Math.max(0, target.hp - 1));
  target.hp -= lost;
  if (target.hp <= 0) target.alive = false;

  emit(
    ctx,
    {
      type: 'damage',
      target: target.uid,
      source: meta.source?.uid,
      amount,
      absorbed,
      crit: meta.crit ?? false,
      status: meta.status,
    },
    target,
  );
  if (shield && shield.value <= 0) endStatus(ctx, target, 'shield', 'broken');

  if (!target.alive) {
    kill(ctx, target, meta.source);
    return lost;
  }

  if (meta.strike && meta.source) {
    changeRage(ctx, target, getUnitDef(target.heroId).rage.onHit, false);
    fireTrigger(ctx, target, 'damaged', meta.source);
    const counter = target.statuses.find((status) => status.id === 'counter');
    if (counter && meta.source.alive && !ctx.countering) {
      ctx.countering = true;
      strike(ctx, target, meta.source, { type: 'damage', multiplier: counter.value || 0.5 }, false);
      ctx.countering = false;
    }
  }
  checkLowHp(ctx, target, before);
  return lost;
}

/** Thực hiện một đòn đánh. Trả về false nếu trượt. */
function strike(
  ctx: Context,
  source: BattleUnit,
  target: BattleUnit,
  effect: Extract<SkillEffect, { type: 'damage' }>,
  allowCritPassive = true,
): boolean {
  if (!source.alive || !target.alive) return false;
  const eva = hasStatus(target, 'freeze') ? 0 : target.stats.eva;
  if (random(ctx) >= clamp(source.stats.acc - eva, 0.3, 1)) {
    emit(ctx, { type: 'miss', uid: source.uid, target: target.uid });
    return false;
  }
  const crit = random(ctx) < source.stats.crit;
  let amount = calculateDamage({
    atk: effectiveStat(source, 'atk'),
    multiplier: effect.multiplier,
    def: effectiveStat(target, 'def') * (1 - (effect.ignoreDef ?? 0)),
    randomFactor: 0.97 + random(ctx) * 0.06,
    critMultiplier: crit ? source.stats.critDmg : 1,
    modifier: damageModifier(source, target, effect),
  });
  const reduction = modifierOf(target, 'damageReduction');
  if (reduction?.type === 'damageReduction') amount = Math.max(1, Math.round(amount * (1 - reduction.pct)));

  const lost = applyDamage(ctx, target, amount, { source, crit, strike: true });
  const steal = (effect.lifesteal ?? 0) + (source.statuses.find((status) => status.id === 'lifesteal')?.value ?? 0);
  if (steal > 0) heal(ctx, source, lost * steal);
  if (crit && allowCritPassive) fireTrigger(ctx, source, 'crit', target);
  return true;
}

function removeStatuses(ctx: Context, unit: BattleUnit, kind: 'buff' | 'debuff', count: number) {
  const removable = unit.statuses.filter((status) => STATUSES[status.id].kind === kind).slice(0, count);
  for (const status of removable) endStatus(ctx, unit, status.id, kind === 'debuff' ? 'cleansed' : 'dispelled');
}

function scopedUnits(ctx: Context, source: BattleUnit, targets: BattleUnit[], scope: SkillEffect['scope'], triggerSource?: BattleUnit) {
  switch (scope ?? 'targets') {
    case 'self':
      return source.alive || true ? [source] : [];
    case 'allies':
      return alliesOf(ctx.state, source);
    case 'enemies':
      return opponentsOf(ctx.state, source);
    case 'lowest-ally': {
      const [lowest] = [...alliesOf(ctx.state, source)].sort((a, b) => a.hp / a.stats.hp - b.hp / b.stats.hp || a.slot - b.slot);
      return lowest ? [lowest] : [];
    }
    case 'front-allies':
      return alliesOf(ctx.state, source).filter((ally) => isFrontRow(ally.slot));
    case 'source':
      return triggerSource ? [triggerSource] : [];
    default:
      return targets;
  }
}

function reviveUnits(ctx: Context, source: BattleUnit, hpPct: number, count: number, selfOnly: boolean) {
  const pool = selfOnly
    ? (source.alive ? [] : [source])
    : ctx.state.units.filter((unit) => unit.side === source.side && !unit.alive).sort((a, b) => b.stats.atk - a.stats.atk || a.slot - b.slot);
  for (const unit of pool.slice(0, count)) {
    unit.alive = true;
    unit.hp = Math.max(1, Math.round(unit.stats.hp * hpPct));
    unit.rage = 0;
    unit.statuses = [];
    emit(ctx, { type: 'revive', target: unit.uid, hp: unit.hp }, unit);
  }
}

function applyEffect(
  ctx: Context,
  source: BattleUnit,
  targets: BattleUnit[],
  effect: SkillEffect,
  landed: Set<string>,
  missed: Set<string>,
  triggerSource?: BattleUnit,
) {
  if (effect.type === 'revive') {
    reviveUnits(ctx, source, effect.hpPct, effect.count, effect.scope === 'self');
    return;
  }

  const scope = effect.scope ?? 'targets';
  const affected = scopedUnits(ctx, source, targets, effect.scope, triggerSource);

  if (effect.type === 'damage') {
    for (const target of affected) {
      if (!target.alive) continue;
      (strike(ctx, source, target, effect) ? landed : missed).add(target.uid);
    }
    return;
  }

  const reached = [...new Set(affected)].filter(
    (unit) => (effect.type === 'heal' || effect.type === 'healPct' || unit.alive) && (scope !== 'targets' || landed.has(unit.uid) || !missed.has(unit.uid)),
  );
  for (const target of reached) {
    if (!target.alive && effect.type !== 'heal' && effect.type !== 'healPct') continue;
    switch (effect.type) {
      case 'heal':
        heal(ctx, target, effectiveStat(source, 'atk') * effect.multiplier * (1 + source.healBonus));
        break;
      case 'healPct':
        heal(ctx, target, target.stats.hp * effect.hpPct * (1 + source.healBonus));
        break;
      case 'shield':
        addShield(ctx, target, Math.round(source.stats.hp * effect.hpPct), effect.duration);
        break;
      case 'status':
        applyStatus(ctx, source, target, effect);
        break;
      case 'cleanse':
        removeStatuses(ctx, target, 'debuff', effect.count);
        break;
      case 'dispel':
        removeStatuses(ctx, target, 'buff', effect.count);
        break;
      case 'rage':
        changeRage(ctx, target, effect.amount);
        break;
      case 'detonate':
        for (const status of target.statuses.filter((candidate) => STATUSES[candidate.id].tick)) {
          if (!target.alive) break;
          const amount = Math.max(1, Math.round(status.value * status.stacks * effect.pct));
          applyDamage(ctx, target, amount, { source, status: status.id });
        }
        break;
    }
  }
}

function firePassive(ctx: Context, unit: BattleUnit, passive: PassiveDef, triggerSource?: BattleUnit) {
  if (!passive.trigger || !passive.effects) return;
  if (passive.trigger !== 'death' && !unit.alive) return;
  const used = unit.passiveUses[passive.name] ?? 0;
  if (passive.limit !== undefined && used >= passive.limit) return;
  if (passive.chance !== undefined && random(ctx) >= passive.chance) return;
  unit.passiveUses[passive.name] = used + 1;
  emit(ctx, { type: 'passive', uid: unit.uid, name: passive.name }, unit);
  const landed = new Set<string>();
  const missed = new Set<string>();
  const fallback = triggerSource ? [triggerSource] : [unit];
  for (const effect of passive.effects) applyEffect(ctx, unit, fallback, effect, landed, missed, triggerSource);
}

function fireTrigger(ctx: Context, unit: BattleUnit, trigger: PassiveTrigger, triggerSource?: BattleUnit) {
  for (const passive of passivesOf(unit)) {
    if (passive.trigger === trigger) firePassive(ctx, unit, passive, triggerSource);
  }
}

function finish(ctx: Context, winner: Side, reason: 'defeat' | 'timeout') {
  ctx.state.winner = winner;
  ctx.state.endReason = reason;
  ctx.state.activeUid = null;
  emit(ctx, { type: 'end', winner, reason });
}

function checkEnd(ctx: Context): boolean {
  if (ctx.state.winner) return true;
  if (aliveOn(ctx.state, 'enemy').length === 0) finish(ctx, 'player', 'defeat');
  else if (aliveOn(ctx.state, 'player').length === 0) finish(ctx, 'enemy', 'defeat');
  return ctx.state.winner !== null;
}

export function getTurnOrder(units: BattleUnit[]): string[] {
  return units
    .filter((unit) => unit.alive)
    .sort(
      (a, b) =>
        effectiveStat(b, 'spd') - effectiveStat(a, 'spd') ||
        Number(b.side === 'player') - Number(a.side === 'player') ||
        a.slot - b.slot,
    )
    .map((unit) => unit.uid);
}

function startRound(ctx: Context) {
  ctx.state.round += 1;
  ctx.state.order = getTurnOrder(ctx.state.units);
  ctx.state.turnIndex = 0;
  emit(ctx, { type: 'round', round: ctx.state.round, order: ctx.state.order });
}

function beginTurn(ctx: Context, unit: BattleUnit) {
  ctx.state.activeUid = unit.uid;
  emit(ctx, { type: 'turn', uid: unit.uid }, unit);

  for (const status of unit.statuses.filter((candidate) => STATUSES[candidate.id].tick)) {
    applyDamage(ctx, unit, status.value * status.stacks, { status: status.id });
    if (!unit.alive) return;
  }
  fireTrigger(ctx, unit, 'turnStart');
}

function endTurn(ctx: Context, unit: BattleUnit) {
  if (!unit.alive) return;
  for (const status of [...unit.statuses]) {
    if (status.fresh) status.fresh = false;
    else {
      status.duration -= 1;
      if (status.duration <= 0) endStatus(ctx, unit, status.id, 'expired');
    }
  }
}

function act(ctx: Context, actor: BattleUnit, skill: SkillDef) {
  const targets = resolveTargets(ctx.state, actor, skill, () => random(ctx));
  if (skill.kind === 'ultimate') actor.rage = Math.max(0, actor.rage - actor.rageCost);
  emit(
    ctx,
    {
      type: 'action',
      uid: actor.uid,
      skillName: skill.name,
      kind: skill.kind,
      vfx: skill.vfx,
      motion: skill.motion,
      targets: [...new Set(targets.map((unit) => unit.uid))],
    },
    actor,
  );

  const landed = new Set<string>();
  const missed = new Set<string>();
  for (const effect of skill.effects) applyEffect(ctx, actor, targets, effect, landed, missed);
  if (skill.kind === 'basic') {
    changeRage(ctx, actor, getUnitDef(actor.heroId).rage.onBasic);
    fireTrigger(ctx, actor, 'basic', targets[0]);
  } else {
    fireTrigger(ctx, actor, 'ultimate', targets[0]);
  }
}

function advance(ctx: Context) {
  while (!checkEnd(ctx)) {
    if (ctx.state.turnIndex >= ctx.state.order.length) {
      if (ctx.state.round >= MAX_ROUNDS) return finish(ctx, 'enemy', 'timeout');
      startRound(ctx);
    }
    const uid = ctx.state.order[ctx.state.turnIndex];
    const unit = uid ? getUnit(ctx.state, uid) : undefined;
    if (unit?.alive) {
      beginTurn(ctx, unit);
      if (unit.alive) {
        if (skipsTurn(unit)) {
          const status = hasStatus(unit, 'freeze') ? 'freeze' : 'stun';
          emit(ctx, { type: 'skip', uid: unit.uid, status }, unit);
          endTurn(ctx, unit);
        } else {
          return;
        }
      }
    }
    ctx.state.turnIndex += 1;
  }
}

function createUnits(side: Side, team: TeamConfig): BattleUnit[] {
  return buildTeam(team.members, team.formationId).map((member) => {
    const rage = getUnitDef(member.heroId).rage;
    return {
      uid: `${side}-${member.slot}`,
      side,
      slot: member.slot,
      heroId: member.heroId,
      name: getUnitDef(member.heroId).name,
      level: member.level,
      stats: member.stats,
      healBonus: member.healBonus,
      hp: member.stats.hp,
      rage: clamp(member.startRage, 0, rage.cost),
      rageCost: rage.cost,
      alive: true,
      statuses: [],
      passiveUses: {},
    };
  });
}

export function createBattle(config: BattleConfig): BattleStep {
  const ctx: Context = {
    state: {
      rng: config.seed | 0,
      round: 0,
      units: [...createUnits('player', config.player), ...createUnits('enemy', config.enemy)],
      order: [],
      turnIndex: 0,
      activeUid: null,
      winner: null,
      endReason: null,
      tactics: { player: config.player.tactic ?? 'balanced', enemy: config.enemy.tactic ?? 'balanced' },
    },
    events: [],
    countering: false,
  };
  for (const unit of ctx.state.units) fireTrigger(ctx, unit, 'battleStart');
  advance(ctx);
  return ctx;
}

export function performAction(previous: BattleState, action: BattleAction): BattleStep {
  if (previous.winner) throw new BattleRuleError('Trận đấu đã kết thúc');
  if (previous.activeUid !== action.uid) throw new BattleRuleError('Chưa tới lượt nhân vật này');

  const ctx: Context = { state: structuredClone(previous), events: [], countering: false };
  const actor = getUnit(ctx.state, action.uid);
  const skill = getSkill(actor, action.skillId);
  const blocked = getSkillBlock(actor, skill);
  if (blocked) throw new BattleRuleError(blocked);

  act(ctx, actor, skill);
  if (!checkEnd(ctx)) {
    endTurn(ctx, actor);
    ctx.state.turnIndex += 1;
    advance(ctx);
  }
  return ctx;
}
