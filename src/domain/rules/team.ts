import { FORMATIONS, RESONANCE, getUnitDef } from '@/data';
import type {
  FactionId,
  FormationId,
  FormationState,
  OwnedHero,
  Slots,
  Stats,
  TeamMember,
  TeamModifiers,
} from '@/domain/types';

export const TEAM_SIZE = 6;
export const isFrontRow = (slot: number): boolean => slot < 3;

const NO_MODIFIERS: TeamModifiers = { hpPct: 0, atkPct: 0, frontDefPct: 0, spdPct: 0, healPct: 0 };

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
  tiers: (typeof RESONANCE)[number][];
}

export function getResonances(heroIds: string[]): ActiveResonance[] {
  const counts = new Map<FactionId, number>();
  for (const id of heroIds) {
    const { faction } = getUnitDef(id);
    counts.set(faction, (counts.get(faction) ?? 0) + 1);
  }
  return [...counts]
    .map(([faction, count]) => ({ faction, count, tiers: RESONANCE.filter((tier) => count >= tier.count) }))
    .sort((a, b) => b.count - a.count);
}

export function getTeamModifiers(heroIds: string[], formationId?: FormationId): TeamModifiers {
  const total = { ...NO_MODIFIERS };
  const add = (mods: Partial<TeamModifiers>) => {
    for (const key of Object.keys(mods) as (keyof TeamModifiers)[]) total[key] += mods[key] ?? 0;
  };
  for (const resonance of getResonances(heroIds)) resonance.tiers.forEach((tier) => add(tier.modifiers));
  if (formationId) add(FORMATIONS[formationId].modifiers);
  return total;
}

export interface BuiltMember extends TeamMember {
  stats: Stats;
  healBonus: number;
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
  const mods = getTeamModifiers(ids, formationId);
  const teamCrit = ids.reduce((sum, id) => {
    const { rule } = getUnitDef(id).passive;
    return rule.type === 'teamCrit' ? sum + rule.amount : sum;
  }, 0);

  return members.map((member) => {
    const grown = growStats(getUnitDef(member.heroId).baseStats, member.level, member.stars);
    const stats: Stats = {
      ...grown,
      hp: Math.round(grown.hp * (1 + mods.hpPct)),
      atk: Math.round(grown.atk * (1 + mods.atkPct)),
      def: Math.round(grown.def * (1 + (isFrontRow(member.slot) ? mods.frontDefPct : 0))),
      spd: Math.round(grown.spd * (1 + mods.spdPct)),
      crit: grown.crit + teamCrit,
    };
    return { ...member, stats, healBonus: mods.healPct, power: getPower(stats) };
  });
}

export function getTeamPower(members: TeamMember[], formationId?: FormationId): number {
  return buildTeam(members, formationId).reduce((sum, member) => sum + member.power, 0);
}

export function getHeroPower(hero: OwnedHero): number {
  return getPower(growStats(getUnitDef(hero.heroId).baseStats, hero.level, hero.stars));
}

export function toTeamMembers(formation: FormationState, roster: OwnedHero[]): TeamMember[] {
  return formation.slots.flatMap((heroId, slot) => {
    const owned = roster.find((hero) => hero.heroId === heroId);
    return owned ? [{ slot, ...owned }] : [];
  });
}

/** Đặt tướng vào ô. Nếu tướng đã ở ô khác thì hai ô đổi chỗ, nên không thể trùng tướng. */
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
