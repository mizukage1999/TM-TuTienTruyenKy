import { Compass, Crown, Lock, Swords, Users, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router';

const ITEMS: { to: string; name: string; plan: string; icon: LucideIcon }[] = [
  { to: '/chien-dich', name: 'Vượt ải', plan: 'Chiến dịch chính tuyến đang mở.', icon: Swords },
  { to: '/dau-truong', name: 'Đấu trường', plan: 'Đang phát triển. Bản sau dùng đội bot lưu sẵn.', icon: Crown },
  { to: '/tham-hiem', name: 'Thám hiểm', plan: 'Đang phát triển.', icon: Compass },
  { to: '/tong-mon', name: 'Tông môn', plan: 'Đang phát triển. Cần máy chủ.', icon: Users },
];

export function ActivitiesPage() {
  return (
    <div className="fade-in mx-auto h-full max-w-3xl overflow-y-auto p-4">
      <h1 className="plate mb-4 text-lg"><span className="text-gold">HOẠT ĐỘNG</span></h1>
      <ul className="grid gap-3">
        {ITEMS.map(({ to, name, plan, icon: Icon }) => {
          const locked = to !== '/chien-dich';
          return (
            <li key={to}>
              <Link to={to} className="panel flex items-center gap-4 p-4 hover:brightness-125">
                <Icon size={28} className="text-gold-2" />
                <span className="flex-1">
                  <b className="block">{name}</b>
                  <span className="text-sm text-mist">{plan}</span>
                </span>
                {locked && <Lock size={16} className="text-mist" aria-label="Đang phát triển" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
