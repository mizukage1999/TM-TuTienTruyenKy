import { STATUSES, getUnitDef, skillsOf } from '@/data';
import { buildTeam, isFrontRow } from '@/domain/rules/team';
import type { SkillDef, SkillEffect, StatusId } from '@/domain/types';
import { alliesOf, aliveOn, getSelectableTargets, hasStatus, needsTargetChoice, opponentsOf, resolveTargets } from './targeting';
import type {
  BattleAction,
  BattleConfig,
  BattleEvent,
  BattleEventBody,
  BattleState,
  BattleStep,
  BattleUnit,
  Side,
  TeamConfig,
} from './types';

export const MAX_RAGE = 100;
export const MAX_ROUNDS = 30;
const BASIC_RAGE = 25;
const HIT_RAGE = 10;

export class BattleRuleError extends Error {}

interface Context {
  state: BattleState;
  events: BattleEvent[];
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
    uid,
    hp,
    rage,
    alive,
    statuses: statuses.map((status) => ({ ...status })),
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

/** Hệ số sát thương từ nội tại và điều kiện kết liễu. Dùng chung cho engine và AI. */
export function damageModifier(
  source: BattleUnit,
  target: BattleUnit,
  effect: Extract<SkillEffect, { type: 'damage' }>,
): number {
  const { rule } = getUnitDef(source.heroId).passive;
  let modifier = 1;
  if (rule.type === 'lowHpAttack' && source.hp / source.stats.hp < rule.below) modifier += rule.pct;
  if (rule.type === 'debuffedBonus' && rule.statuses.some((id) => hasStatus(target, id))) modifier += rule.pct;
  if (effect.execute && target.hp / target.stats.hp < effect.execute.below) modifier *= 1 + effect.execute.bonus;
  return modifier;
}

export function getSkill(unit: BattleUnit, skillId: string): SkillDef {
  const skill = skillsOf(getUnitDef(unit.heroId)).find((candidate) => candidate.id === skillId);
  if (!skill) throw new BattleRuleError(`${unit.name} không có kỹ năng ${skillId}`);
  return skill;
}

/** Trả về lý do không dùng được kỹ năng, hoặc null nếu dùng được. */
export function getSkillBlock(unit: BattleUnit, skill: SkillDef): string | null {
  if (skill.kind === 'ultimate') {
    if (hasStatus(unit, 'silence')) return 'Đang bị câm lặng';
    if (unit.rage < MAX_RAGE) return `Còn thiếu ${MAX_RAGE - unit.rage} Nộ`;
  }
  const cooldown = unit.cooldowns[skill.id] ?? 0;
  return cooldown > 0 ? `Hồi chiêu ${cooldown} lượt` : null;
}

function changeRage(ctx: Context, unit: BattleUnit, amount: number, announce = true) {
  const before = unit.rage;
  unit.rage = clamp(unit.rage + amount, 0, MAX_RAGE);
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

/** Hộ thuẫn không cộng dồn: giữ giá trị lớn hơn và thời hạn dài hơn. */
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
    const { rule } = getUnitDef(source.heroId).passive;
    const amp = rule.type === 'dotAmp' ? 1 + rule.pct : 1;
    value = Math.max(1, Math.round(effectiveStat(source, 'atk') * value * amp));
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

/** Trừ hộ thuẫn rồi tới HP. Trả về lượng HP thực mất. */
function applyDamage(
  ctx: Context,
  target: BattleUnit,
  amount: number,
  meta: { source?: BattleUnit; crit?: boolean; status?: StatusId },
): number {
  const shield = target.statuses.find((status) => status.id === 'shield');
  const absorbed = Math.min(shield?.value ?? 0, amount);
  if (shield) shield.value -= absorbed;
  const lost = Math.min(target.hp, amount - absorbed);
  target.hp -= lost;
  if (target.hp <= 0) target.alive = false;
  if (!meta.status && target.alive) changeRage(ctx, target, HIT_RAGE, false);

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
    target.statuses = [];
    target.rage = 0;
    emit(ctx, { type: 'death', target: target.uid }, target);
    const killer = meta.source;
    const rule = killer && getUnitDef(killer.heroId).passive.rule;
    if (killer?.alive && rule?.type === 'killRage') changeRage(ctx, killer, rule.amount);
  }
  return lost;
}

/** Thực hiện một đòn đánh. Trả về false nếu trượt. */
function strike(
  ctx: Context,
  source: BattleUnit,
  target: BattleUnit,
  effect: Extract<SkillEffect, { type: 'damage' }>,
): boolean {
  if (random(ctx) >= clamp(source.stats.acc - target.stats.eva, 0.3, 1)) {
    emit(ctx, { type: 'miss', uid: source.uid, target: target.uid });
    return false;
  }
  const crit = random(ctx) < source.stats.crit;
  const amount = calculateDamage({
    atk: effectiveStat(source, 'atk'),
    multiplier: effect.multiplier,
    def: effectiveStat(target, 'def') * (1 - (effect.ignoreDef ?? 0)),
    randomFactor: 0.97 + random(ctx) * 0.06,
    critMultiplier: crit ? source.stats.critDmg : 1,
    modifier: damageModifier(source, target, effect),
  });
  const lost = applyDamage(ctx, target, amount, { source, crit });

  const sourceRule = getUnitDef(source.heroId).passive.rule;
  if (crit && sourceRule.type === 'critRage') changeRage(ctx, source, sourceRule.amount);
  if (effect.lifesteal) heal(ctx, source, lost * effect.lifesteal);
  const targetRule = getUnitDef(target.heroId).passive.rule;
  if (target.alive && targetRule.type === 'whenHitStatus') {
    // Chỉ thông báo khi thành công để nhật ký không bị nhiễu.
    if (random(ctx) < targetRule.chance) applyStatus(ctx, target, source, { ...targetRule, chance: 1 });
  }
  return true;
}

function removeStatuses(ctx: Context, unit: BattleUnit, kind: 'buff' | 'debuff', count: number) {
  const removable = unit.statuses.filter((status) => STATUSES[status.id].kind === kind).slice(0, count);
  for (const status of removable) endStatus(ctx, unit, status.id, kind === 'debuff' ? 'cleansed' : 'dispelled');
}

function applyEffect(
  ctx: Context,
  source: BattleUnit,
  targets: BattleUnit[],
  effect: SkillEffect,
  landed: Set<string>,
  missed: Set<string>,
) {
  const scope = effect.scope ?? 'targets';
  const affected =
    scope === 'self' ? [source]
    : scope === 'allies' ? alliesOf(ctx.state, source)
    : scope === 'enemies' ? opponentsOf(ctx.state, source)
    : targets;

  if (effect.type === 'damage') {
    for (const target of affected) {
      if (!target.alive) continue;
      (strike(ctx, source, target, effect) ? landed : missed).add(target.uid);
    }
    return;
  }

  // Đòn trượt hoàn toàn thì hiệu ứng đi kèm cũng không trúng.
  const reached = [...new Set(affected)].filter(
    (unit) => unit.alive && (scope !== 'targets' || landed.has(unit.uid) || !missed.has(unit.uid)),
  );
  for (const target of reached) {
    switch (effect.type) {
      case 'heal':
        heal(ctx, target, effectiveStat(source, 'atk') * effect.multiplier * (1 + source.healBonus));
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

/** Tốc độ giảm dần; bằng nhau thì người chơi trước, rồi tới số ô nhỏ hơn. */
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
  for (const id of Object.keys(unit.cooldowns)) unit.cooldowns[id] = Math.max(0, (unit.cooldowns[id] ?? 0) - 1);
  emit(ctx, { type: 'turn', uid: unit.uid }, unit);

  for (const status of unit.statuses.filter((candidate) => STATUSES[candidate.id].tick)) {
    applyDamage(ctx, unit, status.value * status.stacks, { status: status.id });
    if (!unit.alive) return;
  }

  const { rule } = getUnitDef(unit.heroId).passive;
  if (rule.type === 'turnRage') changeRage(ctx, unit, rule.amount);
  if (rule.type === 'turnRegen') heal(ctx, unit, unit.stats.hp * rule.hpPct);
  if (rule.type === 'turnHealLowest') {
    const [lowest] = alliesOf(ctx.state, unit).sort((a, b) => a.hp / a.stats.hp - b.hp / b.stats.hp || a.slot - b.slot);
    if (lowest) heal(ctx, lowest, effectiveStat(unit, 'atk') * rule.multiplier * (1 + unit.healBonus));
  }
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

/** Chạy tới khi có một nhân vật cần ra lệnh hoặc trận kết thúc. */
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
        if (!hasStatus(unit, 'stun')) return;
        emit(ctx, { type: 'skip', uid: unit.uid }, unit);
        endTurn(ctx, unit);
      }
    }
    ctx.state.turnIndex += 1;
  }
}

