import type {
  EffectScope, HeroDef, PassiveDef, PassiveModifier, PassiveTrigger, RageRule, SkillDef, SkillEffect, Stats, StatusId, TargetRule, VfxId,
} from '@/domain/types';
import { describePassive, describeSkill } from './describe';

/** Bộ hàm ngắn gọn để khai báo nhân vật. Mô tả được sinh tự động. */

type DamageOptions = Omit<Extract<SkillEffect, { type: 'damage' }>, 'type' | 'multiplier'>;
type StatusOptions = { scope?: EffectScope; stacks?: number };

export const damage = (multiplier: number, options: DamageOptions = {}): SkillEffect => ({ type: 'damage', multiplier, ...options });
export const heal = (multiplier: number, scope?: EffectScope): SkillEffect => ({ type: 'heal', multiplier, scope });
export const healPct = (hpPct: number, scope?: EffectScope): SkillEffect => ({ type: 'healPct', hpPct, scope });
export const shield = (hpPct: number, duration: number, scope?: EffectScope): SkillEffect => ({ type: 'shield', hpPct, duration, scope });
export const inflict = (
  status: Exclude<StatusId, 'shield'>, chance: number, duration: number, value?: number, options: StatusOptions = {},
): SkillEffect => ({ type: 'status', status, chance, duration, value, ...options });
export const grant = (status: Exclude<StatusId, 'shield'>, duration: number, value?: number, scope?: EffectScope): SkillEffect => ({
  type: 'status', status, chance: 1, duration, value, scope,
});
export const cleanse = (count: number, scope?: EffectScope): SkillEffect => ({ type: 'cleanse', count, scope });
export const dispel = (count: number, scope?: EffectScope): SkillEffect => ({ type: 'dispel', count, scope });
export const rage = (amount: number, scope?: EffectScope): SkillEffect => ({ type: 'rage', amount, scope });
export const detonate = (pct: number): SkillEffect => ({ type: 'detonate', pct });
export const revive = (hpPct: number, count: number, scope?: EffectScope): SkillEffect => ({ type: 'revive', hpPct, count, scope });

export const stats = (hp: number, atk: number, def: number, spd: number, extra: Partial<Stats> = {}): Stats => ({
  hp, atk, def, spd, crit: 0.12, critDmg: 1.5, acc: 1, eva: 0.04, res: 0.1, ...extra,
});

const DEFAULT_RAGE: RageRule = { cost: 100, start: 30, onBasic: 35, onHit: 10, onKill: 20 };

interface SkillInput {
  name: string;
  vfx: VfxId;
  motion?: SkillDef['motion'];
  target?: TargetRule;
  hits?: number;
  effects: SkillEffect[];
}

export const modifier = (name: string, value: PassiveModifier): PassiveDef => {
  const passive = { name, modifier: value };
  return { ...passive, description: describePassive(passive) };
};

export const when = (
  trigger: PassiveTrigger, name: string, effects: SkillEffect[], options: Pick<PassiveDef, 'chance' | 'below' | 'limit'> = {},
): PassiveDef => {
  const passive = { name, trigger, effects, ...options };
  return { ...passive, description: describePassive(passive) };
};

type HeroInput = Omit<HeroDef, 'basic' | 'ultimate' | 'rage'> & { rage?: Partial<RageRule>; basic: SkillInput; ultimate: SkillInput };

export function defineHero({ rage: rule, basic, ultimate, ...rest }: HeroInput): HeroDef {
  const skill = (kind: SkillDef['kind'], input: SkillInput): SkillDef => {
    const full = { motion: 'cast' as const, target: 'enemy-front' as const, ...input };
    return { ...full, id: `${rest.id}-${kind}`, kind, description: describeSkill(full) };
  };
  return { ...rest, rage: { ...DEFAULT_RAGE, ...rule }, basic: skill('basic', basic), ultimate: skill('ultimate', ultimate) };
}
