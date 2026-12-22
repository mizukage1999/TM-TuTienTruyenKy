import type { HeroDef } from '@/domain/types';
import {
  cleanse, damage, defineHero, detonate, dispel, grant, heal, healPct, inflict, modifier, rage, revive, shield, stats, when,
} from './kit';

const TIEN: HeroDef[] = [
  defineHero({
    id: 'van-trach', name: 'Vân Trạch', title: 'Trấn Thiên Thủ Tướng', faction: 'tien', role: 'guardian', specialty: 'Hộ thuẫn, khiêu khích', rarity: 'thien',
    story: 'Người giữ cổng trời Thiên Khuyết, một thuẫn chắn ngang vạn quân.',
    baseStats: stats(1980, 150, 200, 92, { res: 0.25, crit: 0.05 }),
    rage: { onHit: 14 },
    basic: { name: 'Trấn Nhạc Kích', vfx: 'gold', motion: 'melee', effects: [damage(1)] },
    ultimate: { name: 'Thiên Khuyết Trấn Thế', vfx: 'gold', target: 'enemy-front-row', effects: [damage(1.4), shield(0.12, 2, 'allies'), grant('taunt', 2, undefined, 'self')] },
    passives: [
      when('battleStart', 'Vân Thuẫn', [shield(0.08, 2, 'front-allies')]),
      when('lowHp', 'Bất Động', [healPct(0.15, 'self'), grant('defUp', 2, 0.4, 'self')], { below: 0.4, limit: 1 }),
    ],
  }),
  defineHero({
    id: 'ninh-vo-tran', name: 'Ninh Vô Trần', title: 'Nhất Kiếm Vô Trần', faction: 'tien', role: 'striker', specialty: 'Kiếm trận diện rộng', rarity: 'thanh',
    story: 'Kiếm tu trẻ nhất từng bước lên Thiên Kiếm Đài, kiếm tâm trong như băng.',
    baseStats: stats(1340, 262, 118, 112, { crit: 0.26, critDmg: 1.65 }),
    basic: { name: 'Thanh Phong Kiếm', vfx: 'sword', motion: 'melee', effects: [damage(1.05)] },
    ultimate: { name: 'Vạn Kiếm Quy Tông', vfx: 'sword', target: 'enemy-all', effects: [damage(1.4)] },
    passives: [
      when('crit', 'Kiếm Tâm', [rage(8, 'self')]),
      when('battleStart', 'Phá Vân', [grant('atkUp', 3, 0.15, 'self')]),
    ],
  }),
  defineHero({
    id: 'to-mo-tuyet', name: 'Tô Mộ Tuyết', title: 'Băng Ngọc Thánh Nữ', faction: 'tien', role: 'controller', specialty: 'Đóng băng, bảo hộ', rarity: 'thien',
    story: 'Tường băng của nàng chưa bao giờ vỡ trước khi người sau lưng được an toàn.',
    baseStats: stats(1520, 192, 140, 104, { res: 0.2 }),
    basic: { name: 'Hàn Tinh', vfx: 'ice', effects: [damage(0.95), inflict('spdDown', 0.3, 2, 0.15)] },
    ultimate: { name: 'Tuyết Vực Phong Thiên', vfx: 'ice', target: 'enemy-front-row', effects: [damage(1.1), inflict('freeze', 0.6, 1), shield(0.08, 2, 'allies')] },
    passives: [when('damaged', 'Hàn Khí Phản Phệ', [inflict('atkDown', 1, 2, 0.15, { scope: 'source' })], { chance: 0.35 })],
  }),
  defineHero({
    id: 'ta-linh-nhi', name: 'Tạ Linh Nhi', title: 'Bạch Liên Y Tiên', faction: 'tien', role: 'healer', specialty: 'Trị liệu, thanh tẩy', rarity: 'thien',
    story: 'Đi qua chiến trường nào, nơi ấy sen trắng nở trên đất cháy.',
    baseStats: stats(1380, 205, 118, 106, { res: 0.2, crit: 0.05 }),
    basic: { name: 'Liên Hoa Chỉ', vfx: 'wood', effects: [damage(0.85)] },
    ultimate: { name: 'Bách Hoa Hồi Xuân', vfx: 'wood', target: 'ally-all', effects: [heal(1.55), cleanse(2)] },
    passives: [
      when('turnStart', 'Liên Tâm', [heal(0.35, 'lowest-ally')]),
      when('allyDeath', 'Cứu Mệnh', [healPct(0.15, 'allies')], { limit: 1 }),
    ],
  }),
  defineHero({
    id: 'diep-tinh-lam', name: 'Diệp Tinh Lam', title: 'Tinh Bàn Tiểu Tiên', faction: 'tien', role: 'support', specialty: 'Tăng ích toàn đội', rarity: 'linh',
    story: 'Tinh bàn chỉ đâu, vận may theo đó. Nàng bảo thắng thì chắc chắn sẽ thắng.',
    baseStats: stats(1270, 190, 114, 116),
    basic: { name: 'Tinh Quang Đạn', vfx: 'gold', effects: [damage(0.9)] },
    ultimate: { name: 'Tinh Hà Hộ Mệnh', vfx: 'gold', target: 'ally-all', effects: [grant('atkUp', 2, 0.2), grant('defUp', 2, 0.2), rage(12)] },
    passives: [modifier('Cát Tinh', { type: 'teamCrit', amount: 0.06 })],
  }),
  defineHero({
    id: 'hac-minh', name: 'Hạc Minh', title: 'Cửu Tiêu Đạo Nhân', faction: 'tien', role: 'mage', specialty: 'Đánh hàng sau, xóa tăng ích', rarity: 'thien',
    story: 'Cưỡi hạc qua chín tầng mây, mỗi trăm năm mới xuống núi một lần để uống trà.',
    baseStats: stats(1210, 240, 106, 101, { crit: 0.15, res: 0.15 }),
    basic: { name: 'Hạc Vũ', vfx: 'sword', target: 'enemy-column', effects: [damage(0.65)] },
    ultimate: { name: 'Cửu Tiêu Hạc Lệ', vfx: 'thunder', target: 'enemy-back-row', effects: [damage(1.75), dispel(1)] },
    passives: [when('turnStart', 'Đạo Pháp Tự Nhiên', [rage(8, 'self')])],
  }),
];

