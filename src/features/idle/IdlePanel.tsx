import { Coins, FlaskConical, Gem, Timer, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { IDLE } from '@/data';
import { getIdleSnapshot } from '@/domain/progression/idle';
import { formatNumber } from '@/features/battle/log';
import { useGameStore } from '@/stores/gameStore';

const formatClock = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export function IdlePanel({ compact }: { compact?: boolean }) {
  const cleared = useGameStore((state) => state.clearedStages.length);
  const idleStartedAt = useGameStore((state) => state.idleStartedAt);
  const energy = useGameStore((state) => state.profile.energy);
  const { claimIdle, claimQuickIdle, notify, refreshTimers } = useGameStore.getState();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      refreshTimers();
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [refreshTimers]);

  const snapshot = getIdleSnapshot(cleared, idleStartedAt, now);
  const empty = snapshot.rewards.gold + snapshot.rewards.essence + snapshot.rewards.spiritStones <= 0;

  const take = (quick: boolean) => {
    const rewards = quick ? claimQuickIdle() : claimIdle();
    if (!rewards) {
      notify(quick ? 'Không đủ năng lượng hoặc chưa nhận được thưởng nhanh.' : 'Chưa có phần thưởng treo máy.', 'error');
      return;
    }
    notify(`Nhận ${formatNumber(rewards.gold)} vàng, ${formatNumber(rewards.essence)} Tu Linh Đan, ${rewards.spiritStones} linh thạch.`);
    setNow(Date.now());
  };

  return (
    <section className={`panel ${compact ? 'p-3' : 'corners p-5'}`} aria-label="Treo máy">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-bold text-gold-2"><Timer size={18} /> Treo máy</h2>
        <span className="text-sm font-semibold tabular-nums" data-testid="idle-clock">{formatClock(snapshot.elapsedMs)}</span>
      </div>
      <p className="mt-1 text-xs text-mist">
        Tích lũy tối đa {IDLE.capHours} giờ theo số ải đã vượt.
        {snapshot.capped ? ' Đã đầy kho, hãy nhận thưởng.' : ''}
      </p>
      <ul className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
        <li className="panel-soft px-1 py-2">
          <Coins size={16} className="mx-auto text-gold-2" />
          <b className="mt-1 block tabular-nums" data-testid="idle-gold">{formatNumber(snapshot.rewards.gold)}</b>
          Vàng
        </li>
        <li className="panel-soft px-1 py-2">
          <FlaskConical size={16} className="mx-auto text-jade" />
          <b className="mt-1 block tabular-nums">{formatNumber(snapshot.rewards.essence)}</b>
          Tu Linh Đan
        </li>
        <li className="panel-soft px-1 py-2">
          <Gem size={16} className="mx-auto text-[#7fc8ff]" />
          <b className="mt-1 block tabular-nums">{snapshot.rewards.spiritStones}</b>
          Linh thạch
        </li>
      </ul>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button className="btn btn-gold px-2!" onClick={() => take(false)} disabled={empty} data-testid="claim-idle">
          Nhận thưởng
        </button>
        <button
          className="btn btn-blue px-2!"
          onClick={() => take(true)}
          disabled={energy < IDLE.quickEnergy}
          data-testid="claim-quick"
          title={`Tốn ${IDLE.quickEnergy} năng lượng, nhận ${IDLE.quickHours} giờ thưởng`}
        >
          <Zap size={16} /> Nhận nhanh
        </button>
      </div>
      <p className="mt-2 text-[11px] text-mist">Nhận nhanh tốn {IDLE.quickEnergy} năng lượng và cho {IDLE.quickHours} giờ thu nhập. Bản này tính giờ theo đồng hồ máy.</p>
    </section>
  );
}
