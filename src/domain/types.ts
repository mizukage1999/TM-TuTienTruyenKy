export type FactionId = 'thien-khuyet' | 'u-minh' | 'thanh-moc' | 'tinh-hai';
export type RoleId = 'guardian' | 'striker' | 'mage' | 'support' | 'controller' | 'healer';
export type Rarity = 'SR' | 'SSR' | 'UR';
export type VfxId =
  | 'sword'
  | 'fire'
  | 'thunder'
  | 'shield'
  | 'ice'
  | 'gold'
  | 'poison'
  | 'shadow'
  | 'wood'
  | 'ink'
  | 'blood';

export interface Stats {
  hp: number;
  atk: number;
  def: number;
  spd: number;
  /** Các chỉ số dưới đây là tỷ lệ, ví dụ 0.2 = 20%. */
  crit: number;
  critDmg: number;
  acc: number;
  eva: number;
  res: number;
}

export type StatusId =
  | 'stun'
  | 'silence'
  | 'burn'
  | 'poison'
  | 'bleed'
  | 'shield'
  | 'taunt'
  | 'atkUp'
  | 'atkDown'
  | 'defUp'
  | 'defDown'
  | 'spdUp'
  | 'spdDown';

export interface StatusDef {
  id: StatusId;
  name: string;
  kind: 'buff' | 'debuff';
  description: string;
  maxStacks: number;
  /** Gây sát thương đầu lượt. */
  tick?: boolean;
  modifies?: { stat: 'atk' | 'def' | 'spd'; sign: 1 | -1 };
}

export type TargetRule =
  | 'enemy-front'
  | 'enemy-back'
  | 'enemy-any'
  | 'enemy-row'
  | 'enemy-front-row'
  | 'enemy-all'
  | 'enemy-random'
  | 'ally-lowest'
  | 'ally-strongest'
  | 'ally-all'
  | 'self';

export type EffectScope = 'targets' | 'self' | 'allies' | 'enemies';

export type SkillEffect = { scope?: EffectScope } & (
  | {
      type: 'damage';
      multiplier: number;
      ignoreDef?: number;
      lifesteal?: number;
      execute?: { below: number; bonus: number };
    }
  | { type: 'heal'; multiplier: number }
  | { type: 'shield'; hpPct: number; duration: number }
  | {
      type: 'status';
      status: Exclude<StatusId, 'shield'>;
      chance: number;
      duration: number;
      /** Hệ số ATK với DoT, hoặc tỷ lệ tăng/giảm với trạng thái chỉ số. */
      value?: number;
      stacks?: number;
    }
  | { type: 'cleanse'; count: number }
  | { type: 'dispel'; count: number }
  | { type: 'rage'; amount: number }
  | { type: 'detonate'; pct: number }
);

export interface SkillDef {
  id: string;
  name: string;
  description: string;
  kind: 'basic' | 'skill' | 'ultimate';
  /** Số lượt của bản thân cho tới khi dùng lại được. */
  cooldown: number;
  target: TargetRule;
  /** Số đòn cho mục tiêu ngẫu nhiên. */
  hits?: number;
  effects: SkillEffect[];
  vfx: VfxId;
  motion: 'melee' | 'cast';
}

export type PassiveRule =
  | { type: 'openingShield'; hpPct: number; duration: number; scope: 'self' | 'front-row' }
  | { type: 'openingRage'; amount: number; scope: 'self' | 'team' }
  | { type: 'critRage'; amount: number }
  | { type: 'killRage'; amount: number }
  | { type: 'turnRage'; amount: number }
  | { type: 'turnHealLowest'; multiplier: number }
  | { type: 'turnRegen'; hpPct: number }
  | { type: 'lowHpAttack'; below: number; pct: number }
  | { type: 'dotAmp'; pct: number }
  | { type: 'debuffedBonus'; pct: number; statuses: StatusId[] }
  | { type: 'basicStatus'; status: 'silence' | 'bleed'; chance: number; duration: number; value?: number }
  | { type: 'whenHitStatus'; status: 'spdDown' | 'atkDown'; chance: number; duration: number; value: number }
  | { type: 'teamCrit'; amount: number };

export interface PassiveDef {
  name: string;
  description: string;
  rule: PassiveRule;
}

/** Dữ liệu gốc của một nhân vật, dùng chung cho tướng và kẻ địch. */
export interface HeroDef {
  id: string;
  name: string;
  title: string;
  description: string;
  faction: FactionId;
  role: RoleId;
  specialty: string;
  rarity: Rarity;
  baseStats: Stats;
  basic: SkillDef;
  skill: SkillDef;
  ultimate: SkillDef;
  passive: PassiveDef;
  immunities?: StatusId[];
  /** Tỷ lệ hiển thị trên chiến trường. */
  scale?: number;
}

/** Dữ liệu nhân vật thuộc về người chơi. */
export interface OwnedHero {
  heroId: string;
  level: number;
  stars: number;
}

export type FormationId = 'huyen-son' | 'luu-quang' | 'thanh-moc-tran';

export interface TeamModifiers {
  hpPct: number;
  atkPct: number;
  frontDefPct: number;
  spdPct: number;
  healPct: number;
}

export interface FormationDef {
  id: FormationId;
  name: string;
  effect: string;
  description: string;
  modifiers: Partial<TeamModifiers>;
}

/** Sáu ô: 0–2 là hàng trước, 3–5 là hàng sau. */
export type Slots = (string | null)[];

export interface FormationState {
  slots: Slots;
  formationId: FormationId;
}

export interface TeamMember {
  slot: number;
  heroId: string;
  level: number;
  stars: number;
}

export interface StageDef {
  id: string;
  number: number;
  name: string;
  description: string;
  enemies: TeamMember[];
  formationId?: FormationId;
  rewards: { gold: number; spiritStones: number };
  /** Lớp phủ màu để mỗi ải có không khí riêng. */
  tint: { color: number; alpha: number };
}
