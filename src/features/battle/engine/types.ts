import type { FormationId, SkillDef, Stats, StatusId, TacticId, TeamMember } from '@/domain/types';

export type Side = 'player' | 'enemy';

export interface ActiveStatus {
  id: StatusId;
  duration: number;
  stacks: number;
  /** DoT: sát thương mỗi tầng. Hộ thuẫn: lượng còn lại. Chỉ số: tỷ lệ thay đổi. */
  value: number;
  /** Vừa nhận trong chính lượt của mình, nên chưa trừ thời hạn ở cuối lượt này. */
  fresh: boolean;
}

export interface BattleUnit {
  uid: string;
  side: Side;
  slot: number;
  heroId: string;
  name: string;
  level: number;
  stats: Stats;
  healBonus: number;
  hp: number;
  rage: number;
  rageCost: number;
  alive: boolean;
  statuses: ActiveStatus[];
  /** Số lần mỗi nội tại đã kích hoạt trong trận. */
  passiveUses: Record<string, number>;
}

export interface BattleState {
  rng: number;
  round: number;
  units: BattleUnit[];
  /** Thứ tự hành động của vòng hiện tại. */
  order: string[];
  turnIndex: number;
  /** Nhân vật đang chờ hành động; null khi trận đã kết thúc. */
  activeUid: string | null;
  winner: Side | null;
  endReason: 'defeat' | 'timeout' | null;
  tactics: Record<Side, TacticId>;
}

export interface TeamConfig {
  members: TeamMember[];
  formationId?: FormationId;
  tactic?: TacticId;
}

export interface BattleConfig {
  seed: number;
  player: TeamConfig;
  enemy: TeamConfig;
}

export interface BattleAction {
  uid: string;
  skillId: string;
}

/** Trạng thái hiển thị của một nhân vật ngay sau sự kiện. */
export type UnitSnapshot = Pick<BattleUnit, 'uid' | 'hp' | 'rage' | 'alive' | 'statuses'>;

export type BattleEventBody =
  | { type: 'round'; round: number; order: string[] }
  | { type: 'turn'; uid: string }
  | { type: 'skip'; uid: string; status: StatusId }
  | {
      type: 'action';
      uid: string;
      skillName: string;
      kind: SkillDef['kind'];
      vfx: SkillDef['vfx'];
      motion: SkillDef['motion'];
      targets: string[];
    }
  | { type: 'passive'; uid: string; name: string }
  | {
      type: 'damage';
      target: string;
      source?: string;
      amount: number;
      absorbed: number;
      crit: boolean;
      /** Có giá trị khi là sát thương theo lượt. */
      status?: StatusId;
      immune?: boolean;
    }
  | { type: 'miss'; uid: string; target: string }
  | { type: 'heal'; target: string; amount: number }
  | { type: 'shield'; target: string; amount: number }
  | { type: 'status'; target: string; status: StatusId; stacks: number }
  | { type: 'resist'; target: string; status: StatusId; immune: boolean }
  | { type: 'statusEnd'; target: string; status: StatusId; reason: 'expired' | 'cleansed' | 'dispelled' | 'broken' }
  | { type: 'rage'; target: string; amount: number }
  | { type: 'death'; target: string }
  | { type: 'revive'; target: string; hp: number }
  | { type: 'end'; winner: Side; reason: 'defeat' | 'timeout' };

export type BattleEvent = BattleEventBody & { snapshots: UnitSnapshot[] };

export interface BattleStep {
  state: BattleState;
  events: BattleEvent[];
}
