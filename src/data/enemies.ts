import type { HeroDef, StageDef, Stats } from '@/domain/types';

const stats = (
  hp: number,
  atk: number,
  def: number,
  spd: number,
  extra: Partial<Stats> = {},
): Stats => ({ hp, atk, def, spd, crit: 0.1, critDmg: 1.5, acc: 1, eva: 0.03, res: 0.08, ...extra });

export const ENEMIES: HeroDef[] = [
  {
    id: 'thach-linh',
    name: 'Thạch Linh',
    title: 'Cổ Trận Thủ Vệ',
    description: 'Đá núi hấp thụ linh khí ngàn năm mà thành, chỉ biết canh giữ.',
    faction: 'thien-khuyet', role: 'guardian', specialty: 'Hộ vệ', rarity: 'SR',
    baseStats: stats(1850, 145, 190, 84, { crit: 0.04, res: 0.2 }),
    basic: {
      id: 'thach-linh-basic', name: 'Thạch Quyền', kind: 'basic', cooldown: 0, target: 'enemy-front',
      description: 'Gây 100% ATK lên một mục tiêu hàng trước.',
      effects: [{ type: 'damage', multiplier: 1 }], vfx: 'gold', motion: 'melee',
    },
    skill: {
      id: 'thach-linh-skill', name: 'Nham Giáp', kind: 'skill', cooldown: 4, target: 'self',
      description: 'Khiêu khích và nhận hộ thuẫn bằng 15% HP tối đa trong 2 lượt.',
      effects: [
        { type: 'shield', hpPct: 0.15, duration: 2 },
        { type: 'status', status: 'taunt', chance: 1, duration: 2 },
      ],
      vfx: 'shield', motion: 'cast',
    },
    ultimate: {
      id: 'thach-linh-ult', name: 'Sơn Băng Địa Liệt', kind: 'ultimate', cooldown: 0, target: 'enemy-front-row',
      description: 'Gây 140% ATK lên hàng trước, 35% cơ hội gây Choáng 1 lượt.',
      effects: [
        { type: 'damage', multiplier: 1.4 },
        { type: 'status', status: 'stun', chance: 0.35, duration: 1 },
      ],
      vfx: 'gold', motion: 'melee',
    },
    passive: {
      name: 'Địa Mạch', description: 'Đầu lượt hồi 3% HP tối đa.',
      rule: { type: 'turnRegen', hpPct: 0.03 },
    },
    scale: 1.06,
  },
  {
    id: 'lang-yeu',
    name: 'Lang Yêu',
    title: 'Huyết Nha Tiên Phong',
    description: 'Ngửi thấy máu là lao tới, càng đánh càng hung.',
    faction: 'u-minh', role: 'striker', specialty: 'Chiến binh', rarity: 'SR',
    baseStats: stats(1320, 228, 112, 110, { crit: 0.18 }),
    basic: {
      id: 'lang-yeu-basic', name: 'Răng Cưa Trảm', kind: 'basic', cooldown: 0, target: 'enemy-front',
      description: 'Gây 100% ATK lên một mục tiêu hàng trước.',
      effects: [{ type: 'damage', multiplier: 1 }], vfx: 'blood', motion: 'melee',
    },
    skill: {
      id: 'lang-yeu-skill', name: 'Huyết Trảo', kind: 'skill', cooldown: 3, target: 'enemy-front',
      description: 'Gây 145% ATK và 80% cơ hội gây 2 tầng Chảy máu trong 2 lượt.',
      effects: [
        { type: 'damage', multiplier: 1.45 },
        { type: 'status', status: 'bleed', chance: 0.8, duration: 2, value: 0.18, stacks: 2 },
      ],
      vfx: 'blood', motion: 'melee',
    },
    ultimate: {
      id: 'lang-yeu-ult', name: 'Khiếu Nguyệt Cuồng Sát', kind: 'ultimate', cooldown: 0, target: 'enemy-front',
      description: 'Gây 270% ATK lên một mục tiêu hàng trước, hồi HP bằng 30% sát thương.',
      effects: [{ type: 'damage', multiplier: 2.7, lifesteal: 0.3 }], vfx: 'blood', motion: 'melee',
    },
    passive: {
      name: 'Khát Máu', description: 'Khi HP dưới 40%, sát thương gây ra tăng 20%.',
      rule: { type: 'lowHpAttack', below: 0.4, pct: 0.2 },
    },
  },
  {
    id: 'hoa-ho',
    name: 'Hỏa Hồ',
    title: 'Tam Vĩ Yêu Cơ',
    description: 'Hồ hỏa ba đuôi, nụ cười càng ngọt thì lửa càng dữ.',
    faction: 'tinh-hai', role: 'mage', specialty: 'Pháp thuật', rarity: 'SR',
    baseStats: stats(1100, 232, 95, 105),
    basic: {
      id: 'hoa-ho-basic', name: 'Hồ Hỏa', kind: 'basic', cooldown: 0, target: 'enemy-front',
      description: 'Gây 95% ATK lên một mục tiêu hàng trước.',
      effects: [{ type: 'damage', multiplier: 0.95 }], vfx: 'fire', motion: 'cast',
    },
    skill: {
      id: 'hoa-ho-skill', name: 'Liên Hoàn Hồ Hỏa', kind: 'skill', cooldown: 3, target: 'enemy-front-row',
      description: 'Gây 70% ATK lên hàng trước, 60% cơ hội Thiêu đốt trong 2 lượt.',
      effects: [
        { type: 'damage', multiplier: 0.7 },
        { type: 'status', status: 'burn', chance: 0.6, duration: 2, value: 0.3 },
      ],
      vfx: 'fire', motion: 'cast',
    },
    ultimate: {
      id: 'hoa-ho-ult', name: 'Tam Vĩ Phần Thiên', kind: 'ultimate', cooldown: 0, target: 'enemy-all',
      description: 'Gây 115% ATK lên toàn bộ mục tiêu, 40% cơ hội Thiêu đốt trong 2 lượt.',
      effects: [
        { type: 'damage', multiplier: 1.15 },
        { type: 'status', status: 'burn', chance: 0.4, duration: 2, value: 0.3 },
      ],
      vfx: 'fire', motion: 'cast',
    },
    passive: {
      name: 'Hồ Linh', description: 'Đầu trận nhận 25 Nộ.',
      rule: { type: 'openingRage', amount: 25, scope: 'self' },
    },
  },
  {
    id: 'xa-co',
    name: 'Xà Cơ',
    title: 'Độc Đàm Nữ Vương',
    description: 'Dưới lớp vảy đồng là nọc độc đủ làm khô cả một dòng suối.',
    faction: 'u-minh', role: 'controller', specialty: 'Khống chế', rarity: 'SSR',
    baseStats: stats(1230, 212, 108, 113, { res: 0.15 }),
    basic: {
      id: 'xa-co-basic', name: 'Độc Trảo', kind: 'basic', cooldown: 0, target: 'enemy-front',
      description: 'Gây 90% ATK, 40% cơ hội gây Trúng độc trong 2 lượt.',
      effects: [
        { type: 'damage', multiplier: 0.9 },
        { type: 'status', status: 'poison', chance: 0.4, duration: 2, value: 0.14 },
      ],
      vfx: 'poison', motion: 'cast',
    },
    skill: {
      id: 'xa-co-skill', name: 'Xà Nhãn', kind: 'skill', cooldown: 4, target: 'enemy-any',
      description: 'Gây 90% ATK lên một mục tiêu bất kỳ, 60% cơ hội gây Choáng 1 lượt.',
      effects: [
        { type: 'damage', multiplier: 0.9 },
        { type: 'status', status: 'stun', chance: 0.6, duration: 1 },
      ],
      vfx: 'poison', motion: 'cast',
    },
    ultimate: {
      id: 'xa-co-ult', name: 'Vạn Độc Quy Đàm', kind: 'ultimate', cooldown: 0, target: 'enemy-all',
      description: 'Gây 70% ATK và 2 tầng Trúng độc trong 3 lượt lên toàn bộ mục tiêu.',
      effects: [
        { type: 'damage', multiplier: 0.7 },
        { type: 'status', status: 'poison', chance: 0.9, duration: 3, value: 0.14, stacks: 2 },
      ],
      vfx: 'poison', motion: 'cast',
    },
    passive: {
      name: 'Xà Lân', description: 'Khi bị đánh trúng, 25% cơ hội giảm 15% Tốc độ của kẻ tấn công trong 2 lượt.',
      rule: { type: 'whenHitStatus', status: 'spdDown', chance: 0.25, duration: 2, value: 0.15 },
    },
  },
  {
    id: 'hoa-linh',
    name: 'Hoa Linh',
    title: 'Mẫu Đơn Tinh Phách',
    description: 'Tinh phách của đóa mẫu đơn cổ, chăm sóc mọi yêu vật trong thung lũng.',
    faction: 'thanh-moc', role: 'healer', specialty: 'Trị liệu', rarity: 'SR',
    baseStats: stats(1210, 180, 108, 100, { crit: 0.04 }),
    basic: {
      id: 'hoa-linh-basic', name: 'Phấn Hoa', kind: 'basic', cooldown: 0, target: 'enemy-front',
      description: 'Gây 80% ATK lên một mục tiêu hàng trước.',
      effects: [{ type: 'damage', multiplier: 0.8 }], vfx: 'wood', motion: 'cast',
    },
    skill: {
      id: 'hoa-linh-skill', name: 'Xuân Phong', kind: 'skill', cooldown: 3, target: 'ally-lowest',
      description: 'Hồi HP bằng 160% ATK cho đồng minh có tỷ lệ HP thấp nhất.',
      effects: [{ type: 'heal', multiplier: 1.6 }], vfx: 'wood', motion: 'cast',
    },
    ultimate: {
      id: 'hoa-linh-ult', name: 'Hoa Khai Vạn Dặm', kind: 'ultimate', cooldown: 0, target: 'ally-all',
      description: 'Hồi HP bằng 120% ATK cho toàn đội và giải 1 hiệu ứng bất lợi.',
      effects: [{ type: 'heal', multiplier: 1.2 }, { type: 'cleanse', count: 1 }], vfx: 'wood', motion: 'cast',
    },
    passive: {
      name: 'Dưỡng Linh', description: 'Đầu lượt hồi 2% HP tối đa.',
      rule: { type: 'turnRegen', hpPct: 0.02 },
    },
  },
  {
    id: 'ma-ton',
    name: 'Ma Tôn',
    title: 'Cửu U Bá Chủ',
    description: 'Kẻ bị phong ấn dưới Thiên Môn ba trăm năm, nay phá ấn trở lại.',
    faction: 'u-minh', role: 'striker', specialty: 'Thủ lĩnh', rarity: 'UR',
    baseStats: stats(2900, 252, 165, 108, { crit: 0.2, critDmg: 1.6, res: 0.3 }),
    basic: {
      id: 'ma-ton-basic', name: 'Ma Kiếm', kind: 'basic', cooldown: 0, target: 'enemy-front',
      description: 'Gây 105% ATK lên một mục tiêu hàng trước.',
      effects: [{ type: 'damage', multiplier: 1.05 }], vfx: 'blood', motion: 'melee',
    },
    skill: {
      id: 'ma-ton-skill', name: 'Cửu U Trảm', kind: 'skill', cooldown: 3, target: 'enemy-row',
      description: 'Gây 95% ATK lên một hàng, 60% cơ hội giảm 20% DEF trong 2 lượt.',
      effects: [
        { type: 'damage', multiplier: 0.95 },
        { type: 'status', status: 'defDown', chance: 0.6, duration: 2, value: 0.2 },
      ],
      vfx: 'shadow', motion: 'melee',
    },
    ultimate: {
      id: 'ma-ton-ult', name: 'Diệt Thế Ma Kiếm', kind: 'ultimate', cooldown: 0, target: 'enemy-all',
      description: 'Gây 140% ATK lên toàn bộ mục tiêu.',
      effects: [{ type: 'damage', multiplier: 1.4 }], vfx: 'blood', motion: 'cast',
    },
    passive: {
      name: 'Ma Uy', description: 'Đầu mỗi lượt tự hồi 10 Nộ. Miễn nhiễm Choáng.',
      rule: { type: 'turnRage', amount: 10 },
    },
    immunities: ['stun'],
    scale: 1.14,
  },
];

