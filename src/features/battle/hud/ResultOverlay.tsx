import { ChevronRight, Coins, Gem, RotateCcw, UsersRound } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Portrait } from '@/components/ui/Portrait';
import { STAGES } from '@/data';
import type { StageDef } from '@/domain/types';
import { useGameStore, type StageReward } from '@/stores/gameStore';
import { useBattleStore } from '../battleStore';
import { formatNumber } from '../log';

export function ResultOverlay({ stage, onReplay }: { stage: StageDef; onReplay: () => void }) {
  const { winner, units, round, state } = useBattleStore();
  const navigate = useNavigate();
  const won = winner === 'player';
  const [reward, setReward] = useState<StageReward | null>(null);
  const granted = useRef(false);

  useEffect(() => {
    // Ref chặn việc nhận thưởng hai lần khi StrictMode chạy lại effect.
    if (!won || granted.current) return;
    granted.current = true;
    setReward(useGameStore.getState().completeStage(stage));
  }, [won, stage]);

  const next = STAGES[stage.number];
  const team = units.filter((unit) => unit.side === 'player');
  const survivors = team.filter((unit) => unit.alive).length;

  return (
    <div className="fade-in absolute inset-0 z-[1400] grid grid-cols-[minmax(0,1fr)] place-items-center overflow-x-hidden overflow-y-auto bg-[#050a1cb8] p-4" role="dialog" aria-modal="true" aria-label={won ? 'Thắng lợi' : 'Thất bại'}>
      {won && <div className="result-rays pointer-events-none absolute top-1/2 left-1/2 size-[120vmax] -translate-1/2" />}
      <section className="panel corners pop-in relative w-full max-w-lg p-6 text-center sm:p-8" data-testid="result" data-winner={winner}>
        <h2 className={`text-5xl font-extrabold sm:text-6xl ${won ? 'text-gold' : 'text-[#c7cfe2] [text-shadow:0_3px_8px_#000]'}`}>{won ? 'Thắng Lợi' : 'Thất Bại'}</h2>
        <p className="mt-2 text-sm text-mist">
          {won
            ? `Vượt ải ${stage.number} sau ${round} lượt, còn ${survivors} tướng.`
            : state?.endReason === 'timeout'
              ? 'Đã hết 30 lượt mà chưa phân thắng bại.'
              : `Toàn đội bị hạ ở lượt ${round}. Thử đổi trận pháp hoặc thêm tướng trị liệu.`}
        </p>
        <ul className="mt-5 flex justify-center gap-1.5 sm:gap-2">
          {team.map((unit) => (
            <li key={unit.uid} className="w-13 min-w-0 sm:w-15">
              <Portrait heroId={unit.heroId} className={`aspect-square w-full rounded-md border-2 ${unit.alive ? 'border-gold' : 'border-mist/40 brightness-50 grayscale'}`} />
              <div className="bar mt-1 h-1.5"><i className="bg-[#4fc97f]" style={{ transform: `scaleX(${unit.hp / unit.stats.hp})` }} /></div>
            </li>
          ))}
        </ul>
        {reward && (
          <div className="mt-5 flex items-center justify-center gap-6 text-lg font-bold" data-testid="reward">
            <span className="flex items-center gap-2"><Coins size={22} className="text-gold-2" />+{formatNumber(reward.gold)}</span>
            {reward.spiritStones > 0 && <span className="flex items-center gap-2"><Gem size={21} className="text-[#7fc8ff]" />+{reward.spiritStones}</span>}
          </div>
        )}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button className="btn btn-blue" onClick={() => navigate('/doi-hinh')}><UsersRound size={17} /> Đội hình</button>
          <button className={`btn ${won && next ? 'btn-blue' : 'btn-gold'}`} onClick={onReplay}><RotateCcw size={17} /> Chơi lại</button>
          {won && next && (
            <button className="btn btn-gold" onClick={() => navigate(`/tran-chien/${next.id}`)}>Ải kế tiếp <ChevronRight size={18} /></button>
          )}
        </div>
        <button className="mt-5 text-sm text-mist underline underline-offset-4 hover:text-cream" onClick={() => navigate('/')}>Về Đại Sảnh</button>
      </section>
    </div>
  );
}
