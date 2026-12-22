import type { ChapterDef, FormationId, StageDef } from '@/domain/types';

interface StageInput {
  name: string;
  /** Sáu ô theo thứ tự: ba hàng trước, ba hàng sau. Boss đứng ô 1. */
  enemies: [string, string, string, string, string, string];
  formation?: FormationId;
  hero?: string;
}

type ChapterInput = Omit<ChapterDef, 'number' | 'stages'> & { stages: StageInput[] };

const CHAPTER_DATA: ChapterInput[] = [
  {
    id: 'linh-coc', name: 'Linh Cốc Dị Biến', tint: { color: 0x101a35, alpha: 0 },
    story: 'Linh khí dưới thung lũng bỗng đục ngầu. Yêu vật từng hiền lành nay lao vào mọi kẻ đi qua.',
    stages: [
      { name: 'Cửa Cốc', enemies: ['lang-yeu', 'thach-linh', 'lang-yeu', 'hoa-linh', 'hoa-ho', 'hoa-linh'], hero: 'co-thanh-y' },
      { name: 'Suối Đục', enemies: ['lang-yeu', 'lang-yeu', 'thach-linh', 'hoa-ho', 'hoa-linh', 'hoa-ho'], hero: 'vien-thach' },
      { name: 'Rừng Hồ Hỏa', enemies: ['thach-linh', 'lang-yeu', 'thach-linh', 'hoa-ho', 'hoa-ho', 'hoa-linh'] },
      { name: 'Vườn Mẫu Đơn', enemies: ['lang-yeu', 'thach-linh', 'lang-yeu', 'hoa-linh', 'hoa-ho', 'hoa-ho'], formation: 'thanh-moc-tran', hero: 'hoa-vo-tam' },
      { name: 'Cổ Trận Đá', enemies: ['thach-linh', 'thach-linh', 'thach-linh', 'hoa-ho', 'hoa-linh', 'hoa-ho'], formation: 'huyen-son' },
      { name: 'Hang Lang Vương', enemies: ['thach-linh', 'lang-yeu', 'lang-yeu', 'hoa-ho', 'hoa-linh', 'hoa-ho'], formation: 'luu-quang', hero: 'to-mo-tuyet' },
    ],
  },
  {
    id: 'doc-dam', name: 'Hắc Phong Độc Đàm', tint: { color: 0x0b3a35, alpha: 0.32 },
    story: 'Dòng nước đục chảy ra từ một đầm độc. Xà Cơ ngồi giữa đầm, chờ xem ai dám bước tới.',
    stages: [
      { name: 'Cổ Đạo Sương Mù', enemies: ['thach-linh', 'lang-yeu', 'vien-thach', 'xa-co', 'hoa-linh', 'hoa-ho'], hero: 'hac-minh' },
      { name: 'Bãi Xương Cá', enemies: ['lang-yeu', 'vien-thach', 'phong-duc', 'hoa-ho', 'hoa-vo-tam', 'xa-co'] },
      { name: 'Rừng Bướm Đêm', enemies: ['vien-thach', 'phong-duc', 'lang-yeu', 'mong-diep-nhi', 'hoa-vo-tam', 'hoa-ho'], formation: 'luu-quang', hero: 'mong-diep-nhi' },
      { name: 'Bến Trúc Lạnh', enemies: ['phong-duc', 'thach-linh', 'vien-thach', 'co-thanh-y', 'hoa-vo-tam', 'mong-diep-nhi'], formation: 'thanh-moc-tran' },
      { name: 'Đầm Ba Tầng', enemies: ['vien-thach', 'thanh-lan', 'thach-linh', 'mong-diep-nhi', 'hoa-linh', 'xa-co'], formation: 'huyen-son' },
      { name: 'Ngai Xà Cơ', enemies: ['vien-thach', 'xa-co', 'phong-duc', 'thanh-lan', 'hoa-vo-tam', 'co-thanh-y'], formation: 'huyen-son', hero: 'thanh-lan' },
    ],
  },
  {
    id: 'huyet-tong', name: 'Huyết Ma Tông', tint: { color: 0x5a0d1c, alpha: 0.32 },
    story: 'Chất độc trong đầm có dấu ấn Huyết Ma Tông. Sơn môn mở toang, như thể đã đợi sẵn.',
    stages: [
      { name: 'Sơn Môn Đỏ', enemies: ['lang-yeu', 'ky-thua-phong', 'lang-yeu', 'huyen-da', 'cot-lao', 'hoa-ho'], hero: 'cot-lao' },
      { name: 'Hành Lang Minh Hỏa', enemies: ['ky-thua-phong', 'thach-linh', 'mac-han', 'huyen-da', 'cot-lao', 'huyen-da'], hero: 'huyen-da' },
      { name: 'Đài Hồng Ti', enemies: ['lang-yeu', 'ky-thua-phong', 'mac-han', 'da-mi-nuong', 'cot-lao', 'huyen-da'], formation: 'luu-quang', hero: 'da-mi-nuong' },
      { name: 'Hầm Bạch Cốt', enemies: ['thach-linh', 'huyet-vo-nhai', 'lang-yeu', 'huyen-da', 'cot-lao', 'xa-co'], formation: 'thanh-moc-tran' },
      { name: 'Ám Sát Trong Đêm', enemies: ['mac-han', 'ky-thua-phong', 'mac-han', 'da-mi-nuong', 'cot-lao', 'huyen-da'], formation: 'luu-quang' },
      { name: 'Huyết Hải', enemies: ['ky-thua-phong', 'huyet-vo-nhai', 'mac-han', 'huyen-da', 'cot-lao', 'da-mi-nuong'], formation: 'huyen-son', hero: 'huyet-vo-nhai' },
    ],
  },
  {
    id: 'thien-mon', name: 'Nghịch Thiên Môn', tint: { color: 0x2a1260, alpha: 0.34 },
    story: 'Phong ấn dưới Thiên Môn đã nứt. Những kẻ nghịch mệnh chặn đường, và sau lưng họ là Ma Tôn.',
    stages: [
      { name: 'Bậc Thang Gãy', enemies: ['tham-vo-danh', 'thach-linh', 'ky-thua-phong', 'bach-mac', 'cot-lao', 'huyen-da'], hero: 'tham-vo-danh' },
      { name: 'Tinh Đài Đổ', enemies: ['tham-vo-danh', 'huyet-vo-nhai', 'mac-han', 'lac-tinh-ha', 'cot-lao', 'bach-mac'], hero: 'lac-tinh-ha' },
      { name: 'Kiếm Trủng', enemies: ['tham-vo-danh', 'doc-co-nghich', 'mac-han', 'bach-mac', 'cot-lao', 'lac-tinh-ha'], formation: 'huyen-son', hero: 'doc-co-nghich' },
      { name: 'Bến Vong Xuyên', enemies: ['huyet-vo-nhai', 'doc-co-nghich', 'tham-vo-danh', 'da-mi-nuong', 'lieu-vong-xuyen', 'lac-tinh-ha'], formation: 'thanh-moc-tran', hero: 'lieu-vong-xuyen' },
      { name: 'Huyễn Nguyệt Đài', enemies: ['tham-vo-danh', 'doc-co-nghich', 'huyet-vo-nhai', 'tan-vo-nguyet', 'lieu-vong-xuyen', 'lac-tinh-ha'], formation: 'luu-quang', hero: 'tan-vo-nguyet' },
      { name: 'Ma Tôn Phá Ấn', enemies: ['doc-co-nghich', 'ma-ton', 'huyet-vo-nhai', 'tan-vo-nguyet', 'lieu-vong-xuyen', 'da-mi-nuong'], formation: 'huyen-son' },
    ],
  },
];

let count = 0;

export const CHAPTERS: ChapterDef[] = CHAPTER_DATA.map((chapter, chapterIndex) => ({
  ...chapter,
  number: chapterIndex + 1,
  stages: chapter.stages.map((input, index): StageDef => {
    const number = ++count;
    const boss = index === chapter.stages.length - 1;
    const level = 1 + Math.round((number - 1) * 1.15);
    const stars = 1 + chapterIndex;
    return {
      id: `${chapterIndex + 1}-${index + 1}`,
      code: `${chapterIndex + 1}-${index + 1}`,
      number,
      chapterId: chapter.id,
      name: input.name,
      boss,
      enemies: input.enemies.map((heroId, slot) => ({ slot, heroId, level: level + (boss && slot === 1 ? 3 : 0), stars: stars + (boss && slot === 1 ? 1 : 0) })),
      formationId: input.formation,
      rewards: { gold: 1200 + number * 600, essence: 900 + number * 450 },
      firstClear: { spiritStones: boss ? 150 : 50, heroId: input.hero },
    };
  }),
}));

export const STAGES: StageDef[] = CHAPTERS.flatMap((chapter) => chapter.stages);
