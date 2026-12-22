import { CalendarDays, Coins, FlaskConical, Gem, Lock, Package, ScrollText, Settings, Store, Zap, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { ComingSoonContent, FEATURES, type FeatureId } from '@/features/lobby/ComingSoonPage';
import { SettingsModal } from '@/features/lobby/SettingsModal';
import { formatNumber } from '@/features/battle/log';
import { useGameStore, useSavedPower } from '@/stores/gameStore';
import { Modal } from '../ui/Modal';
import { Portrait } from '../ui/Portrait';

const SHORTCUTS: { feature: FeatureId; label: string; icon: LucideIcon }[] = [
  { feature: 'quests', label: 'Nhiệm vụ', icon: ScrollText },
  { feature: 'events', label: 'Sự kiện', icon: CalendarDays },
  { feature: 'shop', label: 'Cửa hàng', icon: Store },
  { feature: 'bag', label: 'Túi đồ', icon: Package },
];

function Resource({ icon: Icon, value, label, color }: { icon: LucideIcon; value: string; label: string; color: string }) {
  return (
    <span className="panel-soft flex h-7 items-center gap-1.5 rounded-full! px-2.5 text-xs font-semibold sm:h-8 sm:text-sm" title={label}>
      <Icon size={15} style={{ color }} aria-hidden />
      <span className="sr-only">{label}: </span>
      <span className="tabular-nums">{value}</span>
    </span>
  );
}

/** `onOverlay` báo cho màn chiến đấu tạm dừng khi có bảng che lên trận. */
export function Header({ onOverlay }: { onOverlay?: (open: boolean) => void }) {
  const profile = useGameStore((state) => state.profile);
  const leader = useGameStore((state) => state.formation.slots.find(Boolean) ?? 'ninh-vo-tran');
  const power = useSavedPower();
  const [open, setOpen] = useState<FeatureId | 'settings' | null>(null);

  const show = (next: typeof open) => {
    setOpen(next);
    onOverlay?.(next !== null);
  };

  return (
    <header className="relative z-20 flex h-14 flex-none items-center gap-2 bg-gradient-to-b from-[#0a1126f2] to-[#0a112600] px-2 sm:h-16 sm:gap-4 sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <div className="relative flex-none">
          <Portrait heroId={leader} className="size-11 rounded-full border-2 border-gold shadow-[0_0_12px_#f3c87566] sm:size-13" />
          <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full border border-gold bg-ink px-1.5 text-[10px] leading-4 font-bold whitespace-nowrap">
            Cấp {profile.level}
          </span>
        </div>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-xs font-bold sm:text-sm">{profile.name}</p>
          <p className="text-[11px] whitespace-nowrap text-gold-2 sm:text-xs">
            Lực chiến <b className="tabular-nums">{formatNumber(power)}</b>
          </p>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <Resource icon={Coins} value={formatNumber(profile.gold)} label="Vàng" color="#F3C875" />
        <Resource icon={FlaskConical} value={formatNumber(profile.essence)} label="Tu Linh Đan" color="#56C6AE" />
        <span className="hidden sm:block">
          <Resource icon={Gem} value={formatNumber(profile.spiritStones)} label="Linh thạch" color="#7FC8FF" />
        </span>
        <span className="hidden md:block">
          <Resource icon={Zap} value={`${profile.energy}/${profile.maxEnergy}`} label="Năng lượng" color="#56C6AE" />
        </span>
      </div>

      <nav className="hidden items-center gap-1 lg:flex" aria-label="Tiện ích">
        {SHORTCUTS.map(({ feature, label, icon: Icon }) => (
          <button
            key={feature}
            onClick={() => show(feature)}
            title={`${label}: đang phát triển`}
            className="relative flex w-15 flex-col items-center gap-0.5 rounded-md py-1 text-[11px] text-mist transition hover:bg-white/5 hover:text-cream"
          >
            <Icon size={20} className="text-gold opacity-70" />
            {label}
            <Lock size={11} className="absolute top-0.5 right-2.5 text-mist" aria-label="Đang phát triển" />
          </button>
        ))}
      </nav>
      <button className="icon-btn" onClick={() => show('settings')} aria-label="Cài đặt">
        <Settings size={19} className="text-gold-2" />
      </button>

      {open === 'settings' && <SettingsModal onClose={() => show(null)} />}
      {open && open !== 'settings' && (
        <Modal title={FEATURES[open].name} onClose={() => show(null)}>
          <ComingSoonContent feature={open} />
        </Modal>
      )}
    </header>
  );
}
