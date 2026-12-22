import { describe, expect, it } from 'vitest';
import { DEFAULT_SLOTS, RARITIES, STAGES, STARTER_HEROES, getUnitDef } from '@/data';
import { toTeamMembers } from '@/domain/rules/team';
import type { OwnedHero, StatusId, TeamMember } from '@/domain/types';
import { chooseAction } from './ai';
import {
  BattleRuleError,
  MAX_ROUNDS,
  calculateDamage,
  createBattle,
  getTurnOrder,
  getUnit,
  performAction,
} from './engine';
import { getCandidateTargets } from './targeting';
import type { ActiveStatus, BattleEvent, BattleState, BattleUnit } from './types';

const member = (slot: number, heroId: string): TeamMember => ({ slot, heroId, level: 10, stars: 1 });

function battle(player: string[], enemy: string[], seed = 7): BattleState {
  return createBattle({
    seed,
    player: { members: player.map((id, slot) => member(slot, id)) },
    enemy: { members: enemy.map((id, slot) => member(slot, id)) },
  }).state;
}

function deterministic(state: BattleState): BattleState {
  for (const unit of state.units) Object.assign(unit.stats, { acc: 2, eva: 0, res: 0, crit: 0 });
  return state;
}

const status = (id: StatusId, over: Partial<ActiveStatus> = {}): ActiveStatus => ({
  id, duration: 2, stacks: 1, value: 0, fresh: false, ...over,
});

const active = (state: BattleState): BattleUnit => getUnit(state, state.activeUid ?? '');
const act = (state: BattleState, skill: 'basic' | 'ultimate' = 'basic') =>
  performAction(state, { uid: active(state).uid, skillId: getUnitDef(active(state).heroId)[skill].id });
const ofType = <T extends BattleEvent['type']>(events: BattleEvent[], type: T) =>
  events.filter((event): event is Extract<BattleEvent, { type: T }> => event.type === type);

const starterRoster = (): OwnedHero[] =>
  STARTER_HEROES.map((heroId) => ({ heroId, level: 1, stars: RARITIES[getUnitDef(heroId).rarity].stars }));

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

  it('nhân vật chết không được thực hiện lượt', () => {
    const state = deterministic(battle(['mac-han'], ['lang-yeu', 'thach-linh']));
    getUnit(state, 'enemy-0').hp = 1;
    const { events } = act(state);
    expect(ofType(events, 'death').map((event) => event.target)).toContain('enemy-0');
    expect(ofType(events, 'turn').map((event) => event.uid)).not.toContain('enemy-0');
  });
});