const MA: HeroDef[] = [
  defineHero({
    id: 'ky-thua-phong', name: 'Kỷ Thừa Phong', title: 'Xích Long Thương', faction: 'ma', role: 'striker', specialty: 'Đơn mục tiêu, càng yếu càng mạnh', rarity: 'thien',
    story: 'Càng gần cửa tử càng cười lớn, mũi thương chưa từng lùi nửa bước.',
    baseStats: stats(1560, 226, 140, 104, { crit: 0.16 }),
    basic: { name: 'Liệt Diễm Thương', vfx: 'fire', motion: 'melee', effects: [damage(1.05)] },
    ultimate: { name: 'Long Thương Phá Trận', vfx: 'fire', motion: 'melee', effects: [damage(3.2, { lifesteal: 0.4 })] },
    passives: [
      modifier('Tử Chiến', { type: 'lowHpDamage', below: 0.5, pct: 0.25 }),
      when('kill', 'Nhiệt Huyết', [healPct(0.15, 'self')]),
    ],
  }),
  defineHero({
    id: 'mac-han', name: 'Mặc Hàn', title: 'Vô Ảnh Thích Khách', faction: 'ma', role: 'striker', specialty: 'Kết liễu', rarity: 'thien',
    story: 'Không ai thấy mặt hắn hai lần. Lần đầu là lúc nhận lệnh, lần sau là lúc đã chết.',
    baseStats: stats(1160, 252, 98, 122, { crit: 0.24, critDmg: 1.7, eva: 0.12 }),
    rage: { onKill: 50 },
    basic: { name: 'Ảnh Nhận', vfx: 'shadow', motion: 'melee', effects: [damage(1.05)] },
    ultimate: { name: 'Vô Ảnh Tuyệt Sát', vfx: 'shadow', motion: 'melee', target: 'enemy-weakest', effects: [damage(2.9, { execute: { below: 0.4, bonus: 0.5 } })] },
    passives: [when('basic', 'Ẩn Nhận', [inflict('bleed', 1, 2, 0.25)], { chance: 0.45 })],
  }),
  defineHero({
    id: 'huyen-da', name: 'Huyền Dạ', title: 'Minh Hỏa Chú Sư', faction: 'ma', role: 'mage', specialty: 'Sát thương duy trì', rarity: 'thien',
    story: 'Thắp minh hỏa bằng oán niệm, để kẻ thù cháy từ trong hồn phách.',
    baseStats: stats(1230, 238, 104, 101),
    basic: { name: 'Quỷ Hỏa', vfx: 'fire', effects: [damage(0.8), inflict('burn', 0.6, 2, 0.3)] },
    ultimate: { name: 'U Minh Luyện Ngục', vfx: 'poison', target: 'enemy-all', effects: [damage(0.75), inflict('poison', 1, 3, 0.13, { stacks: 2 }), detonate(1)] },
    passives: [modifier('Oán Niệm', { type: 'dotAmp', pct: 0.3 })],
  }),
  defineHero({
    id: 'huyet-vo-nhai', name: 'Huyết Vô Nhai', title: 'Huyết Hải Cuồng Đồ', faction: 'ma', role: 'guardian', specialty: 'Hút máu, bất tử', rarity: 'thanh',
    story: 'Bị chém trăm nhát ở Huyết Hải, đứng dậy và hỏi còn ai muốn thử nhát thứ một trăm lẻ một.',
    baseStats: stats(2080, 196, 158, 94, { res: 0.18 }),
    rage: { onHit: 13 },
    basic: { name: 'Huyết Đao', vfx: 'blood', motion: 'melee', effects: [damage(1, { lifesteal: 0.25 })] },
    ultimate: { name: 'Huyết Hải Cuồng Đao', vfx: 'blood', motion: 'melee', target: 'enemy-front-row', effects: [damage(1.6, { lifesteal: 0.35 })] },
    passives: [
      when('lowHp', 'Huyết Hải Bất Diệt', [grant('undying', 1, undefined, 'self'), grant('lifesteal', 3, 0.4, 'self')], { below: 0.35, limit: 1 }),
      when('damaged', 'Huyết Nộ', [rage(8, 'self')], { chance: 0.3 }),
    ],
  }),
  defineHero({
    id: 'da-mi-nuong', name: 'Dạ Mị Nương', title: 'Hồng Ti Yêu Cơ', faction: 'ma', role: 'controller', specialty: 'Câm lặng, rút Nộ', rarity: 'thien',
    story: 'Sợi tơ đỏ trên tay nàng từng buộc lấy chín vị tông chủ, không ai muốn gỡ.',
    baseStats: stats(1280, 214, 110, 114, { res: 0.15 }),
    basic: { name: 'Hồng Ti', vfx: 'shadow', effects: [damage(0.9)] },
    ultimate: { name: 'Huyết Ti Triền Hồn', vfx: 'blood', target: 'enemy-back-row', effects: [damage(1.2), rage(-25), inflict('silence', 0.75, 2)] },
    passives: [when('basic', 'Mị Hoặc', [inflict('atkDown', 1, 2, 0.2)], { chance: 0.35 })],
  }),
  defineHero({
    id: 'cot-lao', name: 'Cốt Lão', title: 'Bạch Cốt Lão Nhân', faction: 'ma', role: 'healer', specialty: 'Trị liệu, hút máu đồng đội', rarity: 'huyen',
    story: 'Lão không cứu người, lão chỉ chưa cho phép họ chết.',
    baseStats: stats(1330, 188, 112, 97, { crit: 0.05, res: 0.18 }),
    basic: { name: 'Cốt Trượng', vfx: 'poison', effects: [damage(0.8), inflict('poison', 0.4, 2, 0.12)] },
    ultimate: { name: 'Tế Cốt Đại Pháp', vfx: 'blood', target: 'ally-all', effects: [heal(1.3), grant('lifesteal', 2, 0.2)] },
    passives: [
      when('allyDeath', 'Tụ Hồn', [healPct(0.1, 'allies')], { limit: 2 }),
      when('death', 'Thi Bạo', [damage(0.8, { scope: 'enemies' })], { limit: 1 }),
    ],
  }),
];

