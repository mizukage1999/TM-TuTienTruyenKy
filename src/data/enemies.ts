import type { HeroDef } from '@/domain/types';
import { cleanse, damage, defineHero, grant, heal, healPct, inflict, modifier, rage, shield, stats, when } from './kit';

/** Yêu ma chỉ xuất hiện phía địch. Các chương sau còn dùng cả tu sĩ làm đối thủ. */
export const ENEMIES: HeroDef[] = [
  defineHero({
    id: 'thach-linh', name: 'Thạch Linh', title: 'Cổ Trận Thủ Vệ', faction: 'di', role: 'guardian', specialty: 'Hộ vệ', rarity: 'linh',
    story: 'Đá núi hấp thụ linh khí ngàn năm mà thành, chỉ biết canh giữ.',
    baseStats: stats(1800, 142, 185, 84, { crit: 0.04, res: 0.18 }),
    rage: { onHit: 13 },
    basic: { name: 'Thạch Quyền', vfx: 'gold', motion: 'melee', effects: [damage(1)] },
    ultimate: { name: 'Sơn Băng Địa Liệt', vfx: 'gold', motion: 'melee', target: 'enemy-front-row', effects: [damage(1.3), inflict('stun', 0.35, 1), shield(0.12, 2, 'self')] },
    passives: [when('turnStart', 'Địa Mạch', [healPct(0.03, 'self')])],
    scale: 1.06,
  }),
  defineHero({
    id: 'lang-yeu', name: 'Lang Yêu', title: 'Huyết Nha Tiên Phong', faction: 'ma', role: 'striker', specialty: 'Chiến binh', rarity: 'linh',
    story: 'Ngửi thấy máu là lao tới, càng đánh càng hung.',
    baseStats: stats(1300, 220, 110, 109, { crit: 0.16 }),
    basic: { name: 'Răng Cưa Trảm', vfx: 'blood', motion: 'melee', effects: [damage(1), inflict('bleed', 0.3, 2, 0.18)] },
    ultimate: { name: 'Khiếu Nguyệt Cuồng Sát', vfx: 'blood', motion: 'melee', effects: [damage(2.6, { lifesteal: 0.3 })] },
    passives: [modifier('Khát Máu', { type: 'lowHpDamage', below: 0.4, pct: 0.2 })],
  }),
  defineHero({
    id: 'hoa-ho', name: 'Hỏa Hồ', title: 'Tam Vĩ Yêu Cơ', faction: 'di', role: 'mage', specialty: 'Pháp thuật', rarity: 'huyen',
    story: 'Hồ hỏa ba đuôi, nụ cười càng ngọt thì lửa càng dữ.',
    baseStats: stats(1090, 224, 95, 105),
    basic: { name: 'Hồ Hỏa', vfx: 'fire', effects: [damage(0.95)] },
    ultimate: { name: 'Tam Vĩ Phần Thiên', vfx: 'fire', target: 'enemy-all', effects: [damage(1), inflict('burn', 0.5, 2, 0.28)] },
    passives: [when('battleStart', 'Hồ Linh', [rage(15, 'self')])],
  }),
  defineHero({
    id: 'xa-co', name: 'Xà Cơ', title: 'Độc Đàm Nữ Vương', faction: 'di', role: 'controller', specialty: 'Trúng độc, giảm tốc', rarity: 'thien',
    story: 'Dưới lớp vảy đồng là nọc độc đủ làm khô cả một dòng suối.',
    baseStats: stats(1320, 212, 112, 113, { res: 0.15 }),
    basic: { name: 'Độc Trảo', vfx: 'poison', effects: [damage(0.9), inflict('poison', 0.5, 2, 0.14)] },
    ultimate: { name: 'Vạn Độc Quy Đàm', vfx: 'poison', target: 'enemy-all', effects: [damage(0.7), inflict('poison', 0.9, 3, 0.14, { stacks: 2 })] },
    passives: [when('damaged', 'Xà Lân', [inflict('spdDown', 1, 2, 0.15, { scope: 'source' })], { chance: 0.25 })],
  }),
  defineHero({
    id: 'hoa-linh', name: 'Hoa Linh', title: 'Mẫu Đơn Tinh Phách', faction: 'di', role: 'healer', specialty: 'Trị liệu', rarity: 'linh',
    story: 'Tinh phách của đóa mẫu đơn cổ, chăm sóc mọi yêu vật trong thung lũng.',
    baseStats: stats(1210, 176, 108, 100, { crit: 0.04 }),
    basic: { name: 'Phấn Hoa', vfx: 'wood', effects: [damage(0.8)] },
    ultimate: { name: 'Hoa Khai Vạn Dặm', vfx: 'wood', target: 'ally-all', effects: [heal(1.1), cleanse(1)] },
    passives: [when('turnStart', 'Dưỡng Linh', [heal(0.2, 'lowest-ally')])],
  }),
  defineHero({
    id: 'ma-ton', name: 'Ma Tôn', title: 'Cửu U Bá Chủ', faction: 'ma', role: 'striker', specialty: 'Thủ lĩnh', rarity: 'thanh',
    story: 'Kẻ bị phong ấn dưới Thiên Môn ba trăm năm, nay phá ấn trở lại.',
    baseStats: stats(3300, 252, 170, 108, { crit: 0.2, critDmg: 1.6, res: 0.3 }),
    basic: { name: 'Ma Kiếm', vfx: 'blood', motion: 'melee', target: 'enemy-column', effects: [damage(0.9)] },
    ultimate: { name: 'Diệt Thế Ma Kiếm', vfx: 'blood', target: 'enemy-all', effects: [damage(1.35), inflict('defDown', 0.5, 2, 0.2)] },
    passives: [
      when('turnStart', 'Ma Uy', [rage(10, 'self')]),
      when('lowHp', 'Bất Diệt Ma Thân', [grant('undying', 1, undefined, 'self'), grant('atkUp', 3, 0.3, 'self')], { below: 0.3, limit: 1 }),
    ],
    immunities: ['stun', 'freeze'],
    scale: 1.14,
  }),
];
