import { describe, expect, it } from 'vitest';
import { DEFAULT_SLOTS, RARITIES, STARTER_HEROES, getUnitDef } from '@/data';
import type { OwnedHero, Slots } from '@/domain/types';
import {
  buildTeam, getActiveBonds, getResonances, getTeamModifiers, getTeamPower, isFullTeam, placeHero, recommendTeam,
  removeHero, swapSlots, toTeamMembers,
} from './team';

const roster = (): OwnedHero[] =>
  STARTER_HEROES.map((heroId) => ({ heroId, level: 1, stars: RARITIES[getUnitDef(heroId).rarity].stars }));

const members = (slots: Slots) => toTeamMembers({ slots }, roster());

describe('đội hình', () => {
  it('không thể có một tướng ở hai ô: đặt lại sẽ đổi chỗ', () => {
    const next = placeHero(DEFAULT_SLOTS, 4, 'van-trach');
    expect(next[4]).toBe('van-trach');
    expect(next[1]).toBe('bach-mac');
    expect(new Set(next).size).toBe(6);
  });

  it('thay, loại và đổi vị trí', () => {
    expect(placeHero(DEFAULT_SLOTS, 0, 'mac-han')[0]).toBe('mac-han');
    const removed = removeHero(DEFAULT_SLOTS, 2);
    expect(removed[2]).toBeNull();
    expect(isFullTeam(removed)).toBe(false);
    expect(swapSlots(removed, 2, 5)[2]).toBe('diep-tinh-lam');
  });

  it('thay đổi đội hình cập nhật lực chiến', () => {
    const full = getTeamPower(members(DEFAULT_SLOTS));
    expect(getTeamPower(members(removeHero(DEFAULT_SLOTS, 0)))).toBeLessThan(full);
    expect(getTeamPower(members(placeHero(DEFAULT_SLOTS, 1, 'mac-han')))).not.toBe(full);
  });

  it('đề xuất đội hình trả về đủ sáu ô không trùng', () => {
    const slots = recommendTeam(roster(), 'huyen-son');
    expect(slots).toHaveLength(6);
    expect(new Set(slots.filter(Boolean)).size).toBe(slots.filter(Boolean).length);
  });
});

describe('cộng hưởng, duyên phận và trận pháp', () => {
  it('mốc cộng hưởng tính theo từng phe', () => {
    const tien = ['van-trach', 'ninh-vo-tran', 'ta-linh-nhi', 'to-mo-tuyet'];
    expect(getResonances(tien)[0]?.tiers.length).toBeGreaterThan(0);
    expect(getTeamModifiers(tien).hpPct).toBeGreaterThan(0);
  });

  it('duyên phận chỉ kích hoạt khi đủ người', () => {
    expect(getActiveBonds(['van-trach', 'ninh-vo-tran']).map((bond) => bond.id)).toContain('thien-khuyet');
    expect(getActiveBonds(['van-trach'])).toEqual([]);
  });

  it('trận pháp tác động đúng đối tượng', () => {
    const plain = buildTeam(members(DEFAULT_SLOTS));
    const mountain = buildTeam(members(DEFAULT_SLOTS), 'huyen-son');
    const light = buildTeam(members(DEFAULT_SLOTS), 'luu-quang');
    const wood = buildTeam(members(DEFAULT_SLOTS), 'thanh-moc-tran');
    expect(mountain[0]?.stats.def).toBeGreaterThan(plain[0]?.stats.def ?? 0);
    expect(mountain[3]?.stats.def).toBe(plain[3]?.stats.def);
    expect(light.every((unit, i) => unit.stats.spd > (plain[i]?.stats.spd ?? 0))).toBe(true);
    expect(wood[3]?.healBonus).toBeCloseTo(0.2);
  });
});
