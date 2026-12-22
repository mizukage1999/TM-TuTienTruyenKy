import type { FactionId, FormationDef, FormationId, Rarity, RoleId, StatusDef, StatusId } from '@/domain/types';

export const FACTIONS: Record<FactionId, { name: string; color: string; trait: string }> = {
  'thien-khuyet': { name: 'Thiên Khuyết', color: '#6FB4FF', trait: 'Chính diện giao phong, công thủ vững vàng.' },
  'u-minh': { name: 'U Minh', color: '#B48CFF', trait: 'Ám sát, nguyền rủa và bào mòn sinh lực.' },
  'thanh-moc': { name: 'Thanh Mộc', color: '#5FD6A8', trait: 'Hồi phục, che chở và nuôi dưỡng linh khí.' },
  'tinh-hai': { name: 'Tinh Hải', color: '#F3C875', trait: 'Tinh thuật diện rộng và khống chế thế trận.' },
};

export const ROLES: Record<RoleId, { name: string; color: string }> = {
  guardian: { name: 'Hộ vệ', color: '#6FB4FF' },
  striker: { name: 'Đột kích', color: '#F07C72' },
  mage: { name: 'Pháp thuật', color: '#A88BF0' },
  support: { name: 'Trợ lực', color: '#F3C875' },
  controller: { name: 'Khống chế', color: '#D58BE8' },
  healer: { name: 'Trị liệu', color: '#5FD6A8' },
};

export const RARITIES: Record<Rarity, { rank: number; color: string }> = {
  SR: { rank: 1, color: '#9275E7' },
  SSR: { rank: 2, color: '#F3C875' },
  UR: { rank: 3, color: '#F07C72' },
};

export const STATUSES: Record<StatusId, StatusDef> = {
  stun: { id: 'stun', name: 'Choáng', kind: 'debuff', maxStacks: 1, description: 'Bỏ lượt hành động.' },
  silence: { id: 'silence', name: 'Câm lặng', kind: 'debuff', maxStacks: 1, description: 'Không thể dùng Tuyệt Kỹ.' },
  burn: { id: 'burn', name: 'Thiêu đốt', kind: 'debuff', maxStacks: 1, tick: true, description: 'Mất HP đầu mỗi lượt.' },
  poison: { id: 'poison', name: 'Trúng độc', kind: 'debuff', maxStacks: 5, tick: true, description: 'Mất HP đầu mỗi lượt, cộng dồn tối đa 5 tầng.' },
  bleed: { id: 'bleed', name: 'Chảy máu', kind: 'debuff', maxStacks: 3, tick: true, description: 'Mất HP đầu mỗi lượt, cộng dồn tối đa 3 tầng.' },
  shield: { id: 'shield', name: 'Hộ thuẫn', kind: 'buff', maxStacks: 1, description: 'Hấp thụ sát thương trước HP.' },
  taunt: { id: 'taunt', name: 'Khiêu khích', kind: 'buff', maxStacks: 1, description: 'Đòn đơn thông thường của địch phải nhắm vào nhân vật này.' },
  atkUp: { id: 'atkUp', name: 'Tăng công', kind: 'buff', maxStacks: 1, modifies: { stat: 'atk', sign: 1 }, description: 'Tăng Công kích.' },
  atkDown: { id: 'atkDown', name: 'Giảm công', kind: 'debuff', maxStacks: 1, modifies: { stat: 'atk', sign: -1 }, description: 'Giảm Công kích.' },
  defUp: { id: 'defUp', name: 'Tăng thủ', kind: 'buff', maxStacks: 1, modifies: { stat: 'def', sign: 1 }, description: 'Tăng Phòng thủ.' },
  defDown: { id: 'defDown', name: 'Giảm thủ', kind: 'debuff', maxStacks: 1, modifies: { stat: 'def', sign: -1 }, description: 'Giảm Phòng thủ.' },
  spdUp: { id: 'spdUp', name: 'Tăng tốc', kind: 'buff', maxStacks: 1, modifies: { stat: 'spd', sign: 1 }, description: 'Tăng Tốc độ từ vòng kế tiếp.' },
  spdDown: { id: 'spdDown', name: 'Giảm tốc', kind: 'debuff', maxStacks: 1, modifies: { stat: 'spd', sign: -1 }, description: 'Giảm Tốc độ từ vòng kế tiếp.' },
};

export const FORMATIONS: Record<FormationId, FormationDef> = {
  'huyen-son': {
    id: 'huyen-son',
    name: 'Huyền Sơn Trận',
    effect: '+15% Phòng thủ hàng trước',
    description: 'Mượn thế núi, hàng trước vững như bàn thạch.',
    modifiers: { frontDefPct: 0.15 },
  },
  'luu-quang': {
    id: 'luu-quang',
    name: 'Lưu Quang Trận',
    effect: '+8% Tốc độ toàn đội',
    description: 'Thân pháp như ánh sáng, giành tiên cơ.',
    modifiers: { spdPct: 0.08 },
  },
  'thanh-moc-tran': {
    id: 'thanh-moc-tran',
    name: 'Thanh Mộc Trận',
    effect: '+20% hiệu quả trị liệu',
    description: 'Sinh khí lưu chuyển, hồi phục dồi dào.',
    modifiers: { healPct: 0.2 },
  },
};

/** Cộng hưởng tính riêng cho từng phe; các phe đạt mốc được cộng dồn. */
export const RESONANCE = [
  { count: 2, label: '+3% HP toàn đội', modifiers: { hpPct: 0.03 } },
  { count: 4, label: '+5% Công toàn đội', modifiers: { atkPct: 0.05 } },
] as const;
