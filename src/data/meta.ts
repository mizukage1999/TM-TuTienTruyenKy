import type {
  BondDef, FactionId, FormationDef, FormationId, Rarity, ResonanceTier, RoleId, StatusDef, StatusId, TacticId,
} from '@/domain/types';

interface FactionDef {
  name: string;
  color: string;
  /** Màu nền thẻ, hợp với tông của phe. */
  deep: string;
  strength: string;
  weakness: string;
  /** Mốc 3 người: ưu thế đi kèm cái giá riêng của phe. */
  trait: ResonanceTier;
}

export const FACTIONS: Record<FactionId, FactionDef> = {
  ma: {
    name: 'Ma', color: '#F0525A', deep: '#4A1020',
    strength: 'Sát thương cao, hút máu, bào mòn.', weakness: 'Phòng thủ mỏng khi tụ đông.',
    trait: { count: 3, label: '+8% chí mạng, -6% Thủ', modifiers: { crit: 0.08, defPct: -0.06 } },
  },
  tien: {
    name: 'Tiên', color: '#62B5FF', deep: '#12356B',
    strength: 'Bền bỉ, hộ thuẫn, trị liệu.', weakness: 'Ra tay chậm khi tụ đông.',
    trait: { count: 3, label: '+12% Thủ, -4% Tốc', modifiers: { defPct: 0.12, spdPct: -0.04 } },
  },
  nghich: {
    name: 'Nghịch', color: '#B79BFF', deep: '#2C1B57',
    strength: 'Phản kích, phá giải, đảo ngược thế cục.', weakness: 'Sinh lực thấp khi tụ đông.',
    trait: { count: 3, label: '+15 Nộ đầu trận, -4% HP', modifiers: { startRage: 15, hpPct: -0.04 } },
  },
  di: {
    name: 'Dị', color: '#3FD6A6', deep: '#0C4A3F',
    strength: 'Khống chế, biến hóa, tốc độ.', weakness: 'Sát thương trực tiếp yếu hơn.',
    trait: { count: 3, label: '+6% Tốc, +10% kháng, -4% Công', modifiers: { spdPct: 0.06, res: 0.1, atkPct: -0.04 } },
  },
};

/** Cộng hưởng chung, tính riêng từng phe. Các mốc đạt được cộng dồn, tối đa +15% HP và +15% Công. */
export const RESONANCE: ResonanceTier[] = [
  { count: 2, label: '+5% HP', modifiers: { hpPct: 0.05 } },
  { count: 4, label: '+5% HP, +5% Công', modifiers: { hpPct: 0.05, atkPct: 0.05 } },
  { count: 6, label: '+5% HP, +10% Công', modifiers: { hpPct: 0.05, atkPct: 0.1 } },
];

export const resonanceOf = (faction: FactionId): ResonanceTier[] =>
  [...RESONANCE, FACTIONS[faction].trait].sort((a, b) => a.count - b.count);

