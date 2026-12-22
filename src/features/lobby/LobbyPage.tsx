import {
  Castle, Flower2, Gem, Lock, Map, Package, Sparkles, Swords, Trophy, Users, UsersRound, type LucideIcon,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { getCharacterArt } from '@/assets/manifest';
import { CHAPTERS, STAGES, getUnitDef } from '@/data';
import { isFullTeam } from '@/domain/rules/team';
import { formatNumber } from '@/features/battle/log';
import { IdlePanel } from '@/features/idle/IdlePanel';
import { getCurrentStage, useGameStore, useSavedPower } from '@/stores/gameStore';

const ACTIVITIES: { to: string; label: string; hint: string; icon: LucideIcon; locked?: boolean }[] = [
  { to: '/chien-dich', label: 'Chiến dịch', hint: 'Vượt ải chính tuyến', icon: Map },
  { to: '/tu-si', label: 'Tu sĩ', hint: 'Xem và tăng cấp', icon: UsersRound },
  { to: '/doi-hinh', label: 'Đội hình', hint: 'Xếp 6 tu sĩ', icon: Swords },
  { to: '/treo-may', label: 'Treo máy', hint: 'Nhận tài nguyên', icon: Sparkles },
  { to: '/tam-tien-dai', label: 'Tầm Tiên Đài', hint: 'Đang phát triển', icon: Gem, locked: true },
  { to: '/tu-luyen', label: 'Tu luyện', hint: 'Đang phát triển', icon: Flower2, locked: true },
  { to: '/hoat-dong', label: 'Hoạt động', hint: 'Boss, đấu trường', icon: Trophy },
  { to: '/tui-do', label: 'Túi đồ', hint: 'Đang phát triển', icon: Package, locked: true },
  { to: '/tong-mon', label: 'Tông môn', hint: 'Đang phát triển', icon: Users, locked: true },
];

export function LobbyPage() {
  const slots = useGameStore((state) => state.formation.slots);
  const cleared = useGameStore((state) => state.clearedStages);
  const ready = useGameStore((state) => isFullTeam(state.formation.slots));
  const power = useSavedPower();
  const navigate = useNavigate();
  const stage = getCurrentStage(cleared);
  const chapter = CHAPTERS.find((item) => item.id === stage.chapterId);
  const leader = getUnitDef(slots[1] ?? slots.find(Boolean) ?? 'ninh-vo-tran');
  const finished = cleared.length === STAGES.length;

  return (
    <div className="fade-in mx-auto flex h-full max-w-[1600px] flex-col gap-3 overflow-y-auto p-3 lg:flex-row lg:items-stretch lg:overflow-hidden lg:p-5">
      <aside className="flex flex-none flex-col gap-3 lg:w-[320px]">
        <IdlePanel compact />
        <section className="panel p-3">
          <h2 className="text-sm font-bold text-gold-2">Mục tiêu tiếp theo</h2>
          <p className="mt-1 text-sm leading-relaxed">
            {finished
              ? 'Ma Tôn đã bại. Có thể đánh lại mọi ải, tăng cấp tu sĩ và chỉnh đội hình.'
              : `${chapter?.name ?? 'Chiến dịch'}: ải ${stage.code} ${stage.name}.`}
          </p>
          <p className="mt-2 text-xs text-mist">Đã vượt {cleared.length}/{STAGES.length} ải. Lực chiến đội {formatNumber(power)}.</p>
        </section>
      </aside>

      <section className="relative flex min-h-[280px] flex-1 items-end lg:min-h-0" aria-label="Chủ tướng">
        <img
          src={getCharacterArt(leader.id)}
          alt={leader.name}
          draggable={false}
          className="float absolute right-0 bottom-0 h-[95%] max-w-none object-contain drop-shadow-[0_0_28px_#8fc2ff88] sm:right-[8%] lg:right-[4%] lg:h-[98%]"
        />
        <div className="relative max-w-[70%] pb-2 lg:max-w-md lg:pb-8">
          <p className="text-xs font-semibold tracking-wide text-gold-2 uppercase">Đại sảnh tông môn</p>
          <h1 className="text-gold mt-1 text-4xl leading-[1.15] font-extrabold sm:text-5xl xl:text-6xl">
            Thiên Mệnh
            <span className="block text-xl font-bold sm:text-2xl xl:text-3xl">Tu Tiên Truyền Kỳ</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed [text-shadow:0_1px_4px_#050a1c]">
            {finished
              ? 'Trận cuối đã khép. Treo máy, tăng cấp và thử đội hình mới trước khi các hoạt động sau mở ra.'
              : `Trận kế tiếp: ải ${stage.code}, ${stage.name}.`}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              className="btn btn-gold"
              onClick={() => navigate(ready ? `/tran-chien/${stage.id}` : '/doi-hinh')}
            >
              <Swords size={18} /> {ready ? (finished ? 'Đánh lại ải cuối' : 'Khiêu chiến') : 'Xếp đủ đội hình'}
            </button>
            <Link to="/doi-hinh" className="btn btn-blue">
              <Castle size={18} /> Đội hình
            </Link>
          </div>
        </div>
      </section>

      <section className="flex-none lg:w-[340px] lg:overflow-y-auto" aria-labelledby="activities">
        <h2 id="activities" className="plate mb-3 text-base">Hoạt động</h2>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
          {ACTIVITIES.map(({ to, label, hint, icon: Icon, locked }) => (
            <li key={to}>
              <Link
                to={to}
                className={`panel-soft flex min-h-[88px] flex-col items-start justify-between p-3 transition hover:brightness-125 ${locked ? 'opacity-80' : ''}`}
              >
                <span className="flex w-full items-center justify-between">
                  <Icon size={22} className="text-gold-2" />
                  {locked && <Lock size={13} className="text-mist" aria-label="Đang phát triển" />}
                </span>
                <span>
                  <b className="block text-sm">{label}</b>
                  <span className="text-[11px] text-mist">{hint}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