describe('trạng thái', () => {
  it('nhân vật bị choáng bỏ lượt nhưng vẫn tiêu hao thời hạn', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh', 'lang-yeu']));
    getUnit(state, 'enemy-1').statuses.push(status('stun', { duration: 1 }));
    const { state: next, events } = act(state);
    expect(ofType(events, 'skip').map((event) => event.uid)).toEqual(['enemy-1']);
    expect(getUnit(next, 'enemy-1').statuses).toEqual([]);
    expect(next.activeUid).toBe('enemy-0');
  });

  it('nhân vật bị câm lặng không dùng được kỹ năng Nộ nhưng vẫn đánh thường được', () => {
    const state = battle(['mac-han'], ['thach-linh']);
    const actor = active(state);
    actor.rage = actor.rageCost;
    actor.statuses.push(status('silence'));
    expect(() => act(state, 'ultimate')).toThrow(BattleRuleError);
    expect(() => act(state)).not.toThrow();
  });

  it('độc và thiêu đốt gây sát thương đầu lượt, tính theo tầng', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    getUnit(state, 'enemy-0').statuses.push(status('poison', { value: 20, stacks: 3 }), status('burn', { value: 50 }));
    const ticks = ofType(act(state).events, 'damage').filter((event) => event.status);
    expect(ticks.map((event) => [event.status, event.amount])).toEqual([['poison', 60], ['burn', 50]]);
  });

  it('thời hạn giảm đúng một ở cuối lượt của mục tiêu', () => {
    let state = deterministic(battle(['mac-han'], ['thach-linh']));
    getUnit(state, 'enemy-0').statuses.push(status('defDown', { value: 0.2, duration: 2 }));
    state = act(state).state;
    expect(getUnit(state, 'enemy-0').statuses.find((item) => item.id === 'defDown')?.duration).toBe(2);
    state = act(state).state;
    expect(getUnit(state, 'enemy-0').statuses.find((item) => item.id === 'defDown')?.duration).toBe(1);
  });

  it('làm sạch chỉ xóa debuff, giữ lại buff', () => {
    const state = battle(['ta-linh-nhi'], ['thach-linh']);
    const healer = getUnit(state, 'player-0');
    healer.rage = healer.rageCost;
    healer.statuses.push(status('atkUp', { value: 0.2 }), status('atkDown', { value: 0.2 }));
    const { events } = act(state, 'ultimate');
    const cleansed = ofType(events, 'statusEnd').filter((event) => event.reason === 'cleansed');
    expect(cleansed.map((event) => event.status)).toEqual(['atkDown']);
  });

  it('Ma Tôn miễn nhiễm choáng', () => {
    const state = deterministic(battle(['tan-vo-nguyet'], ['ma-ton']));
    active(state).rage = active(state).rageCost;
    const { events } = act(state, 'ultimate');
    expect(ofType(events, 'resist').some((event) => event.immune && event.status === 'stun')).toBe(true);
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
    const hit = ofType(act(state).events, 'damage').find((event) => !event.status);
    expect(hit?.amount).toBeGreaterThan(1);
    expect(hit?.snapshots[0]?.hp).toBe(before - (hit?.amount ?? 0));
  });

  it('hộ thuẫn hấp thụ trước HP', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    const target = getUnit(state, 'enemy-0');
    target.statuses.push(status('shield', { value: 50 }));
    const hit = ofType(act(state).events, 'damage').find((event) => !event.status);
    expect(hit?.absorbed).toBe(50);
    expect(hit?.snapshots[0]?.hp).toBe(target.hp - ((hit?.amount ?? 0) - 50));
  });

  it('chí mạng nhân đúng sát thương chí mạng', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    const normal = ofType(act(state).events, 'damage').find((event) => !event.status);
    active(state).stats.crit = 1;
    const crit = ofType(act(state).events, 'damage').find((event) => !event.status);
    expect(crit?.crit).toBe(true);
    expect((crit?.amount ?? 0) / (normal?.amount ?? 1)).toBeCloseTo(active(state).stats.critDmg, 1);
  });

  it('trị liệu không vượt quá HP tối đa', () => {
    const state = battle(['ta-linh-nhi'], ['thach-linh']);
    const healer = getUnit(state, 'player-0');
    healer.rage = healer.rageCost;
    healer.hp = healer.stats.hp - 5;
    const healed = ofType(act(state, 'ultimate').events, 'heal').find((event) => event.target === 'player-0');
    expect(healed?.amount).toBe(5);
    expect(healed?.snapshots[0]?.hp).toBe(healer.stats.hp);
  });
});

describe('Nộ', () => {
  it('đánh thường và nhận đòn cộng Nộ theo dữ liệu nhân vật', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    const actor = active(state);
    const before = actor.rage;
    const targetBefore = getUnit(state, 'enemy-0').rage;
    const { state: next } = act(state);
    expect(getUnit(next, 'player-0').rage).toBe(Math.min(actor.rageCost, before + getUnitDef('mac-han').rage.onBasic));
    expect(getUnit(next, 'enemy-0').rage).toBe(Math.min(getUnit(next, 'enemy-0').rageCost, targetBefore + getUnitDef('thach-linh').rage.onHit));
  });

  it('kỹ năng Nộ tiêu hao đúng lượng Nộ và không dùng được khi thiếu', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    const actor = active(state);
    actor.rage = actor.rageCost - 1;
    expect(() => act(state, 'ultimate')).toThrow(/thiếu 1 Nộ/);
    actor.rage = actor.rageCost;
    const [used] = ofType(act(state, 'ultimate').events, 'action');
    expect(used?.snapshots[0]?.rage).toBe(0);
  });

  it('không vượt quá mức Nộ tối đa của nhân vật', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    const actor = active(state);
    actor.rage = actor.rageCost - 5;
    expect(getUnit(act(state).state, 'player-0').rage).toBe(actor.rageCost);
  });
});

