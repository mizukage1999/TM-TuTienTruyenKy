import { BONDS, FORMATIONS, getUnitDef, resonanceOf } from '@/data';
import type {
  BondDef, FactionId, FormationId, FormationState, OwnedHero, ResonanceTier, Slots, Stats, TeamMember, TeamModifiers,
} from '@/domain/types';

export const TEAM_SIZE = 6;
export const isFrontRow = (slot: number): boolean => slot < 3;

const NO_MODIFIERS: TeamModifiers = {
  hpPct: 0, atkPct: 0, defPct: 0, frontDefPct: 0, spdPct: 0, healPct: 0, crit: 0, res: 0, startRage: 0,
};

function addModifiers(total: TeamModifiers, extra: Partial<TeamModifiers>): TeamModifiers {
  const next = { ...total };
  for (const key of Object.keys(extra) as (keyof TeamModifiers)[]) next[key] += extra[key] ?? 0;
  return next;
}

export function growStats(base: Stats, level: number, stars: number): Stats {
  const factor = (1 + 0.05 * (level - 1)) * (1 + 0.04 * (stars - 1));
  return {
    ...base,
    hp: Math.round(base.hp * factor),
    atk: Math.round(base.atk * factor),
    def: Math.round(base.def * factor),
  };
}

export interface ActiveResonance {
  faction: FactionId;
  count: number;
  tiers: ResonanceTier[];
}

export function getResonances(heroIds: string[]): ActiveResonance[] {
  const counts = new Map<FactionId, number>();
  for (const id of heroIds) {
    const { faction } = getUnitDef(id);
    counts.set(faction, (counts.get(faction) ?? 0) + 1);
  }
  return [...counts]
    .map(([faction, count]) => ({ faction, count, tiers: resonanceOf(faction).filter((tier) => count >= tier.count) }))
    .sort((a, b) => b.count - a.count);
}

/** Các duyên phận đã đủ người trong đội. */
export const getActiveBonds = (heroIds: string[]): BondDef[] =>
  BONDS.filter((bond) => bond.heroes.every((id) => heroIds.includes(id)));

/** Hiệu lực chung của cả đội: cộng hưởng, trận pháp và nội tại toàn đội. Duyên phận tính riêng từng người. */
export function getTeamModifiers(heroIds: string[], formationId?: FormationId): TeamModifiers {
  let total = NO_MODIFIERS;
  for (const { tiers } of getResonances(heroIds)) for (const tier of tiers) total = addModifiers(total, tier.modifiers);
  if (formationId) total = addModifiers(total, FORMATIONS[formationId].modifiers);
  for (const id of heroIds) {
    for (const { modifier } of getUnitDef(id).passives) {
      if (modifier?.type === 'teamCrit') total = addModifiers(total, { crit: modifier.amount });
    }
  }
  return total;
}

export interface BuiltMember extends TeamMember {
  stats: Stats;
  healBonus: number;
  startRage: number;
  power: number;
}

export function getPower(stats: Stats): number {
  return Math.round(
    stats.hp * 0.9 +
      stats.atk * 6 +
      stats.def * 5 +
      stats.spd * 12 +
      stats.crit * 2500 +
      (stats.critDmg - 1) * 1200 +
      stats.eva * 2000 +
      stats.res * 1200,
  );
}

/** Nguồn duy nhất tính chỉ số vào trận, dùng chung cho Battle Engine và màn đội hình. */
export function buildTeam(members: TeamMember[], formationId?: FormationId): BuiltMember[] {
  const ids = members.map((member) => member.heroId);
  const teamMods = getTeamModifiers(ids, formationId);
  const bonds = getActiveBonds(ids);

  return members.map((member) => {
    const mods = bonds.filter((bond) => bond.heroes.includes(member.heroId)).reduce((sum, bond) => addModifiers(sum, bond.modifiers), teamMods);
    const def = getUnitDef(member.heroId);
    const grown = growStats(def.baseStats, member.level, member.stars);
    const stats: Stats = {
      ...grown,
      hp: Math.round(grown.hp * (1 + mods.hpPct)),
      atk: Math.round(grown.atk * (1 + mods.atkPct)),
      def: Math.round(grown.def * (1 + mods.defPct + (isFrontRow(member.slot) ? mods.frontDefPct : 0))),
      spd: Math.round(grown.spd * (1 + mods.spdPct)),
      crit: grown.crit + mods.crit,
      res: grown.res + mods.res,
    };
    return { ...member, stats, healBonus: mods.healPct, startRage: def.rage.start + mods.startRage, power: getPower(stats) };
  });
}

