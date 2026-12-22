export type FactionId = 'ma' | 'tien' | 'nghich' | 'di';
export type RoleId = 'guardian' | 'striker' | 'mage' | 'support' | 'controller' | 'healer';
/** Phẩm chất tăng dần: Linh, Huyền, Thiên, Thánh. */
export type Rarity = 'linh' | 'huyen' | 'thien' | 'thanh';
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
  | 'freeze'
  | 'silence'
  | 'burn'
  | 'poison'
  | 'bleed'
  | 'shield'
  | 'taunt'
  | 'counter'
  | 'immune'
  | 'undying'
  | 'lifesteal'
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
  /** Mất lượt hành động. */
  skipsTurn?: boolean;
  modifies?: { stat: 'atk' | 'def' | 'spd'; sign: 1 | -1 };
}

/** Quy tắc tự chọn mục tiêu. Đòn "front" bị hàng trước và Khiêu khích chặn, các quy tắc khác thì không. */
export type TargetRule =
  | 'enemy-front'
  | 'enemy-back'
  | 'enemy-weakest'
  | 'enemy-strongest'
  | 'enemy-front-row'
  | 'enemy-back-row'
  | 'enemy-column'
  | 'enemy-all'
  | 'enemy-random'
  | 'ally-lowest'
  | 'ally-strongest'
  | 'ally-all'
  | 'self';

/** `source` là kẻ gây ra sự kiện kích hoạt nội tại, ví dụ kẻ vừa tấn công. */
export type EffectScope = 'targets' | 'self' | 'allies' | 'enemies' | 'lowest-ally' | 'front-allies' | 'source';

export type SkillEffect = { scope?: EffectScope } & (
  | {
      type: 'damage';
      multiplier: number;
      ignoreDef?: number;
      lifesteal?: number;
      execute?: { below: number; bonus: number };
    }
  | { type: 'heal'; multiplier: number }
  | { type: 'healPct'; hpPct: number }
  | { type: 'shield'; hpPct: number; duration: number }
  | {
      type: 'status';
      status: Exclude<StatusId, 'shield'>;
      chance: number;
      duration: number;
      /** Hệ số ATK với DoT và Phản kích, hoặc tỷ lệ với trạng thái chỉ số và Hút máu. */
      value?: number;
      stacks?: number;
    }
  | { type: 'cleanse'; count: number }
  | { type: 'dispel'; count: number }
  | { type: 'rage'; amount: number }
  | { type: 'detonate'; pct: number }
  /** Hồi sinh đồng đội đã gục, ưu tiên ATK cao. Không chọn mục tiêu từ `scope`. */
  | { type: 'revive'; hpPct: number; count: number }
);

export interface SkillDef {
  id: string;
  name: string;
  description: string;
  kind: 'basic' | 'ultimate';
  target: TargetRule;
  /** Số đòn cho mục tiêu ngẫu nhiên. */
  hits?: number;
  effects: SkillEffect[];
  vfx: VfxId;
  motion: 'melee' | 'cast';
}

export type PassiveTrigger =
  | 'battleStart'
  | 'turnStart'
  | 'basic'
  | 'ultimate'
  | 'crit'
  | 'damaged'
  | 'lowHp'
  | 'allyDeath'
  | 'kill'
  | 'death';

/** Tăng sát thương hoặc chỉ số thường trực, không cần kích hoạt. */
export type PassiveModifier =
  | { type: 'lowHpDamage'; below: number; pct: number }
  | { type: 'dotAmp'; pct: number }
  | { type: 'afflictedDamage'; pct: number; statuses: StatusId[] }
  | { type: 'damageReduction'; pct: number }
  | { type: 'teamCrit'; amount: number };

export interface PassiveDef {
  name: string;
  description: string;
  modifier?: PassiveModifier;
  trigger?: PassiveTrigger;
  chance?: number;
  /** Ngưỡng HP cho `lowHp`. */
  below?: number;
  /** Số lần kích hoạt tối đa trong một trận. */
  limit?: number;
  effects?: SkillEffect[];
}

/** Quy tắc tích Nộ, đọc từ dữ liệu của từng nhân vật. */
export interface RageRule {
  cost: number;
  start: number;
  onBasic: number;
  onHit: number;
  onKill: number;
}

/** Dữ liệu gốc của một nhân vật, dùng chung cho tu sĩ và kẻ địch. */
export interface HeroDef {
  id: string;
  name: string;
  title: string;
  story: string;
  faction: FactionId;
  role: RoleId;
  specialty: string;
  rarity: Rarity;
  baseStats: Stats;
  rage: RageRule;
  basic: SkillDef;
  ultimate: SkillDef;
  passives: PassiveDef[];
  immunities?: StatusId[];
  /** Tỷ lệ hiển thị trên chiến trường. */
  scale?: number;
}

/** Dữ liệu nhân vật thuộc về người chơi, tách khỏi dữ liệu gốc. */
export interface OwnedHero {
  heroId: string;
  level: number;
  stars: number;
}

export interface TeamModifiers {
  hpPct: number;
  atkPct: number;
  defPct: number;
  frontDefPct: number;
  spdPct: number;
  healPct: number;
  crit: number;
  res: number;
  /** Nộ cộng thêm đầu trận. */
  startRage: number;
}

export type FormationId = 'huyen-son' | 'luu-quang' | 'thanh-moc-tran';

export interface FormationDef {
  id: FormationId;
  name: string;
  effect: string;
  description: string;
  modifiers: Partial<TeamModifiers>;
}

export interface ResonanceTier {
  count: number;
  label: string;
  modifiers: Partial<TeamModifiers>;
}

/** Duyên phận: đủ các tu sĩ cùng ra trận thì những người đó nhận thêm chỉ số. */
export interface BondDef {
  id: string;
  name: string;
  heroes: string[];
  label: string;
  description: string;
  modifiers: Partial<Pick<TeamModifiers, 'hpPct' | 'atkPct' | 'defPct' | 'spdPct' | 'crit' | 'startRage'>>;
}

/** Sáu ô: 0–2 là hàng trước, 3–5 là hàng sau. */
export type Slots = (string | null)[];

/** Cách đội ưu tiên khi đòn đơn mục tiêu có nhiều lựa chọn. */
export type TacticId = 'balanced' | 'finish' | 'threat';

export interface FormationState {
  slots: Slots;
  formationId: FormationId;
  tactic: TacticId;
}

export interface TeamMember {
  slot: number;
  heroId: string;
  level: number;
  stars: number;
}

export interface Resources {
  gold: number;
  spiritStones: number;
  /** Tu Linh Đan: kinh nghiệm để tăng cấp tu sĩ. */
  essence: number;
}

export interface StageDef {
  id: string;
  /** Thứ tự trong toàn chiến dịch, bắt đầu từ 1. */
  number: number;
  /** Ví dụ "1-3". */
  code: string;
  chapterId: string;
  name: string;
  boss: boolean;
  enemies: TeamMember[];
  formationId?: FormationId;
  /** Nhận đủ ở lần thắng đầu, đánh lại nhận theo `REPLAY_SHARE`. */
  rewards: Pick<Resources, 'gold' | 'essence'>;
  /** Chỉ nhận ở lần thắng đầu tiên. */
  firstClear: { spiritStones: number; heroId?: string };
}

export interface ChapterDef {
  id: string;
  number: number;
  name: string;
  story: string;
  /** Lớp phủ màu để mỗi chương có không khí riêng. */
  tint: { color: number; alpha: number };
  stages: StageDef[];
}
