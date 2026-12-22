import type { Resources } from '@/domain/types';

export const STARTING_RESOURCES: Resources = { gold: 5000, spiritStones: 300, essence: 2000 };

/** Chưa có Đột Phá nên mọi tu sĩ dùng chung một giới hạn cấp. */
export const HERO_LEVEL_CAP = 40;

/** Chi phí để tăng từ `level` lên cấp kế tiếp. */
export const getLevelCost = (level: number): Pick<Resources, 'gold' | 'essence'> => ({
  essence: Math.round(60 * level ** 1.5),
  gold: Math.round(80 * level ** 1.5),
});

/** Đánh lại ải đã vượt nhận tỷ lệ này của phần thưởng gốc. */
export const REPLAY_SHARE = 0.2;

/** Nhận trùng tu sĩ đã có thì đổi thành Tu Linh Đan. */
export const DUPLICATE_ESSENCE = 5000;

export const ENERGY = { max: 120, minutesPerPoint: 6 };

export const IDLE = {
  capHours: 12,
  quickHours: 2,
  quickEnergy: 40,
  /** Thu nhập mỗi giờ theo số ải đã vượt. */
  perHour: (cleared: number): Resources => ({
    gold: 1500 + cleared * 900,
    essence: 1200 + cleared * 900,
    spiritStones: 2 + Math.floor(cleared / 2),
  }),
};
