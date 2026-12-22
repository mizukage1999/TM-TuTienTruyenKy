import { Hourglass } from 'lucide-react';
import { Link } from 'react-router';

export const FEATURES = {
  cultivation: { name: 'Tu Luyện', plan: 'Nâng cấp độ, tăng sao và đột phá cảnh giới cho từng tướng.' },
  bag: { name: 'Túi Đồ', plan: 'Cất giữ trang bị, pháp bảo và nguyên liệu thu được từ các ải.' },
  achievements: { name: 'Thành Tựu', plan: 'Ghi lại các cột mốc trên đường tu tiên và phần thưởng tương ứng.' },
  sect: { name: 'Tông Môn', plan: 'Lập tông môn, cùng đồng đạo xây dựng và thảo phạt boss. Cần máy chủ.' },
  quests: { name: 'Nhiệm Vụ', plan: 'Nhiệm vụ ngày và nhiệm vụ tuần.' },
  events: { name: 'Sự Kiện', plan: 'Các hoạt động theo thời gian. Cần máy chủ.' },
  shop: { name: 'Cửa Hàng', plan: 'Đổi vàng và linh thạch lấy vật phẩm.' },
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