export function getTeamPower(members: TeamMember[], formationId?: FormationId): number {
  return buildTeam(members, formationId).reduce((sum, member) => sum + member.power, 0);
}

export function getHeroPower(hero: OwnedHero): number {
  return getPower(growStats(getUnitDef(hero.heroId).baseStats, hero.level, hero.stars));
}

export function toTeamMembers({ slots }: Pick<FormationState, 'slots'>, roster: OwnedHero[]): TeamMember[] {
  return slots.flatMap((heroId, slot) => {
    const owned = roster.find((hero) => hero.heroId === heroId);
    return owned ? [{ slot, ...owned }] : [];
  });
}

/** Đặt tu sĩ vào ô. Nếu đã ở ô khác thì hai ô đổi chỗ, nên không thể trùng người. */
export function placeHero(slots: Slots, slot: number, heroId: string): Slots {
  if (slot < 0 || slot >= TEAM_SIZE) return slots;
  const from = slots.indexOf(heroId);
  if (from === slot) return slots;
  if (from >= 0) return swapSlots(slots, from, slot);
  return slots.map((id, index) => (index === slot ? heroId : id));
}

export function swapSlots(slots: Slots, a: number, b: number): Slots {
  const next = [...slots];
  next[a] = slots[b] ?? null;
  next[b] = slots[a] ?? null;
  return next;
}

export function removeHero(slots: Slots, slot: number): Slots {
  return slots.map((id, index) => (index === slot ? null : id));
}

export const isFullTeam = (slots: Slots): boolean => slots.length === TEAM_SIZE && slots.every(Boolean);

const FRONT_PRIORITY = { guardian: 0, striker: 1, controller: 2, support: 3, mage: 4, healer: 5 } as const;

function arrange(heroIds: string[]): Slots {
  const defense = (id: string) => getUnitDef(id).baseStats.hp + getUnitDef(id).baseStats.def * 4;
  const sorted = [...heroIds].sort(
    (a, b) => FRONT_PRIORITY[getUnitDef(a).role] - FRONT_PRIORITY[getUnitDef(b).role] || defense(b) - defense(a),
  );
  const [center = null, left = null, right = null, ...back] = sorted;
  return [left, center, right, back[0] ?? null, back[1] ?? null, back[2] ?? null];
}

/**
 * Đề xuất đội hình: thử mọi tổ hợp 6 người trong nhóm mạnh nhất, tính cả cộng hưởng và duyên phận,
 * ưu tiên đội có đủ người đỡ đòn, trị liệu và gây sát thương.
 */
export function recommendTeam(roster: OwnedHero[], formationId: FormationId, pool = 13): Slots {
  const strongest = [...roster].sort((a, b) => getHeroPower(b) - getHeroPower(a));
  const candidates = strongest.slice(0, pool);
  // Người đỡ đòn và trị liệu thường có lực chiến thấp, nên luôn giữ người mạnh nhất của hai vai trò này.
  for (const role of ['guardian', 'healer'] as const) {
    const best = strongest.find((hero) => getUnitDef(hero.heroId).role === role);
    if (best && !candidates.includes(best)) candidates.push(best);
  }
  if (candidates.length <= TEAM_SIZE) return arrange(candidates.map((hero) => hero.heroId));

  let best: { slots: Slots; score: number } | null = null;
  const visit = (start: number, chosen: OwnedHero[]) => {
    if (chosen.length === TEAM_SIZE) {
      const slots = arrange(chosen.map((hero) => hero.heroId));
      const roles = chosen.map((hero) => getUnitDef(hero.heroId).role);
      const count = (...wanted: string[]) => roles.filter((role) => wanted.includes(role)).length;
      const balance =
        (count('guardian') > 0 ? 0.1 : 0) + (count('healer') === 1 ? 0.1 : 0) + (count('striker', 'mage') >= 2 ? 0.08 : 0) -
        Math.max(0, count('healer') - 1) * 0.1 - Math.max(0, count('guardian') - 2) * 0.08;
      const score = getTeamPower(toTeamMembers({ slots }, chosen), formationId) * (1 + balance);
      if (!best || score > best.score) best = { slots, score };
      return;
    }
    for (let index = start; index <= candidates.length - (TEAM_SIZE - chosen.length); index++) {
      const hero = candidates[index];
      if (hero) visit(index + 1, [...chosen, hero]);
    }
  };
  visit(0, []);
  return (best as { slots: Slots } | null)?.slots ?? arrange(candidates.slice(0, TEAM_SIZE).map((hero) => hero.heroId));
}
