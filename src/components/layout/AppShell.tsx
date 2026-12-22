import { Castle, Flower2, Lock, Map, Package, Swords, UsersRound, type LucideIcon } from 'lucide-react';
import { useEffect } from 'react';
import { NavLink, Outlet } from 'react-router';
import { getBackground } from '@/assets/manifest';
import { useGameStore } from '@/stores/gameStore';
import { Header } from './Header';

const NAV: { to: string; label: string; icon: LucideIcon; locked?: boolean }[] = [
  { to: '/', label: 'Đại Sảnh', icon: Castle },
  { to: '/tu-si', label: 'Tu Sĩ', icon: UsersRound },
  { to: '/doi-hinh', label: 'Đội Hình', icon: Swords },
  { to: '/chien-dich', label: 'Chiến Dịch', icon: Map },
  { to: '/tu-luyen', label: 'Tu Luyện', icon: Flower2, locked: true },
  { to: '/tui-do', label: 'Túi Đồ', icon: Package, locked: true },
];

export function AppShell() {
  useEffect(() => {
    const tick = () => useGameStore.getState().refreshTimers();
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden">
      <img src={getBackground('sect-hall')} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a112655] via-[#0a112622] to-[#0a1126cc]" />
      <Header />
      <main className="relative min-h-0 flex-1">
        <Outlet />
      </main>
      <nav
        aria-label="Điều hướng chính"
        className="relative z-10 flex flex-none justify-center border-t border-gold/70 bg-gradient-to-b from-[#1b2d52f5] to-[#0c1530] pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_#050a1c99]"
      >
        <div className="flex h-16 w-full max-w-4xl sm:h-18">
          {NAV.map(({ to, label, icon: Icon, locked }) => (
            <NavLink key={to} to={to} end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="relative">
                <Icon size={25} strokeWidth={1.7} className={locked ? 'opacity-60' : ''} />
                {locked && <Lock size={11} className="absolute -top-1 -right-2.5" aria-label="Đang phát triển" />}
              </span>
              <span className="whitespace-nowrap max-[380px]:text-[10px]">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