/** Hiệu lực chỉ áp dụng cho các tu sĩ có tên trong duyên phận. */
export const BONDS: BondDef[] = [
  { id: 'thien-khuyet', name: 'Thiên Khuyết Song Bích', heroes: ['van-trach', 'ninh-vo-tran'], label: '+8% Công, +8% Thủ', description: 'Một người giữ cổng trời, một người mở đường máu.', modifiers: { atkPct: 0.08, defPct: 0.08 } },
  { id: 'bang-lien', name: 'Băng Liên Đồng Tâm', heroes: ['to-mo-tuyet', 'ta-linh-nhi'], label: '+12% HP', description: 'Sen trắng nở giữa trời tuyết, năm nào hai người cũng hẹn.', modifiers: { hpPct: 0.12 } },
  { id: 'tinh-ha', name: 'Tinh Hà Vấn Đạo', heroes: ['lac-tinh-ha', 'diep-tinh-lam', 'hac-minh'], label: '+12% Công, +10 Nộ', description: 'Ba thầy trò cùng đọc một bầu sao, mỗi người thấy một kết cục.', modifiers: { atkPct: 0.12, startRage: 10 } },
  { id: 'xich-huyet', name: 'Xích Huyết Cuồng Ca', heroes: ['ky-thua-phong', 'huyet-vo-nhai'], label: '+10% Công', description: 'Uống chung một vò rượu, đánh chung một trận không đường lui.', modifiers: { atkPct: 0.1 } },
  { id: 'u-minh', name: 'U Minh Tam Sát', heroes: ['mac-han', 'huyen-da', 'da-mi-nuong'], label: '+10% Công, +8% chí mạng', description: 'Tiếng đàn dứt thì lửa lên, lửa tắt thì người đã chết.', modifiers: { atkPct: 0.1, crit: 0.08 } },
  { id: 'bach-cot', name: 'Bạch Cốt Dạ Yến', heroes: ['cot-lao', 'huyen-da'], label: '+10% HP', description: 'Lão già và chú sư trao đổi bí thuật bên ngọn đèn xương.', modifiers: { hpPct: 0.1 } },
  { id: 'nghich-menh', name: 'Nghịch Mệnh Tam Kiếm', heroes: ['doc-co-nghich', 'tham-vo-danh', 'tan-vo-nguyet'], label: '+10% Công, +10% HP', description: 'Ba kẻ bị xóa tên khỏi thiên bảng, cùng thề sửa lại nó.', modifiers: { atkPct: 0.1, hpPct: 0.1 } },
  { id: 'vong-xuyen', name: 'Mặc Quyển Vong Xuyên', heroes: ['bach-mac', 'lieu-vong-xuyen'], label: '+8% Tốc', description: 'Chàng vẽ con đò, nàng đưa hồn qua sông.', modifiers: { spdPct: 0.08 } },
  { id: 'bach-linh', name: 'Bách Linh Cộng Sinh', heroes: ['hoa-vo-tam', 'vien-thach', 'thanh-lan'], label: '+12% HP, +8% Thủ', description: 'Hoa mọc trên đá, đá nằm dưới nước, nước nuôi muôn hoa.', modifiers: { hpPct: 0.12, defPct: 0.08 } },
  { id: 'diep-vu', name: 'Điệp Vũ Phong Ca', heroes: ['mong-diep-nhi', 'phong-duc', 'co-thanh-y'], label: '+8% Công, +6% Tốc', description: 'Sáo cất lên, gió nổi, bướm múa.', modifiers: { atkPct: 0.08, spdPct: 0.06 } },
];

export const ROLES: Record<RoleId, { name: string; color: string }> = {
  guardian: { name: 'Hộ vệ', color: '#6FB4FF' },
  striker: { name: 'Đột kích', color: '#F07C72' },
  mage: { name: 'Pháp thuật', color: '#A88BF0' },
  support: { name: 'Trợ lực', color: '#F3C875' },
  controller: { name: 'Khống chế', color: '#D58BE8' },
  healer: { name: 'Trị liệu', color: '#5FD6A8' },
};

/** `stars` là số sao khi mới nhận. */
export const RARITIES: Record<Rarity, { name: string; rank: number; color: string; stars: number }> = {
  linh: { name: 'Linh', rank: 1, color: '#5FB8E8', stars: 1 },
  huyen: { name: 'Huyền', rank: 2, color: '#A67BF0', stars: 2 },
  thien: { name: 'Thiên', rank: 3, color: '#F3C04F', stars: 3 },
  thanh: { name: 'Thánh', rank: 4, color: '#FF5E57', stars: 4 },
};

