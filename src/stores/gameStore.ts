import { create } from 'zustand';
import { STAGES } from '@/data';
import { getTeamPower, toTeamMembers } from '@/domain/rules/team';
import type { FormationState, StageDef } from '@/domain/types';
import { createDefaultSave, createLocalRepository, type GameSettings, type SaveData } from '@/services/persistence';

const repository = createLocalRepository(window.localStorage);

export interface StageReward {
  gold: number;
  spiritStones: number;
  firstClear: boolean;
}

interface GameStore extends SaveData {
  toast: { id: number; message: string; tone: 'info' | 'error' } | null;
  notify(message: string, tone?: 'info' | 'error'): void;
  saveFormation(formation: FormationState): boolean;
  updateSettings(settings: Partial<GameSettings>): void;
  completeStage(stage: StageDef): StageReward;
  resetProgress(): void;
}

const toSave = ({ version, profile, roster, formation, clearedStages, settings }: SaveData): SaveData => ({
  version, profile, roster, formation, clearedStages, settings,
});

let toastId = 0;

export const useGameStore = create<GameStore>((set, get) => {
  const commit = (patch: Partial<SaveData>): boolean => {
    set(patch);
    const saved = repository.save(toSave(get()));
    if (!saved) get().notify('Trình duyệt không cho phép lưu dữ liệu. Tiến trình sẽ mất khi tải lại trang.', 'error');
    return saved;
  };

  return {
    ...repository.load(),
    toast: null,
    notify: (message, tone = 'info') => set({ toast: { id: ++toastId, message, tone } }),
    saveFormation: (formation) => commit({ formation }),
    updateSettings: (settings) => void commit({ settings: { ...get().settings, ...settings } }),
    completeStage: (stage) => {
      const { profile, clearedStages } = get();
      const firstClear = !clearedStages.includes(stage.id);
      // Linh thạch chỉ thưởng lần đầu; vàng thưởng mỗi lần thắng.
      const reward = { gold: stage.rewards.gold, spiritStones: firstClear ? stage.rewards.spiritStones : 0, firstClear };
      commit({
        profile: {
          ...profile,
          gold: profile.gold + reward.gold,
          spiritStones: profile.spiritStones + reward.spiritStones,
        },
        clearedStages: firstClear ? [...clearedStages, stage.id] : clearedStages,
      });
      return reward;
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

/** Ải xa nhất đang mở: ải đầu tiên chưa vượt, hoặc ải cuối nếu đã vượt hết. */
export function getCurrentStage(cleared: string[]): StageDef {
  const stage = STAGES.find((candidate) => !cleared.includes(candidate.id)) ?? STAGES.at(-1);
  if (!stage) throw new Error('Chưa có ải nào');
  return stage;
}

export const useSavedPower = (): number =>
  useGameStore((state) => getTeamPower(toTeamMembers(state.formation, state.roster), state.formation.formationId));
