import { ChevronRight, FastForward, LogOut, Pause, Play, ScrollText, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Portrait } from '@/components/ui/Portrait';
import { useGameStore } from '@/stores/gameStore';
import { useBattleStore } from '../battleStore';
import { getTurnOrder } from '../engine/engine';
import type { LogSegment } from '../log';
import { SkillPanel } from './SkillPanel';
import { UnitPlates } from './UnitPlates';

const TONES: Record<NonNullable<LogSegment['tone']>, string> = {
  player: 'text-[#8fc8ff] font-semibold',
  enemy: 'text-[#ff9d92] font-semibold',
  damage: 'text-[#ffb07c] font-bold',
  heal: 'text-[#8ff0b4] font-bold',
  skill: 'text-gold-2 font-semibold',
};

/** Các lượt còn lại của vòng này, rồi tới dự kiến vòng sau. */
function TurnOrder() {
  const { units, order, activeUid } = useBattleStore();
  const alive = (uid: string) => units.some((unit) => unit.uid === uid && unit.alive);
  const current = order.slice(Math.max(0, order.indexOf(activeUid ?? ''))).filter(alive);
  const next = getTurnOrder(units);
  const item = (uid: string, index: number, upcoming: boolean) => {
    const unit = units.find((candidate) => candidate.uid === uid);
    if (!unit) return null;
    const first = index === 0 && !upcoming;
    return (
      <li key={`${upcoming ? 'next' : 'now'}-${uid}`} className={upcoming ? 'opacity-55' : ''}>
        <Portrait
          heroId={unit.heroId}
          flip={unit.side === 'enemy'}
          className={`rounded-full border-2 ${first ? 'size-10 shadow-[0_0_12px_#f3c875] sm:size-12' : 'size-7 sm:size-9'} ${
            first ? 'border-gold-2' : unit.side === 'player' ? 'border-[#6fb4ff]' : 'border-danger'
          }`}
        />
      </li>
    );
  };

  return (
    <div className="panel-soft flex h-13 w-fit items-center gap-2 rounded-full! py-1 pr-3 pl-3 sm:h-15" aria-label="Thứ tự hành động">
      <ol className="flex items-center gap-1 overflow-hidden sm:gap-1.5">
        {current.slice(0, 8).map((uid, index) => item(uid, index, false))}
        {current.length < 8 && (
          <>
            <li aria-label="Vòng sau"><ChevronRight size={16} className="text-gold-2" /></li>
            {next.slice(0, 8 - current.length).map((uid, index) => item(uid, index, true))}
          </>
        )}
      </ol>
    </div>
  );
}

