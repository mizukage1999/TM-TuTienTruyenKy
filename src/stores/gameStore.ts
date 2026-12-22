import { create } from 'zustand';
import {
  DUPLICATE_ESSENCE, ENERGY, HERO_LEVEL_CAP, IDLE, RARITIES, REPLAY_SHARE, STAGES, getLevelCost, getUnitDef,
} from '@/data';
import { getIdleSnapshot, getQuickIdleReward, regenerateEnergy } from '@/domain/progression/idle';
import { getTeamPower, toTeamMembers } from '@/domain/rules/team';
import type { FormationState, Resources, StageDef } from '@/domain/types';
import { createDefaultSave, createLocalRepository, type GameSettings, type SaveData } from '@/services/persistence';

const repository = createLocalRepository(window.localStorage);

export interface StageReward extends Pick<Resources, 'gold' | 'essence'> {
  spiritStones: number;
  heroId?: string;
  duplicate: boolean;
  firstClear: boolean;
}

interface GameStore extends SaveData {
  toast: { id: number; message: string; tone: 'info' | 'error' } | null;
  notify(message: string, tone?: 'info' | 'error'): void;
  saveFormation(formation: FormationState): boolean;
  updateSettings(settings: Partial<GameSettings>): void;
  completeStage(stage: StageDef): StageReward;
  levelUp(heroId: string): boolean;
  claimIdle(now?: number): Resources | null;
  claimQuickIdle(now?: number): Resources | null;
  refreshTimers(now?: number): void;
  resetProgress(): void;
}

const toSave = ({
  version, profile, roster, formation, clearedStages, settings, idleStartedAt, energyUpdatedAt,
}: SaveData): SaveData => ({
  version, profile, roster, formation, clearedStages, settings, idleStartedAt, energyUpdatedAt,
});

let toastId = 0;

const loaded = repository.load();

export const useGameStore = create<GameStore>((set, get) => {
  const commit = (patch: Partial<SaveData>): boolean => {
    set(patch);
    const saved = repository.save(toSave(get()));
    if (!saved) get().notify('Trình duyệt không cho phép lưu dữ liệu. Tiến trình sẽ mất khi tải lại trang.', 'error');
    return saved;
  };

  return {
    ...loaded,
    toast: null,
    notify: (message, tone = 'info') => set({ toast: { id: ++toastId, message, tone } }),
    saveFormation: (formation) => commit({ formation }),
    updateSettings: (settings) => void commit({ settings: { ...get().settings, ...settings } }),
    refreshTimers: (now = Date.now()) => {
      const { profile, energyUpdatedAt } = get();
      const next = regenerateEnergy(profile.energy, energyUpdatedAt, now);
      if (next.energy !== profile.energy || next.updatedAt !== energyUpdatedAt) {
        commit({ profile: { ...profile, energy: next.energy }, energyUpdatedAt: next.updatedAt });
      }
    },
    completeStage: (stage) => {
      const { profile, clearedStages, roster } = get();
      const firstClear = !clearedStages.includes(stage.id);
      const share = firstClear ? 1 : REPLAY_SHARE;
      const reward: StageReward = {
        gold: Math.round(stage.rewards.gold * share),
        essence: Math.round(stage.rewards.essence * share),
        spiritStones: firstClear ? stage.firstClear.spiritStones : 0,
        duplicate: false,
        firstClear,
      };

      let nextRoster = roster;
      const granted = firstClear ? stage.firstClear.heroId : undefined;
      if (granted) {
        if (roster.some((hero) => hero.heroId === granted)) {
          reward.essence += DUPLICATE_ESSENCE;
          reward.duplicate = true;
        } else {
          nextRoster = [...roster, { heroId: granted, level: 1, stars: RARITIES[getUnitDef(granted).rarity].stars }];
          reward.heroId = granted;
        }
      }

      commit({
        profile: {
          ...profile,
          gold: profile.gold + reward.gold,
          essence: profile.essence + reward.essence,
          spiritStones: profile.spiritStones + reward.spiritStones,
          level: Math.max(profile.level, stage.number),
        },
        roster: nextRoster,
        clearedStages: firstClear ? [...clearedStages, stage.id] : clearedStages,
      });
      return reward;
    },
    levelUp: (heroId) => {
      const { profile, roster } = get();
      const hero = roster.find((item) => item.heroId === heroId);
      if (!hero || hero.level >= HERO_LEVEL_CAP) return false;
      const cost = getLevelCost(hero.level);
      if (profile.gold < cost.gold || profile.essence < cost.essence) return false;
      commit({
        profile: { ...profile, gold: profile.gold - cost.gold, essence: profile.essence - cost.essence },
        roster: roster.map((item) => (item.heroId === heroId ? { ...item, level: item.level + 1 } : item)),
      });
      return true;
    },
    claimIdle: (now = Date.now()) => {
      const snapshot = getIdleSnapshot(get().clearedStages.length, get().idleStartedAt, now);
      if (snapshot.rewards.gold + snapshot.rewards.essence + snapshot.rewards.spiritStones <= 0) return null;
      const { profile } = get();
      commit({
        profile: {
          ...profile,
          gold: profile.gold + snapshot.rewards.gold,
          essence: profile.essence + snapshot.rewards.essence,
          spiritStones: profile.spiritStones + snapshot.rewards.spiritStones,
        },
        idleStartedAt: now,
      });
      return snapshot.rewards;
    },
    claimQuickIdle: (now = Date.now()) => {
      get().refreshTimers(now);
      const { profile } = get();
      if (profile.energy < IDLE.quickEnergy) return null;
      const rewards = getQuickIdleReward(get().clearedStages.length);
      commit({
        profile: {
          ...profile,
          energy: profile.energy - IDLE.quickEnergy,
          gold: profile.gold + rewards.gold,
          essence: profile.essence + rewards.essence,
          spiritStones: profile.spiritStones + rewards.spiritStones,
        },
        energyUpdatedAt: profile.energy >= ENERGY.max ? now : get().energyUpdatedAt,
      });
      return rewards;
    },
    resetProgress: () => {
      repository.clear();
      set(createDefaultSave());
    },
  };
});

export const isStageUnlocked = (stage: StageDef, cleared: string[]): boolean => {
  const previous = STAGES[stage.number - 2];
  return !previous || cleared.includes(previous.id);
};

export function getCurrentStage(cleared: string[]): StageDef {
  const stage = STAGES.find((candidate) => !cleared.includes(candidate.id)) ?? STAGES.at(-1);
  if (!stage) throw new Error('Chưa có ải nào');
  return stage;
}

export const useSavedPower = (): number =>
  useGameStore((state) => getTeamPower(toTeamMembers(state.formation, state.roster), state.formation.formationId));