const NGHICH: HeroDef[] = [
  defineHero({
    id: 'tan-vo-nguyet', name: 'Tần Vô Nguyệt', title: 'Huyễn Nguyệt Ma Cơ', faction: 'nghich', role: 'controller', specialty: 'Choáng diện rộng', rarity: 'thanh',
    story: 'Một cái phất quạt, người trong mộng chẳng còn phân biệt được địch ta.',
    baseStats: stats(1300, 218, 115, 118, { res: 0.2 }),
    basic: { name: 'Nguyệt Nhận', vfx: 'shadow', effects: [damage(0.95)] },
    ultimate: { name: 'Vô Nguyệt Huyễn Cảnh', vfx: 'shadow', target: 'enemy-all', effects: [damage(0.9), inflict('stun', 0.45, 1)] },
    passives: [modifier('Mộng Yểm', { type: 'afflictedDamage', pct: 0.3, statuses: ['stun', 'silence', 'freeze'] })],
  }),
  defineHero({
    id: 'lac-tinh-ha', name: 'Lạc Tinh Hà', title: 'Cửu Thiên Tinh Quân', faction: 'nghich', role: 'mage', specialty: 'Sát thương toàn sân', rarity: 'thanh',
    story: 'Đọc được quỹ đạo của sao, cũng gọi được sao rơi.',
    baseStats: stats(1200, 266, 98, 103, { crit: 0.18 }),
    basic: { name: 'Tinh Mang', vfx: 'thunder', target: 'enemy-random', hits: 2, effects: [damage(0.55)] },
    ultimate: { name: 'Cửu Thiên Tinh Vẫn', vfx: 'thunder', target: 'enemy-all', effects: [damage(1.4, { ignoreDef: 0.25 })] },
    passives: [when('turnStart', 'Tụ Tinh', [rage(8, 'self')])],
  }),
  defineHero({
    id: 'bach-mac', name: 'Bạch Mặc', title: 'Thủy Mặc Trận Sư', faction: 'nghich', role: 'support', specialty: 'Phá giải, giảm thủ', rarity: 'huyen',
    story: 'Vẽ đất làm lao, vẩy mực thành trận. Nụ cười nào cũng giấu một nét bút.',
    baseStats: stats(1290, 208, 120, 109),
    basic: { name: 'Phá Mặc', vfx: 'ink', effects: [damage(0.95)] },
    ultimate: { name: 'Mặc Nhiễm Sơn Hà', vfx: 'ink', target: 'enemy-all', effects: [dispel(2), damage(0.8), inflict('defDown', 0.75, 2, 0.25)] },
    passives: [when('basic', 'Phong Bút', [inflict('silence', 1, 1)], { chance: 0.35 })],
  }),
  defineHero({
    id: 'doc-co-nghich', name: 'Độc Cô Nghịch', title: 'Nghịch Thiên Kiếm Chủ', faction: 'nghich', role: 'guardian', specialty: 'Phản kích', rarity: 'thanh',
    story: 'Trời bảo quỳ, hắn cắm kiếm xuống đất và đứng thẳng thêm ba trăm năm.',
    baseStats: stats(1900, 204, 176, 90, { res: 0.22, crit: 0.1 }),
    rage: { onHit: 14, onBasic: 30 },
    basic: { name: 'Trọng Kiếm', vfx: 'shadow', motion: 'melee', effects: [damage(1)] },
    ultimate: { name: 'Nghịch Thiên Kiếm Trủng', vfx: 'shadow', target: 'enemy-front-row', effects: [damage(1.4), grant('counter', 2, 0.8, 'self'), grant('taunt', 2, undefined, 'self')] },
    passives: [
      when('battleStart', 'Bất Khuất', [grant('counter', 3, 0.5, 'self')]),
      when('lowHp', 'Nghịch Mệnh', [grant('immune', 1, undefined, 'self')], { below: 0.3, limit: 1 }),
    ],
  }),
  defineHero({
    id: 'tham-vo-danh', name: 'Thẩm Vô Danh', title: 'Tàn Kiếm Khách', faction: 'nghich', role: 'striker', specialty: 'Diệt chủ lực địch', rarity: 'thien',
    story: 'Bỏ tên họ ở chân núi, chỉ mang theo thanh kiếm gãy và một món nợ.',
    baseStats: stats(1290, 246, 112, 117, { crit: 0.22, critDmg: 1.6, eva: 0.08 }),
    basic: { name: 'Đoản Ảnh', vfx: 'sword', motion: 'melee', effects: [damage(1.05)] },
    ultimate: { name: 'Nhất Niệm Đoạn Không', vfx: 'sword', motion: 'melee', target: 'enemy-strongest', effects: [damage(2.7, { ignoreDef: 0.4 })] },
    passives: [
      when('ultimate', 'Dư Niệm', [rage(25, 'self')]),
      when('battleStart', 'Tàn Ảnh', [grant('spdUp', 3, 0.2, 'self')]),
    ],
  }),
  defineHero({
    id: 'lieu-vong-xuyen', name: 'Liễu Vong Xuyên', title: 'Dẫn Hồn Độ Nương', faction: 'nghich', role: 'healer', specialty: 'Hồi sinh', rarity: 'thanh',
    story: 'Cầm đèn đứng bên sông Vong Xuyên, ai nàng chưa gật đầu thì chưa được qua.',
    baseStats: stats(1320, 206, 116, 105, { crit: 0.05, res: 0.22 }),
    basic: { name: 'Minh Đăng', vfx: 'shadow', effects: [damage(0.8)] },
    ultimate: { name: 'Vong Xuyên Dẫn Độ', vfx: 'shadow', target: 'ally-all', effects: [revive(0.35, 1), heal(1.25)] },
    passives: [
      when('allyDeath', 'Dẫn Hồn', [rage(30, 'self')], { limit: 3 }),
      when('death', 'Luân Hồi', [revive(0.3, 1, 'self')], { limit: 1 }),
    ],
  }),
];

