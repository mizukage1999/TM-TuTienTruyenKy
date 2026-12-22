import { describe, expect, it } from 'vitest';
import { DEFAULT_SLOTS, STAGES, STARTER_HEROES, getUnitDef } from '@/data';
import { toTeamMembers } from '@/domain/rules/team';
import type { StatusId, TeamMember } from '@/domain/types';
import { chooseAction } from './ai';
import {
  BattleRuleError,
  MAX_ROUNDS,
  calculateDamage,
  createBattle,
  getShield,
  getTurnOrder,
  getUnit,
  performAction,
} from './engine';
import { getSelectableTargets } from './targeting';
import type { ActiveStatus, BattleEvent, BattleState, BattleUnit } from './types';

const member = (slot: number, heroId: string): TeamMember => ({ slot, heroId, level: 10, stars: 1 });

function battle(player: string[], enemy: string[], seed = 7): BattleState {
  return createBattle({
    seed,
    player: { members: player.map((id, slot) => member(slot, id)) },
    enemy: { members: enemy.map((id, slot) => member(slot, id)) },
  }).state;
}

/** Loại bỏ né tránh, kháng và chí mạng để kiểm tra đúng một quy tắc. */
function deterministic(state: BattleState): BattleState {
  for (const unit of state.units) Object.assign(unit.stats, { acc: 2, eva: 0, res: 0, crit: 0 });
  return state;
}

const status = (id: StatusId, over: Partial<ActiveStatus> = {}): ActiveStatus => ({
  id, duration: 2, stacks: 1, value: 0, fresh: false, ...over,
});

const active = (state: BattleState): BattleUnit => getUnit(state, state.activeUid ?? '');
const basic = (state: BattleState, targetUid?: string) =>
  performAction(state, { uid: active(state).uid, skillId: getUnitDef(active(state).heroId).basic.id, targetUid });
const ofType = <T extends BattleEvent['type']>(events: BattleEvent[], type: T) =>
  events.filter((event): event is Extract<BattleEvent, { type: T }> => event.type === type);

describe('thứ tự lượt', () => {
  it('nhân vật có tốc độ cao đi trước', () => {
    const state = battle(['van-trach', 'mac-han'], ['thach-linh']);
    expect(state.activeUid).toBe('player-1');
    const speeds = state.order.map((uid) => getUnit(state, uid).stats.spd);
    expect(speeds).toEqual([...speeds].sort((a, b) => b - a));
  });

  it('bằng tốc độ thì người chơi trước, rồi ô nhỏ trước', () => {
    const state = battle(['lang-yeu', 'lang-yeu'], ['lang-yeu', 'lang-yeu']);
    expect(getTurnOrder(state.units)).toEqual(['player-0', 'player-1', 'enemy-0', 'enemy-1']);
  });

  it('tăng tốc giữa vòng không đảo thứ tự vòng hiện tại', () => {
    const state = battle(['co-thanh-y', 'van-trach'], ['lang-yeu']);
    const next = performAction(state, { uid: 'player-0', skillId: 'co-thanh-y-skill' }).state;
    expect(next.round).toBe(1);
    expect(next.order).toEqual(state.order);
  });

  it('nhân vật chết không được thực hiện lượt', () => {
    const state = deterministic(battle(['mac-han'], ['lang-yeu', 'thach-linh']));
    getUnit(state, 'enemy-0').hp = 1;
    const { events } = basic(state, 'enemy-0');
    expect(ofType(events, 'death').map((event) => event.target)).toContain('enemy-0');
    expect(ofType(events, 'turn').map((event) => event.uid)).not.toContain('enemy-0');
  });
});