function BattleLog({ className = '', onClose }: { className?: string; onClose?: () => void }) {
  const log = useBattleStore((state) => state.log);
  const list = useRef<HTMLOListElement>(null);
  const pinned = useRef(true);

  // Tự cuộn, trừ khi người chơi đang kéo lên xem lại.
  useEffect(() => {
    const element = list.current;
    if (element && pinned.current) element.scrollTop = element.scrollHeight;
  }, [log]);

  return (
    <section className={`panel-soft flex flex-col p-2.5 ${className}`} aria-label="Nhật ký chiến đấu">
      <h2 className="flex items-center justify-between pb-1 text-xs font-bold text-gold-2">
        Diễn biến
        {onClose && <button onClick={onClose} aria-label="Đóng nhật ký" className="grid size-11 place-items-center"><X size={18} /></button>}
      </h2>
      <ol
        ref={list}
        tabIndex={0}
        onScroll={(event) => {
          const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
          pinned.current = scrollHeight - scrollTop - clientHeight < 24;
        }}
        className="min-h-0 flex-1 overflow-y-auto text-[11.5px] leading-[1.6]"
        data-testid="battle-log"
      >
        {log.map((entry) => (
          <li key={entry.id} className={entry.heading ? 'mt-1 border-b border-gold/25 font-bold text-gold' : ''}>
            {entry.segments.map((segment, index) => (
              <span key={index} className={segment.tone && TONES[segment.tone]}>{segment.text}</span>
            ))}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Controls({ onLog }: { onLog: () => void }) {
  const { auto, speed } = useGameStore((state) => state.settings);
  const updateSettings = useGameStore((state) => state.updateSettings);
  const { paused, skipping, setPaused, skip } = useBattleStore();

  return (
    <div className="flex items-center justify-end gap-2">
      <button className="icon-btn xl:hidden" onClick={onLog} aria-label="Xem nhật ký"><ScrollText size={18} /></button>
      <button className="icon-btn" onClick={skip} disabled={skipping} aria-label="Bỏ qua, đánh nhanh tới kết quả" title="Để AI đánh nhanh tới kết quả"><FastForward size={18} /></button>
      <button className="icon-btn" onClick={() => setPaused(!paused)} aria-pressed={paused} aria-label={paused ? 'Tiếp tục' : 'Tạm dừng'}>
        {paused ? <Play size={18} /> : <Pause size={18} />}
      </button>
      <button className="icon-btn text-sm font-extrabold sm:size-13!" onClick={() => updateSettings({ speed: speed === 1 ? 2 : 1 })} aria-pressed={speed === 2} aria-label={`Tốc độ x${speed}`}>
        x{speed}
      </button>
      <button className="icon-btn text-[11px] leading-tight font-extrabold sm:size-16! sm:text-sm" onClick={() => updateSettings({ auto: !auto })} aria-pressed={auto} aria-label="Tự động">
        Tự<br />động
      </button>
    </div>
  );
}

function CutIn() {
  const cutIn = useBattleStore((state) => state.cutIn);
  const unit = useBattleStore((state) => state.units.find((candidate) => candidate.uid === state.cutIn?.uid));
  if (!cutIn || !unit) return null;
  const enemy = unit.side === 'enemy';
  return (
    <div className={`cut-in pointer-events-none absolute inset-x-0 top-[34%] z-[1500] flex h-[24%] items-center gap-6 px-[8%] ${enemy ? 'flex-row-reverse bg-gradient-to-l from-[#7a1626ee] via-[#3a0f2ddd]' : 'bg-gradient-to-r from-[#1f4f9cee] via-[#142a5cdd]'} to-transparent`}>
      <Portrait heroId={unit.heroId} flip={enemy} className="h-full rounded-none bg-none!" />
      <div className={enemy ? 'text-right' : ''}>
        <p className="text-sm font-semibold text-cream sm:text-lg">{unit.name}</p>
        <p className="text-gold text-2xl leading-tight font-extrabold sm:text-5xl">{cutIn.skillName}</p>
      </div>
    </div>
  );
}

export function BattleHud({ header, onLeave, visible }: { header: ReactNode; onLeave: () => void; visible: boolean }) {
  const { stage, round, paused, phase } = useBattleStore();
  const [showLog, setShowLog] = useState(false);
  if (!visible || !stage) return null;

  return (
    <div className="fade-in">
      <UnitPlates />
      <CutIn />
      <div className="absolute inset-x-0 top-0 z-[1200]">
        <div className="short:hidden">{header}</div>
        <div className="grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-1.5 px-2 short:pt-1 sm:px-4 lg:grid-cols-[1fr_auto_1fr]">
          <div className="max-lg:col-span-2 max-lg:row-start-2 max-lg:justify-self-center short:hidden"><TurnOrder /></div>
          <h1 className="plate justify-self-start text-[11px] sm:text-sm lg:text-base">ẢI {String(stage.number).padStart(2, '0')} • {stage.name.toLocaleUpperCase('vi')}</h1>
          <div className="flex items-center gap-1.5 justify-self-end">
            <span className="plate text-[11px] sm:text-sm" data-testid="round">LƯỢT {String(round).padStart(2, '0')}</span>
            <button className="icon-btn" onClick={onLeave} aria-label="Rời trận"><LogOut size={17} /></button>
          </div>
        </div>
      </div>

      {paused && phase !== 'ended' && (
        <p className="plate pop-in absolute! top-1/2 left-1/2 z-[1100] -translate-1/2 text-2xl">Tạm dừng</p>
      )}

      <div className="absolute inset-x-0 bottom-0 z-[1200] bg-gradient-to-t from-[#0a1126f2] via-[#0a1126a6] to-transparent px-2 pt-6 pb-[max(.5rem,env(safe-area-inset-bottom))] sm:px-4">
        <div className="flex flex-col-reverse items-stretch gap-2 sm:max-lg:items-center short:flex-row short:items-end! short:justify-between lg:grid lg:grid-cols-[1fr_auto] lg:items-end xl:grid-cols-[1fr_auto_1fr]">
          <BattleLog className="hidden h-[150px] max-w-[370px] xl:flex" />
          <SkillPanel />
          <Controls onLog={() => setShowLog(true)} />
        </div>
      </div>
      {showLog && <BattleLog className="fade-in absolute! inset-x-2 top-32 bottom-2 z-[1300] bg-[#0e1833]!" onClose={() => setShowLog(false)} />}
    </div>
  );
}