const DI: HeroDef[] = [
  defineHero({
    id: 'co-thanh-y', name: 'Cố Thanh Y', title: 'Trúc Lâm Nhạc Sĩ', faction: 'di', role: 'support', specialty: 'Tăng tốc, cấp Nộ', rarity: 'thien',
    story: 'Tiếng sáo trúc khơi dậy linh khí trong kinh mạch đồng đội.',
    baseStats: stats(1310, 196, 116, 124),
    basic: { name: 'Trúc Diệp Âm', vfx: 'wood', effects: [damage(0.9)] },
    ultimate: { name: 'Vạn Mộc Tranh Vinh', vfx: 'wood', target: 'ally-all', effects: [grant('spdUp', 2, 0.2), grant('atkUp', 2, 0.2), heal(0.6)] },
    passives: [when('battleStart', 'Dẫn Khí', [rage(12, 'allies')])],
  }),
  defineHero({
    id: 'hoa-vo-tam', name: 'Hoa Vô Tâm', title: 'Bách Hoa Tiểu Linh', faction: 'di', role: 'healer', specialty: 'Trị liệu, tăng thủ', rarity: 'huyen',
    story: 'Mầm hoa tu thành hình người, chưa hiểu vì sao người ta khóc khi hoa nở.',
    baseStats: stats(1360, 186, 118, 102, { crit: 0.05, res: 0.15 }),
    basic: { name: 'Phấn Vũ', vfx: 'wood', effects: [damage(0.8)] },
    ultimate: { name: 'Xuân Ý Mãn Viên', vfx: 'wood', target: 'ally-all', effects: [heal(1.3), grant('defUp', 2, 0.2)] },
    passives: [when('turnStart', 'Sinh Cơ', [healPct(0.02, 'allies')])],
  }),
  defineHero({
    id: 'thanh-lan', name: 'Thanh Lân', title: 'Thương Hải Long Tử', faction: 'di', role: 'controller', specialty: 'Đóng băng toàn sân', rarity: 'thanh',
    story: 'Long tử trốn khỏi thủy cung, mang theo cả một góc biển trong tay áo.',
    baseStats: stats(1460, 214, 134, 110, { res: 0.22 }),
    basic: { name: 'Thủy Tiễn', vfx: 'ice', effects: [damage(0.95)] },
    ultimate: { name: 'Thương Hải Long Ngâm', vfx: 'ice', target: 'enemy-all', effects: [damage(0.85), inflict('freeze', 0.4, 1), inflict('spdDown', 0.7, 2, 0.2)] },
    passives: [
      modifier('Long Lân', { type: 'damageReduction', pct: 0.12 }),
      when('damaged', 'Thủy Kính', [inflict('spdDown', 1, 2, 0.15, { scope: 'source' })], { chance: 0.25 }),
    ],
  }),
  defineHero({
    id: 'vien-thach', name: 'Viên Thạch', title: 'Hộ Sơn Linh Viên', faction: 'di', role: 'guardian', specialty: 'Tự hồi, khiêu khích', rarity: 'huyen',
    story: 'Ngủ quên trên đỉnh núi đến khi rêu phủ kín lưng, tỉnh dậy vì có kẻ giẫm lên hoa.',
    baseStats: stats(2020, 152, 186, 86, { res: 0.2, crit: 0.05 }),
    rage: { onHit: 14 },
    basic: { name: 'Thạch Quyền', vfx: 'gold', motion: 'melee', effects: [damage(0.95)] },
    ultimate: { name: 'Sơn Nhạc Hộ Linh', vfx: 'shield', target: 'self', effects: [shield(0.25, 2), grant('taunt', 2), grant('counter', 2, 0.6)] },
    passives: [
      modifier('Thạch Bì', { type: 'damageReduction', pct: 0.1 }),
      when('turnStart', 'Linh Nhục', [healPct(0.04, 'self')]),
    ],
    scale: 1.06,
  }),
  defineHero({
    id: 'mong-diep-nhi', name: 'Mộng Điệp Nhi', title: 'Huyễn Mộng Điệp Tiên', faction: 'di', role: 'mage', specialty: 'Liên kích ngẫu nhiên', rarity: 'thien',
    story: 'Không rõ nàng là người mơ thành bướm, hay là bướm đang mơ thấy ngươi.',
    baseStats: stats(1170, 240, 100, 115, { eva: 0.1 }),
    basic: { name: 'Điệp Phấn', vfx: 'poison', effects: [damage(0.8), inflict('poison', 0.5, 2, 0.13)] },
    ultimate: { name: 'Mộng Điệp Thiên Vũ', vfx: 'shadow', target: 'enemy-random', hits: 5, effects: [damage(0.95), inflict('silence', 0.4, 1)] },
    passives: [when('lowHp', 'Phá Kén', [grant('immune', 1, undefined, 'self'), healPct(0.2, 'self')], { below: 0.35, limit: 1 })],
  }),
  defineHero({
    id: 'phong-duc', name: 'Phong Dực', title: 'Vân Dực Hiệp Khách', faction: 'di', role: 'striker', specialty: 'Đột kích hàng sau', rarity: 'linh',
    story: 'Đôi cánh lành lại từ ba lần gãy, lần nào hắn cũng bay cao hơn.',
    baseStats: stats(1230, 226, 106, 121, { crit: 0.18, eva: 0.09 }),
    basic: { name: 'Phong Nhận', vfx: 'wood', motion: 'melee', target: 'enemy-back', effects: [damage(0.9)] },
    ultimate: { name: 'Phong Quyển Tàn Vân', vfx: 'wood', motion: 'melee', target: 'enemy-column', effects: [damage(1.85), inflict('bleed', 0.7, 2, 0.25)] },
    passives: [when('battleStart', 'Thuận Phong', [grant('spdUp', 2, 0.12, 'allies')])],
  }),
];

export const HEROES: HeroDef[] = [...TIEN, ...MA, ...NGHICH, ...DI];

/** Có sẵn khi bắt đầu. Những người còn lại gia nhập khi vượt ải. */
export const STARTER_HEROES = ['ninh-vo-tran', 'van-trach', 'ky-thua-phong', 'ta-linh-nhi', 'bach-mac', 'diep-tinh-lam', 'mac-han', 'phong-duc'];
export const DEFAULT_SLOTS = ['ninh-vo-tran', 'van-trach', 'ky-thua-phong', 'ta-linh-nhi', 'bach-mac', 'diep-tinh-lam'];