describe('trạng thái', () => {
  it('nhân vật bị choáng bỏ lượt nhưng vẫn tiêu hao thời hạn', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh', 'lang-yeu']));
    getUnit(state, 'enemy-1').statuses.push(status('stun', { duration: 1 }));
    const { state: next, events } = basic(state);
    expect(ofType(events, 'skip').map((event) => event.uid)).toEqual(['enemy-1']);
    expect(getUnit(next, 'enemy-1').statuses).toEqual([]);
    expect(next.activeUid).toBe('enemy-0');
  });

  it('nhân vật bị câm lặng không dùng được Tuyệt Kỹ nhưng vẫn đánh thường được', () => {
    const state = battle(['mac-han'], ['thach-linh']);
    const actor = active(state);
    actor.rage = 100;
    actor.statuses.push(status('silence'));
    expect(() => performAction(state, { uid: actor.uid, skillId: 'mac-han-ult' })).toThrow(BattleRuleError);
    expect(() => basic(state)).not.toThrow();
  });

  it('độc và thiêu đốt gây sát thương đầu lượt, tính theo tầng', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    const target = getUnit(state, 'enemy-0');
    target.statuses.push(status('poison', { value: 20, stacks: 3 }), status('burn', { value: 50 }));
    const ticks = ofType(basic(state).events, 'damage').filter((event) => event.status);
    expect(ticks.map((event) => [event.status, event.amount])).toEqual([['poison', 60], ['burn', 50]]);
  });

  it('thời hạn giảm đúng một ở cuối lượt của mục tiêu', () => {
    let state = deterministic(battle(['mac-han'], ['thach-linh']));
    getUnit(state, 'enemy-0').statuses.push(status('defDown', { value: 0.2, duration: 2 }));
    state = basic(state).state;
    expect(getUnit(state, 'enemy-0').statuses[0]?.duration).toBe(2);
    state = basic(state).state;
    expect(getUnit(state, 'enemy-0').statuses[0]?.duration).toBe(1);
  });

  it('buff tự nhận trong lượt của mình không mất thời hạn ngay lượt đó', () => {
    const state = battle(['van-trach'], ['thach-linh']);
    const next = performAction(state, { uid: 'player-0', skillId: 'van-trach-skill' }).state;
    expect(getUnit(next, 'player-0').statuses.find((s) => s.id === 'defUp')?.duration).toBe(2);
  });

  it('làm sạch chỉ xóa debuff, giữ lại buff', () => {
    const state = battle(['ta-linh-nhi'], ['thach-linh']);
    const healer = getUnit(state, 'player-0');
    healer.hp = 100;
    healer.statuses.push(status('atkUp', { value: 0.2 }), status('atkDown', { value: 0.2 }));
    const { events } = performAction(state, { uid: 'player-0', skillId: 'ta-linh-nhi-skill' });
    const cleansed = ofType(events, 'statusEnd').filter((event) => event.reason === 'cleansed');
    expect(cleansed.map((event) => event.status)).toEqual(['atkDown']);
  });

  it('Ma Tôn miễn nhiễm choáng', () => {
    const state = deterministic(battle(['tan-vo-nguyet'], ['ma-ton']));
    active(state).rage = 100;
    const { events } = performAction(state, { uid: 'player-0', skillId: 'tan-vo-nguyet-ult' });
    expect(ofType(events, 'resist')[0]?.immune).toBe(true);
  });
});