function createUnits(side: Side, team: TeamConfig): BattleUnit[] {
  return buildTeam(team.members, team.formationId).map((member) => ({
    uid: `${side}-${member.slot}`,
    side,
    slot: member.slot,
    heroId: member.heroId,
    name: getUnitDef(member.heroId).name,
    level: member.level,
    stats: member.stats,
    healBonus: member.healBonus,
    hp: member.stats.hp,
    rage: 0,
    alive: true,
    statuses: [],
    cooldowns: {},
  }));
}

function applyOpeningPassives(ctx: Context) {
  for (const unit of ctx.state.units) {
    const { rule } = getUnitDef(unit.heroId).passive;
    const team = alliesOf(ctx.state, unit);
    if (rule.type === 'openingShield') {
      const targets = rule.scope === 'self' ? [unit] : team.filter((ally) => isFrontRow(ally.slot));
      for (const ally of targets) addShield(ctx, ally, Math.round(unit.stats.hp * rule.hpPct), rule.duration);
    }
    if (rule.type === 'openingRage') {
      for (const ally of rule.scope === 'self' ? [unit] : team) changeRage(ctx, ally, rule.amount);
    }
  }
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
    },
    events: [],
  };
  applyOpeningPassives(ctx);
  advance(ctx);
  return ctx;
}

