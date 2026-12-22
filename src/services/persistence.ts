import { DEFAULT_SLOTS, FORMATIONS, STAGES, STARTER_HEROES, isPlayableHero } from '@/data';
import { TEAM_SIZE } from '@/domain/rules/team';
import type { FormationId, FormationState, OwnedHero } from '@/domain/types';

export interface PlayerProfile {
  name: string;
  level: number;
  gold: number;
  spiritStones: number;
  energy: number;
  maxEnergy: number;
}

export interface GameSettings {
  speed: 1 | 2;
  auto: boolean;
  music: boolean;
  sfx: boolean;
}

export interface SaveData {
  version: 1;
  profile: PlayerProfile;
  roster: OwnedHero[];
  formation: FormationState;
  clearedStages: string[];
  settings: GameSettings;
}

/** Thay bản cài đặt này bằng API khi có máy chủ; phần còn lại của game không cần đổi. */
export interface SaveRepository {
  load(): SaveData;
  /** Trả về false nếu trình duyệt từ chối ghi. */
  save(data: SaveData): boolean;
  clear(): void;
}

export const SAVE_KEY = 'thien-menh/save';

export function createDefaultSave(): SaveData {
  return {
    version: 1,
    profile: { name: 'Vân Du Khách', level: 24, gold: 50000, spiritStones: 600, energy: 120, maxEnergy: 120 },
    roster: STARTER_HEROES.map((hero) => ({ ...hero })),
    formation: { slots: [...DEFAULT_SLOTS], formationId: 'huyen-son' },
    clearedStages: [],
    settings: { speed: 1, auto: false, music: true, sfx: true },
  };
}

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null && !Array.isArray(value);
const count = (value: unknown, fallback: number, max = Number.MAX_SAFE_INTEGER): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.min(max, Math.floor(value)) : fallback;
const flag = (value: unknown, fallback: boolean): boolean => (typeof value === 'boolean' ? value : fallback);

/** Kiểm tra từng phần; phần hỏng về mặc định, phần còn tốt được giữ lại. */
export function parseSave(raw: unknown): SaveData {
  const base = createDefaultSave();
  if (!isObject(raw) || raw.version !== 1) return base;

  const profile = isObject(raw.profile) ? raw.profile : {};
  const settings = isObject(raw.settings) ? raw.settings : {};
  const formation = isObject(raw.formation) ? raw.formation : {};

  const roster = base.roster.map((hero) => {
    const saved = Array.isArray(raw.roster)
      ? raw.roster.find((item): item is Json => isObject(item) && item.heroId === hero.heroId)
      : undefined;
    return saved
      ? { heroId: hero.heroId, level: Math.max(1, count(saved.level, hero.level, 100)), stars: Math.max(1, count(saved.stars, hero.stars, 6)) }
      : hero;
  });

  let slots = base.formation.slots;
  if (Array.isArray(formation.slots) && formation.slots.length === TEAM_SIZE) {
    const seen = new Set<string>();
    slots = formation.slots.map((id: unknown) => {
      if (typeof id !== 'string' || !isPlayableHero(id) || seen.has(id)) return null;
      seen.add(id);
      return id;
    });
  }
  const formationId =
    typeof formation.formationId === 'string' && Object.hasOwn(FORMATIONS, formation.formationId)
      ? (formation.formationId as FormationId)
      : base.formation.formationId;

  return {
    version: 1,
    profile: {
      name: typeof profile.name === 'string' && profile.name.trim() ? profile.name.slice(0, 24) : base.profile.name,
      level: Math.max(1, count(profile.level, base.profile.level)),
      gold: count(profile.gold, base.profile.gold),
      spiritStones: count(profile.spiritStones, base.profile.spiritStones),
      energy: count(profile.energy, base.profile.energy),
      maxEnergy: count(profile.maxEnergy, base.profile.maxEnergy),
    },
    roster,
    formation: { slots, formationId },
    clearedStages: STAGES.map((stage) => stage.id).filter(
      (id) => Array.isArray(raw.clearedStages) && raw.clearedStages.includes(id),
    ),
    settings: {
      speed: settings.speed === 2 ? 2 : 1,
      auto: flag(settings.auto, base.settings.auto),
      music: flag(settings.music, base.settings.music),
      sfx: flag(settings.sfx, base.settings.sfx),
    },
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