const enemy = (slot: number, heroId: string, level: number, stars = 3) => ({ slot, heroId, level, stars });

export const STAGES: StageDef[] = [
  {
    id: 'stage-01',
    number: 1,
    name: 'Thung Lũng Linh Khí',
    description: 'Linh khí bất thường khiến yêu vật trong thung lũng nổi loạn.',
    enemies: [
      enemy(0, 'lang-yeu', 16), enemy(1, 'thach-linh', 16), enemy(2, 'lang-yeu', 16),
      enemy(3, 'hoa-ho', 16), enemy(4, 'hoa-linh', 16), enemy(5, 'hoa-ho', 16),
    ],
    rewards: { gold: 12000, spiritStones: 120 },
    tint: { color: 0x101a35, alpha: 0 },
  },
  {
    id: 'stage-02',
    number: 2,
    name: 'Hắc Phong Cổ Đạo',
    description: 'Con đường cổ bị độc khí bao phủ, Xà Cơ đang chờ kẻ lạc bước.',
    enemies: [
      enemy(0, 'thach-linh', 26), enemy(1, 'lang-yeu', 26), enemy(2, 'thach-linh', 26),
      enemy(3, 'xa-co', 26), enemy(4, 'hoa-linh', 26), enemy(5, 'hoa-ho', 26),
    ],
    formationId: 'huyen-son',
    rewards: { gold: 20000, spiritStones: 180 },
    tint: { color: 0x0b3a35, alpha: 0.3 },
  },
  {
    id: 'stage-03',
    number: 3,
    name: 'Ma Vực Thiên Môn',
    description: 'Phong ấn đã vỡ. Ma Tôn đứng trước Thiên Môn cùng tàn quân U Minh.',
    enemies: [
      enemy(0, 'lang-yeu', 30), enemy(1, 'ma-ton', 31, 4), enemy(2, 'thach-linh', 30),
      enemy(3, 'xa-co', 30), enemy(4, 'hoa-linh', 30), enemy(5, 'hoa-ho', 30),
    ],
    formationId: 'luu-quang',
    rewards: { gold: 36000, spiritStones: 300 },
    tint: { color: 0x4a0d22, alpha: 0.34 },
  },
];
