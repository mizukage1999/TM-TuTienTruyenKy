import { ENERGY, IDLE } from '@/data';
import type { Resources } from '@/domain/types';

export interface IdleSnapshot {
  elapsedMs: number;
  capped: boolean;
  rewards: Resources;
}

const HOUR = 3_600_000;

/** Bản prototype dùng đồng hồ máy. Bản online phải tính từ máy chủ. */
export function getIdleSnapshot(cleared: number, startedAt: number, now: number): IdleSnapshot {
  const elapsedMs = Math.max(0, Math.min(now - startedAt, IDLE.capHours * HOUR));
  const hours = elapsedMs / HOUR;
  const rate = IDLE.perHour(cleared);
  return {
    elapsedMs,
    capped: now - startedAt >= IDLE.capHours * HOUR,
    rewards: {
      gold: Math.floor(rate.gold * hours),
      essence: Math.floor(rate.essence * hours),
      spiritStones: Math.floor(rate.spiritStones * hours),
    },
  };
}

export function getQuickIdleReward(cleared: number): Resources {
  const rate = IDLE.perHour(cleared);
  return {
    gold: rate.gold * IDLE.quickHours,
    essence: rate.essence * IDLE.quickHours,
    spiritStones: rate.spiritStones * IDLE.quickHours,
  };
}

export function regenerateEnergy(energy: number, updatedAt: number, now: number): { energy: number; updatedAt: number } {
  if (energy >= ENERGY.max) return { energy: ENERGY.max, updatedAt: now };
  const gained = Math.floor((now - updatedAt) / (ENERGY.minutesPerPoint * 60_000));
  if (gained <= 0) return { energy, updatedAt };
  const next = Math.min(ENERGY.max, energy + gained);
  return { energy: next, updatedAt: updatedAt + gained * ENERGY.minutesPerPoint * 60_000 };
}