describe('sát thương và hồi phục', () => {
  it('tính đúng công thức và tối thiểu là 1', () => {
    const input = { atk: 500, multiplier: 1.5, def: 500, randomFactor: 1, critMultiplier: 1, modifier: 1 };
    expect(calculateDamage(input)).toBe(500);
    expect(calculateDamage({ ...input, critMultiplier: 1.5 })).toBe(750);
    expect(calculateDamage({ ...input, atk: 0 })).toBe(1);
  });

  it('đòn đánh trừ HP đúng bằng sát thương trong sự kiện', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    const before = getUnit(state, 'enemy-0').hp;
    const [hit] = ofType(basic(state).events, 'damage');
    expect(hit?.amount).toBeGreaterThan(1);
    expect(hit?.snapshots[0]?.hp).toBe(before - (hit?.amount ?? 0));
  });

  it('hộ thuẫn hấp thụ trước HP', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    const target = getUnit(state, 'enemy-0');
    target.statuses.push(status('shield', { value: 50 }));
    const [hit] = ofType(basic(state).events, 'damage');
    expect(hit?.absorbed).toBe(50);
    expect(hit?.snapshots[0]?.hp).toBe(target.hp - ((hit?.amount ?? 0) - 50));

    target.statuses = [status('shield', { value: 99999 })];
    const [blocked] = ofType(basic(state).events, 'damage');
    expect(blocked?.snapshots[0]?.hp).toBe(target.hp);
    expect(getShield(blocked?.snapshots[0] ?? target)).toBe(99999 - (blocked?.amount ?? 0));
  });

  it('chí mạng nhân đúng sát thương chí mạng', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    const normal = ofType(basic(state).events, 'damage')[0];
    active(state).stats.crit = 1;
    const crit = ofType(basic(state).events, 'damage')[0];
    expect(crit?.crit).toBe(true);
    expect((crit?.amount ?? 0) / (normal?.amount ?? 1)).toBeCloseTo(active(state).stats.critDmg, 1);
  });

  it('trị liệu không vượt quá HP tối đa', () => {
    const state = battle(['ta-linh-nhi'], ['thach-linh']);
    const healer = getUnit(state, 'player-0');
    healer.hp = healer.stats.hp - 5;
    const [healed] = ofType(performAction(state, { uid: 'player-0', skillId: 'ta-linh-nhi-skill' }).events, 'heal');
    expect(healed?.amount).toBe(5);
    expect(healed?.snapshots[0]?.hp).toBe(healer.stats.hp);
  });
});

describe('Nộ', () => {
  it('đánh thường +25, nhận đòn +10', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    const { state: next } = basic(state);
    expect(getUnit(next, 'player-0').rage).toBe(25);
    expect(getUnit(next, 'enemy-0').rage).toBe(10);
  });

  it('Tuyệt Kỹ tiêu hao đúng 100 và không dùng được khi thiếu Nộ', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    const action = { uid: 'player-0', skillId: 'mac-han-ult', targetUid: 'enemy-0' };
    active(state).rage = 99;
    expect(() => performAction(state, action)).toThrow(/thiếu 1 Nộ/);
    active(state).rage = 100;
    const [used] = ofType(performAction(state, action).events, 'action');
    expect(used?.snapshots[0]?.rage).toBe(0);
  });

  it('không vượt quá 100', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    active(state).rage = 90;
    expect(getUnit(basic(state).state, 'player-0').rage).toBe(100);
  });
});

describe('mục tiêu', () => {
  const six = ['thach-linh', 'lang-yeu', 'lang-yeu', 'hoa-ho', 'hoa-linh', 'xa-co'];
  const selectable = (state: BattleState, skill: 'basic' | 'skill' | 'ultimate') =>
    getSelectableTargets(state, active(state), getUnitDef(active(state).heroId)[skill]).map((unit) => unit.slot);

  it('hàng trước che hàng sau, hạ hết hàng trước thì hàng sau bị lộ', () => {
    const state = battle(['mac-han'], six);
    expect(selectable(state, 'basic')).toEqual([0, 1, 2]);
    for (const slot of [0, 1, 2]) getUnit(state, `enemy-${slot}`).alive = false;
    expect(selectable(state, 'basic')).toEqual([3, 4, 5]);
  });

  it('kỹ năng vượt tuyến đánh được hàng sau', () => {
    expect(selectable(battle(['mac-han'], six), 'skill')).toEqual([3, 4, 5]);
  });

  it('khiêu khích ép đòn đơn thông thường, không ép kỹ năng xuyên tuyến', () => {
    const state = battle(['mac-han'], six);
    getUnit(state, 'enemy-0').statuses.push(status('taunt'));
    expect(selectable(state, 'basic')).toEqual([0]);
    expect(selectable(state, 'ultimate')).toHaveLength(6);
  });

  it('từ chối mục tiêu không hợp lệ', () => {
    expect(() => basic(battle(['mac-han'], six), 'enemy-4')).toThrow('Mục tiêu không hợp lệ');
  });
});