/** Hàm thuần: không sửa state đầu vào. Ném BattleRuleError nếu hành động không hợp lệ. */
export function performAction(previous: BattleState, action: BattleAction): BattleStep {
  if (previous.winner) throw new BattleRuleError('Trận đấu đã kết thúc');
  if (previous.activeUid !== action.uid) throw new BattleRuleError('Chưa tới lượt nhân vật này');

  const ctx: Context = { state: structuredClone(previous), events: [] };
  const actor = getUnit(ctx.state, action.uid);
  const skill = getSkill(actor, action.skillId);
  const blocked = getSkillBlock(actor, skill);
  if (blocked) throw new BattleRuleError(blocked);

  const chosen = action.targetUid ? getUnit(ctx.state, action.targetUid) : undefined;
  if (chosen && needsTargetChoice(skill) && !getSelectableTargets(ctx.state, actor, skill).includes(chosen)) {
    throw new BattleRuleError('Mục tiêu không hợp lệ');
  }
  const targets = resolveTargets(ctx.state, actor, skill, chosen, () => random(ctx));

  if (skill.kind === 'ultimate') actor.rage -= MAX_RAGE;
  if (skill.cooldown > 0) actor.cooldowns[skill.id] = skill.cooldown;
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
    const { rule } = getUnitDef(actor.heroId).passive;
    const [target] = targets;
    if (rule.type === 'basicStatus' && target && landed.has(target.uid) && random(ctx) < rule.chance) {
      applyStatus(ctx, actor, target, { ...rule, chance: 1 });
    }
    changeRage(ctx, actor, BASIC_RAGE);
  }

  if (!checkEnd(ctx)) {
    endTurn(ctx, actor);
    ctx.state.turnIndex += 1;
    advance(ctx);
  }
  return ctx;
}
