import {
  DEFAULT_SLOTS, ENERGY, FORMATIONS, HERO_LEVEL_CAP, RARITIES, STAGES, STARTER_HEROES, STARTING_RESOURCES, TACTICS,
  getUnitDef, isPlayableHero,
} from '@/data';
import { TEAM_SIZE } from '@/domain/rules/team';
import type { FormationId, FormationState, OwnedHero, TacticId } from '@/domain/types';

export interface PlayerProfile {
  name: string;
  level: number;
  gold: number;
  spiritStones: number;
  essence: number;
  energy: number;
  maxEnergy: number;
}

export interface GameSettings {
  speed: 1 | 2 | 3;
  music: boolean;
  sfx: boolean;
}

export interface SaveData {
  version: 2;
  profile: PlayerProfile;
  roster: OwnedHero[];
  formation: FormationState;
  clearedStages: string[];
  settings: GameSettings;
  idleStartedAt: number;
  energyUpdatedAt: number;
}

export interface SaveRepository {
  load(): SaveData;
  save(data: SaveData): boolean;
  clear(): void;
}

export const SAVE_KEY = 'thien-menh/save';

const starterHero = (heroId: string): OwnedHero => ({
  heroId,
  level: 1,
  stars: RARITIES[getUnitDef(heroId).rarity].stars,
});

export function createDefaultSave(now = Date.now()): SaveData {
  return {
    version: 2,
    profile: {
      name: 'Vân Du Khách',
      level: 1,
      gold: STARTING_RESOURCES.gold,
      spiritStones: STARTING_RESOURCES.spiritStones,
      essence: STARTING_RESOURCES.essence,
      energy: ENERGY.max,
      maxEnergy: ENERGY.max,
    },
    roster: STARTER_HEROES.map(starterHero),
    formation: { slots: [...DEFAULT_SLOTS], formationId: 'huyen-son', tactic: 'balanced' },
    clearedStages: [],
    settings: { speed: 1, music: true, sfx: true },
    idleStartedAt: now,
    energyUpdatedAt: now,
  };
}

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null && !Array.isArray(value);
const count = (value: unknown, fallback: number, max = Number.MAX_SAFE_INTEGER): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.min(max, Math.floor(value)) : fallback;
const flag = (value: unknown, fallback: boolean): boolean => (typeof value === 'boolean' ? value : fallback);

export function parseSave(raw: unknown, now = Date.now()): SaveData {
  const base = createDefaultSave(now);
  if (!isObject(raw) || raw.version !== 2) return base;

  const profile = isObject(raw.profile) ? raw.profile : {};
  const settings = isObject(raw.settings) ? raw.settings : {};
  const formation = isObject(raw.formation) ? raw.formation : {};

  const roster: OwnedHero[] = [];
  const seen = new Set<string>();
  if (Array.isArray(raw.roster)) {
    for (const item of raw.roster) {
      if (!isObject(item) || typeof item.heroId !== 'string' || !isPlayableHero(item.heroId) || seen.has(item.heroId)) continue;
      seen.add(item.heroId);
      roster.push({
        heroId: item.heroId,
        level: Math.max(1, count(item.level, 1, HERO_LEVEL_CAP)),
        stars: Math.max(1, count(item.stars, RARITIES[getUnitDef(item.heroId).rarity].stars, 6)),
      });
    }
  }
  for (const heroId of STARTER_HEROES) {
    if (!seen.has(heroId)) roster.push(starterHero(heroId));
  }

  const owned = new Set(roster.map((hero) => hero.heroId));
  let slots = base.formation.slots;
  if (Array.isArray(formation.slots) && formation.slots.length === TEAM_SIZE) {
    const used = new Set<string>();
    slots = formation.slots.map((id: unknown) => {
      if (typeof id !== 'string' || !owned.has(id) || used.has(id)) return null;
      used.add(id);
      return id;
    });
  }

  const formationId =
    typeof formation.formationId === 'string' && Object.hasOwn(FORMATIONS, formation.formationId)
      ? (formation.formationId as FormationId)
      : base.formation.formationId;
  const tactic =
    typeof formation.tactic === 'string' && Object.hasOwn(TACTICS, formation.tactic)
      ? (formation.tactic as TacticId)
      : base.formation.tactic;

  const speed = settings.speed === 2 || settings.speed === 3 ? settings.speed : 1;

  return {
    version: 2,
    profile: {
      name: typeof profile.name === 'string' && profile.name.trim() ? profile.name.slice(0, 24) : base.profile.name,
      level: Math.max(1, count(profile.level, base.profile.level, 99)),
      gold: count(profile.gold, base.profile.gold),
      spiritStones: count(profile.spiritStones, base.profile.spiritStones),
      essence: count(profile.essence, base.profile.essence),
      energy: count(profile.energy, base.profile.energy, ENERGY.max),
      maxEnergy: ENERGY.max,
    },
    roster,
    formation: { slots, formationId, tactic },
    clearedStages: STAGES.map((stage) => stage.id).filter(
      (id) => Array.isArray(raw.clearedStages) && raw.clearedStages.includes(id),
    ),
    settings: {
      speed,
      music: flag(settings.music, base.settings.music),
      sfx: flag(settings.sfx, base.settings.sfx),
    },
    idleStartedAt: count(raw.idleStartedAt, now),
    energyUpdatedAt: count(raw.energyUpdatedAt, now),
  };
}

export function createLocalRepository(storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>): SaveRepository {
  return {
    load() {
      try {
        return parseSave(JSON.parse(storage.getItem(SAVE_KEY) ?? 'null'));
      } catch {
        return createDefaultSave();
      }
    },
    save(data) {
      try {
        storage.setItem(SAVE_KEY, JSON.stringify(data));
        return true;
      } catch {
        return false;
      }
    },
    clear() {
      storage.removeItem(SAVE_KEY);
    },
  };
}
