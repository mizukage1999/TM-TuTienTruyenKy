import { describe, expect, it } from 'vitest';
import { DEFAULT_SLOTS, STARTER_HEROES } from '@/data';
import type { FormationId, Slots } from '@/domain/types';
import { buildTeam, getResonances, getTeamModifiers, getTeamPower, isFullTeam, placeHero, removeHero, swapSlots, toTeamMembers } from './team';

const members = (slots: Slots, formationId: FormationId = 'huyen-son') =>
  toTeamMembers({ slots, formationId }, STARTER_HEROES);

describe('đội hình', () => {
  it('không thể có một tướng ở hai ô: đặt lại sẽ đổi chỗ', () => {
    const next = placeHero(DEFAULT_SLOTS, 4, 'van-trach');
    expect(next[4]).toBe('van-trach');
    expect(next[0]).toBe('lac-tinh-ha');
    expect(new Set(next).size).toBe(6);
  });

  it('thay, loại và đổi vị trí', () => {
    expect(placeHero(DEFAULT_SLOTS, 0, 'mac-han')[0]).toBe('mac-han');
    const removed = removeHero(DEFAULT_SLOTS, 2);
    expect(removed[2]).toBeNull();
    expect(isFullTeam(removed)).toBe(false);
    expect(swapSlots(removed, 2, 5)[2]).toBe('tan-vo-nguyet');
  });

  it('thay đổi đội hình cập nhật lực chiến', () => {
    const full = getTeamPower(members(DEFAULT_SLOTS));
    expect(getTeamPower(members(removeHero(DEFAULT_SLOTS, 0)))).toBeLessThan(full);
    expect(getTeamPower(members(placeHero(DEFAULT_SLOTS, 1, 'bach-mac')))).not.toBe(full);
  });
});

describe('cộng hưởng và trận pháp', () => {
  it('mốc 2 và 4 cộng dồn trong một phe', () => {
    const wood = ['ta-linh-nhi', 'co-thanh-y', 'to-mo-tuyet', 'hoa-linh'];
    expect(getTeamModifiers(wood)).toMatchObject({ hpPct: 0.03, atkPct: 0.05 });
  });

  it('các phe khác nhau cộng dồn', () => {
    const ids = ['van-trach', 'ninh-vo-tran', 'mac-han', 'huyen-da', 'bach-mac', 'lac-tinh-ha'];
    expect(getResonances(ids)).toHaveLength(3);
    expect(getTeamModifiers(ids).hpPct).toBeCloseTo(0.09);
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
