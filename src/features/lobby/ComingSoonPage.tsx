import { Hourglass } from 'lucide-react';
import { Link } from 'react-router';

export const FEATURES = {
  cultivation: { name: 'Tu Luyện', plan: 'Đột phá cảnh giới, Thiên Kiếp và tu luyện chuyên sâu.' },
  bag: { name: 'Túi Đồ', plan: 'Cất giữ trang bị, pháp bảo và nguyên liệu thu được từ các ải.' },
  achievements: { name: 'Thành Tựu', plan: 'Ghi lại các cột mốc trên đường tu tiên và phần thưởng tương ứng.' },
  sect: { name: 'Tông Môn', plan: 'Lập tông môn, cùng đồng đạo xây dựng và thảo phạt boss. Cần máy chủ.' },
  quests: { name: 'Nhiệm Vụ', plan: 'Nhiệm vụ ngày và nhiệm vụ tuần.' },
  events: { name: 'Sự Kiện', plan: 'Các hoạt động theo thời gian. Cần máy chủ.' },
  shop: { name: 'Cửa Hàng', plan: 'Đổi vàng và linh thạch lấy vật phẩm.' },
  summon: { name: 'Tầm Tiên Đài', plan: 'Chiêu mộ tu sĩ, banner, tỷ lệ và bảo đảm lượt.' },
  arena: { name: 'Đấu Trường', plan: 'Khiêu chiến đội hình đối thủ và xếp hạng. Bản đầu dùng bot lưu sẵn, PvP thật cần máy chủ.' },
  boss: { name: 'Boss', plan: 'Boss cá nhân, boss tông môn và xếp hạng sát thương.' },
  explore: { name: 'Thám Hiểm', plan: 'Khám phá địa điểm, rương, cơ duyên và sự kiện ngẫu nhiên.' },
  companion: { name: 'Đạo Lữ', plan: 'Kết nối hai tài khoản, nhiệm vụ chung và hiệu ứng hỗ trợ. Cần máy chủ.' },
  stars: { name: 'Tăng Sao', plan: 'Dùng mảnh tướng để tăng sao và mở nội tại.' },
  gear: { name: 'Trang Bị', plan: 'Cường hóa trang bị và pháp bảo cho từng tu sĩ.' },
} as const;

export type FeatureId = keyof typeof FEATURES;

export function ComingSoonContent({ feature }: { feature: FeatureId }) {
  return (
    <div className="py-4 text-center">
      <Hourglass size={44} strokeWidth={1.4} className="mx-auto text-gold-2" />
      <p className="mt-4 text-lg font-bold">Đang phát triển</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-mist">
        Tính năng này chưa có trong phiên bản hiện tại. Dự kiến: {FEATURES[feature].plan}
      </p>
    </div>
  );
}

export function ComingSoonPage({ feature }: { feature: FeatureId }) {
  return (
    <div className="grid h-full place-items-center overflow-y-auto p-4">
      <section className="panel corners pop-in w-full max-w-lg p-8 text-center">
        <h1 className="text-gold text-2xl font-extrabold">{FEATURES[feature].name}</h1>
        <ComingSoonContent feature={feature} />
        <Link to="/" className="btn btn-blue mt-3">
          Về Đại Sảnh
        </Link>
      </section>
    </div>
  );
}
