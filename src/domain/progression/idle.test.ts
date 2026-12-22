import { describe, expect, it } from 'vitest';
import { IDLE } from '@/data';
import { getIdleSnapshot, regenerateEnergy } from './idle';

describe('treo máy', () => {
  it('tích lũy theo thời gian và không vượt giới hạn', () => {
    const start = 1_000_000;
    const hour = getIdleSnapshot(0, start, start + 3_600_000);
    expect(hour.rewards.gold).toBe(IDLE.perHour(0).gold);
    const capped = getIdleSnapshot(0, start, start + 48 * 3_600_000);
    expect(capped.capped).toBe(true);
    expect(capped.rewards.gold).toBe(IDLE.perHour(0).gold * IDLE.capHours);
  });

  it('hồi năng lượng theo mốc thời gian', () => {
    const start = 0;
    expect(regenerateEnergy(100, start, start + 5 * 60_000).energy).toBe(100);
    expect(regenerateEnergy(100, start, start + 6 * 60_000).energy).toBe(101);
  });
});