describe('kết thúc và tính tái lập', () => {
  it('hạ kẻ địch cuối cùng thì người chơi thắng', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    getUnit(state, 'enemy-0').hp = 1;
    const next = basic(state).state;
    expect(next).toMatchObject({ winner: 'player', endReason: 'defeat', activeUid: null });
    expect(() => performAction(next, { uid: 'player-0', skillId: 'mac-han-basic' })).toThrow();
  });

  it('cả đội người chơi bị hạ thì thua', () => {
    const state = deterministic(battle(['van-trach'], ['lang-yeu']));
    getUnit(state, 'player-0').hp = 1;
    getUnit(state, 'player-0').statuses = [];
    expect(basic(state).state.winner).toBe('enemy');
  });

  it('không sửa state đầu vào', () => {
    const state = battle(['mac-han'], ['thach-linh']);
    const copy = structuredClone(state);
    basic(state);
    expect(state).toEqual(copy);
  });

  it('cùng seed cho cùng diễn biến', () => {
    const run = () => {
      let state = battle(DEFAULT_SLOTS, ['lang-yeu', 'thach-linh', 'lang-yeu', 'hoa-ho', 'hoa-linh', 'xa-co'], 99);
      while (!state.winner) state = performAction(state, chooseAction(state)).state;
      return state;
    };
    expect(run()).toEqual(run());
  });
});

describe('AI', () => {
  it('kết liễu mục tiêu sắp chết', () => {
    const state = battle(['mac-han'], ['lang-yeu', 'lang-yeu', 'lang-yeu']);
    getUnit(state, 'enemy-2').hp = 20;
    expect(chooseAction(state).targetUid).toBe('enemy-2');
  });

  it('hồi máu khi đồng minh nguy kịch', () => {
    const state = battle(['ta-linh-nhi', 'van-trach'], ['thach-linh']);
    getUnit(state, 'player-1').hp = 100;
    expect(chooseAction(state).skillId).toBe('ta-linh-nhi-skill');
  });

  it('dùng Tuyệt Kỹ diện rộng khi có nhiều mục tiêu', () => {
    const state = battle(['ninh-vo-tran'], ['thach-linh', 'thach-linh', 'thach-linh', 'hoa-linh']);
    active(state).rage = 100;
    expect(chooseAction(state).skillId).toBe('ninh-vo-tran-ult');
  });
});

describe('cân bằng', () => {
  const simulate = (stageIndex: number, slots: (string | null)[], runs = 60) => {
    const stage = STAGES[stageIndex];
    if (!stage) throw new Error('Thiếu ải');
    let wins = 0;
    let rounds = 0;
    for (let seed = 1; seed <= runs; seed++) {
      let state = createBattle({
        seed: seed * 7919,
        player: { members: toTeamMembers({ slots, formationId: 'huyen-son' }, STARTER_HEROES), formationId: 'huyen-son' },
        enemy: { members: stage.enemies, formationId: stage.formationId },
      }).state;
      while (!state.winner) state = performAction(state, chooseAction(state)).state;
      expect(state.round).toBeLessThanOrEqual(MAX_ROUNDS);
      if (state.winner === 'player') wins += 1;
      rounds += state.round;
    }
    return { winRate: wins / runs, rounds: rounds / runs };
  };

  it('trận luôn kết thúc, ải 1 thắng chắc và độ khó tăng dần', () => {
    const results = STAGES.map((_, index) => simulate(index, DEFAULT_SLOTS));
    console.info('Mô phỏng đội mặc định:', results);
    expect(results[0]?.winRate).toBeGreaterThanOrEqual(0.95);
    expect(results[2]?.winRate).toBeGreaterThan(0.2);
    expect(results[2]?.winRate).toBeLessThanOrEqual(results[1]?.winRate ?? 0);
    expect(results[2]?.rounds).toBeGreaterThan(results[0]?.rounds ?? 0);
  });
});
