import { isFrontRow } from '@/domain/rules/team';
import type { Side } from './engine/types';

export interface UnitPlacement {
  /** Vị trí bàn chân, tính bằng px trong khung trận. */
  x: number;
  y: number;
  height: number;
}

export interface BattleLayout {
  portrait: boolean;
  /** Đường chân trời của sàn đấu, để canh nền. */
  horizon: number;
  place(side: Side, slot: number, scale?: number): UnitPlacement;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Tọa độ dùng chung cho Phaser (nhân vật) và React (thanh HP), nên hai lớp luôn khớp nhau. */
export function getBattleLayout(width: number, height: number): BattleLayout {
  const portrait = width / height < 0.9;

  if (portrait) {
    const top = 168;
    const bottom = 214;
    const region = Math.max(240, height - top - bottom);
    const rows: Record<Side, [number, number]> = { enemy: [0.485, 0.24], player: [0.76, 1] };
    return {
      portrait,
      horizon: top + region * 0.1,
      place(side, slot, scale = 1) {
        const [front, back] = rows[side];
        return {
          x: width * (0.19 + (slot % 3) * 0.31),
          y: top + region * (isFrontRow(slot) ? front : back),
          height: Math.min(region * 0.212, width * 0.36) * scale,
        };
      },
    };
  }

  const top = clamp(height * 0.12, 58, 130);
  const bottom = clamp(height * 0.16, 96, 176);
  const region = height - top - bottom;
  // Giữ đội hình gọn ở màn siêu rộng thay vì kéo giãn theo chiều ngang.
  const span = Math.min(width, height * 2.05);
  return {
    portrait,
    horizon: top + region * 0.43,
    place(side, slot, scale = 1) {
      const lane = slot % 3;
      const front = isFrontRow(slot);
      const fromCenter = front ? 0.115 + lane * 0.03 : 0.292 + lane * 0.036;
      return {
        x: width / 2 + span * fromCenter * (side === 'player' ? -1 : 1),
        y: top + region * ((front ? 0.54 : 0.5) + lane * 0.225),
        height: region * (0.335 + lane * 0.02) * scale,
      };
    },
  };
}
