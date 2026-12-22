import { beforeEach, describe, expect, it } from 'vitest';
import { SAVE_KEY, createDefaultSave, createLocalRepository, parseSave } from './persistence';

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  };
}

describe('lưu trữ', () => {
  let storage: ReturnType<typeof memoryStorage>;
  beforeEach(() => {
    storage = memoryStorage();
  });

  it('tải lại trang giữ nguyên dữ liệu đã lưu', () => {
    const save = createDefaultSave(1_700_000_000_000);
    save.formation = { slots: ['bach-mac', null, 'mac-han', null, null, 'phong-duc'], formationId: 'luu-quang', tactic: 'finish' };
    save.clearedStages = ['1-1'];
    save.profile.gold = 777;
    save.settings.speed = 2;
    createLocalRepository(storage).save(save);
    expect(createLocalRepository(storage).load()).toEqual(save);
  });

  it('dữ liệu không phải JSON về mặc định', () => {
    storage.setItem(SAVE_KEY, '{hỏng');
    expect(createLocalRepository(storage).load().version).toBe(2);
  });

  it('chỉ thay phần hỏng, giữ phần còn tốt', () => {
    const parsed = parseSave({
      ...createDefaultSave(1),
      profile: { name: 'Thử', level: -4, gold: 'nhiều', spiritStones: 42, essence: 9 },
      formation: { slots: ['mac-han', 'mac-han', 'ma-ton', 'khong-co', null, 'bach-mac'], formationId: 'toString', tactic: 'nope' },
      clearedStages: ['1-1', 'stage-99'],
    }, 1);
    expect(parsed.formation.slots).toEqual(['mac-han', null, null, null, null, 'bach-mac']);
    expect(parsed.formation.tactic).toBe('balanced');
    expect(parsed.clearedStages).toEqual(['1-1']);
    expect(parsed.profile).toMatchObject({ name: 'Thử', spiritStones: 42, essence: 9 });
  });

  it('báo thất bại khi trình duyệt từ chối ghi', () => {
    const blocked = createLocalRepository({
      ...storage,
      setItem: () => {
        throw new Error('QuotaExceeded');
      },
    });
    expect(blocked.save(createDefaultSave())).toBe(false);
  });
});
