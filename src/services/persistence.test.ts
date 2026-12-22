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
    const save = createDefaultSave();
    save.formation = { slots: ['bach-mac', null, 'mac-han', null, null, 'huyen-da'], formationId: 'luu-quang' };
    save.clearedStages = ['stage-01'];
    save.profile.gold = 777;
    save.settings.speed = 2;
    createLocalRepository(storage).save(save);
    // Repository mới tương đương với một lần tải trang mới.
    expect(createLocalRepository(storage).load()).toEqual(save);
  });

  it('dữ liệu không phải JSON về mặc định', () => {
    storage.setItem(SAVE_KEY, '{hỏng');
    expect(createLocalRepository(storage).load()).toEqual(createDefaultSave());
  });

  it('chỉ thay phần hỏng, giữ phần còn tốt', () => {
    const parsed = parseSave({
      ...createDefaultSave(),
      profile: { name: 'Thử', level: -4, gold: 'nhiều', spiritStones: 42 },
      formation: { slots: ['mac-han', 'mac-han', 'ma-ton', 'khong-co', null, 'bach-mac'], formationId: 'toString' },
      clearedStages: ['stage-01', 'stage-99'],
    });
    expect(parsed.formation).toEqual({ slots: ['mac-han', null, null, null, null, 'bach-mac'], formationId: 'huyen-son' });
    expect(parsed.clearedStages).toEqual(['stage-01']);
    expect(parsed.profile).toMatchObject({ name: 'Thử', gold: 50000, spiritStones: 42 });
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