export const STATUSES: Record<StatusId, StatusDef> = {
  stun: { id: 'stun', name: 'Choáng', kind: 'debuff', maxStacks: 1, skipsTurn: true, description: 'Mất lượt hành động.' },
  freeze: { id: 'freeze', name: 'Đóng băng', kind: 'debuff', maxStacks: 1, skipsTurn: true, description: 'Mất lượt hành động và không thể né tránh.' },
  silence: { id: 'silence', name: 'Câm lặng', kind: 'debuff', maxStacks: 1, description: 'Không thể dùng kỹ năng Nộ.' },
  burn: { id: 'burn', name: 'Thiêu đốt', kind: 'debuff', maxStacks: 1, tick: true, description: 'Mất HP đầu mỗi lượt.' },
  poison: { id: 'poison', name: 'Trúng độc', kind: 'debuff', maxStacks: 5, tick: true, description: 'Mất HP đầu mỗi lượt, cộng dồn tối đa 5 tầng.' },
  bleed: { id: 'bleed', name: 'Chảy máu', kind: 'debuff', maxStacks: 3, tick: true, description: 'Mất HP đầu mỗi lượt, cộng dồn tối đa 3 tầng.' },
  shield: { id: 'shield', name: 'Hộ thuẫn', kind: 'buff', maxStacks: 1, description: 'Hấp thụ sát thương trước HP.' },
  taunt: { id: 'taunt', name: 'Khiêu khích', kind: 'buff', maxStacks: 1, description: 'Đòn đơn thông thường của địch phải nhắm vào nhân vật này.' },
  counter: { id: 'counter', name: 'Phản kích', kind: 'buff', maxStacks: 1, description: 'Bị đánh trúng thì đánh trả ngay.' },
  immune: { id: 'immune', name: 'Miễn sát thương', kind: 'buff', maxStacks: 1, description: 'Không nhận sát thương từ mọi nguồn.' },
  undying: { id: 'undying', name: 'Bất tử', kind: 'buff', maxStacks: 1, description: 'HP không thể xuống dưới 1.' },
  lifesteal: { id: 'lifesteal', name: 'Hút máu', kind: 'buff', maxStacks: 1, description: 'Hồi HP theo sát thương gây ra.' },
  atkUp: { id: 'atkUp', name: 'Tăng công', kind: 'buff', maxStacks: 1, modifies: { stat: 'atk', sign: 1 }, description: 'Tăng Công kích.' },
  atkDown: { id: 'atkDown', name: 'Giảm công', kind: 'debuff', maxStacks: 1, modifies: { stat: 'atk', sign: -1 }, description: 'Giảm Công kích.' },
  defUp: { id: 'defUp', name: 'Tăng thủ', kind: 'buff', maxStacks: 1, modifies: { stat: 'def', sign: 1 }, description: 'Tăng Phòng thủ.' },
  defDown: { id: 'defDown', name: 'Giảm thủ', kind: 'debuff', maxStacks: 1, modifies: { stat: 'def', sign: -1 }, description: 'Giảm Phòng thủ.' },
  spdUp: { id: 'spdUp', name: 'Tăng tốc', kind: 'buff', maxStacks: 1, modifies: { stat: 'spd', sign: 1 }, description: 'Tăng Tốc độ từ vòng kế tiếp.' },
  spdDown: { id: 'spdDown', name: 'Giảm tốc', kind: 'debuff', maxStacks: 1, modifies: { stat: 'spd', sign: -1 }, description: 'Giảm Tốc độ từ vòng kế tiếp.' },
};

export const FORMATIONS: Record<FormationId, FormationDef> = {
  'huyen-son': {
    id: 'huyen-son', name: 'Huyền Sơn Trận', effect: '+15% Thủ hàng trước',
    description: 'Mượn thế núi, hàng trước vững như bàn thạch.', modifiers: { frontDefPct: 0.15 },
  },
  'luu-quang': {
    id: 'luu-quang', name: 'Lưu Quang Trận', effect: '+8% Tốc toàn đội',
    description: 'Thân pháp như ánh sáng, giành tiên cơ.', modifiers: { spdPct: 0.08 },
  },
  'thanh-moc-tran': {
    id: 'thanh-moc-tran', name: 'Thanh Mộc Trận', effect: '+20% hiệu quả trị liệu',
    description: 'Sinh khí lưu chuyển, hồi phục dồi dào.', modifiers: { healPct: 0.2 },
  },
};

export const TACTICS: Record<TacticId, { name: string; description: string }> = {
  balanced: { name: 'Đối vị', description: 'Đòn đơn đánh kẻ địch đứng cùng cột với mình.' },
  finish: { name: 'Kết liễu', description: 'Đòn đơn dồn vào kẻ địch còn ít HP nhất trong tầm.' },
  threat: { name: 'Diệt chủ lực', description: 'Đòn đơn dồn vào kẻ địch có Công cao nhất trong tầm.' },
};