describe('mục tiêu', () => {
  const six = ['thach-linh', 'lang-yeu', 'lang-yeu', 'hoa-ho', 'hoa-linh', 'xa-co'];

  it('hàng trước che hàng sau, hạ hết hàng trước thì hàng sau bị lộ', () => {
    const state = battle(['mac-han'], six);
    const basic = getUnitDef(active(state).heroId).basic;
    expect(getCandidateTargets(state, active(state), basic).map((unit) => unit.slot)).toEqual([0, 1, 2]);
    for (const slot of [0, 1, 2]) getUnit(state, `enemy-${slot}`).alive = false;
    expect(getCandidateTargets(state, active(state), basic).map((unit) => unit.slot)).toEqual([3, 4, 5]);
  });

  it('kỹ năng hàng sau đánh được hàng sau', () => {
    const state = battle(['phong-duc'], six);
    expect(getCandidateTargets(state, active(state), getUnitDef('phong-duc').basic).map((unit) => unit.slot)).toEqual([3, 4, 5]);
  });

  it('khiêu khích ép đòn đơn thông thường', () => {
    const state = battle(['mac-han'], six);
    getUnit(state, 'enemy-0').statuses.push(status('taunt'));
    expect(getCandidateTargets(state, active(state), getUnitDef('mac-han').basic).map((unit) => unit.uid)).toEqual(['enemy-0']);
  });
});

describe('kết thúc và tính tái lập', () => {
  it('hạ kẻ địch cuối cùng thì người chơi thắng', () => {
    const state = deterministic(battle(['mac-han'], ['thach-linh']));
    getUnit(state, 'enemy-0').hp = 1;
    const next = act(state).state;
    expect(next).toMatchObject({ winner: 'player', endReason: 'defeat', activeUid: null });
  });

  it('cả đội người chơi bị hạ thì thua', () => {
    const state = deterministic(battle(['mac-han'], ['lang-yeu']));
    getUnit(state, 'player-0').hp = 1;
    getUnit(state, 'player-0').statuses = [];
    let current = state;
    while (!current.winner) current = act(current).state;
    expect(current).toMatchObject({ winner: 'enemy', endReason: 'defeat' });
  });

  it('không sửa state đầu vào', () => {
    const state = battle(['mac-han'], ['thach-linh']);
    const copy = structuredClone(state);
    act(state);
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
  it('dùng kỹ năng Nộ khi đủ Nộ', () => {
    const state = battle(['ninh-vo-tran'], ['thach-linh', 'thach-linh', 'thach-linh', 'hoa-linh']);
    active(state).rage = active(state).rageCost;
    expect(chooseAction(state).skillId).toBe('ninh-vo-tran-ultimate');
  });

  it('đánh thường khi chưa đủ Nộ', () => {
    const state = battle(['mac-han'], ['lang-yeu']);
    active(state).rage = 0;
    expect(chooseAction(state).skillId).toBe('mac-han-basic');
  });
});

describe('cân bằng', () => {
  it('trận luôn kết thúc và ải đầu thắng được với đội khởi đầu', () => {
    const stage = STAGES[0];
    if (!stage) throw new Error('Thiếu ải');
    let wins = 0;
    for (let seed = 1; seed <= 20; seed++) {
      let state = createBattle({
        seed: seed * 7919,
        player: { members: toTeamMembers({ slots: DEFAULT_SLOTS }, starterRoster()), formationId: 'huyen-son' },
        enemy: { members: stage.enemies, formationId: stage.formationId },
      }).state;
      while (!state.winner) state = performAction(state, chooseAction(state)).state;
      expect(state.round).toBeLessThanOrEqual(MAX_ROUNDS);
      if (state.winner === 'player') wins += 1;
    }
    expect(wins).toBeGreaterThanOrEqual(16);
  });
});
