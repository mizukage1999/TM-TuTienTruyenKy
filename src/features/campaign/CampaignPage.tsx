import { Check, Coins, FlaskConical, Gem, Lock, Swords } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Portrait } from '@/components/ui/Portrait';
import { CHAPTERS } from '@/data';
import { getTeamPower, isFullTeam } from '@/domain/rules/team';
import type { ChapterDef, StageDef } from '@/domain/types';
import { formatNumber } from '@/features/battle/log';
import { isStageUnlocked, useGameStore } from '@/stores/gameStore';

function StageRow({ stage }: { stage: StageDef }) {
  const cleared = useGameStore((state) => state.clearedStages);
  const ready = useGameStore((state) => isFullTeam(state.formation.slots));
  const navigate = useNavigate();
  const unlocked = isStageUnlocked(stage, cleared);
  const done = cleared.includes(stage.id);
  const power = useMemo(() => getTeamPower(stage.enemies, stage.formationId), [stage]);
  const foes = [...new Set(stage.enemies.map((enemy) => enemy.heroId))];

  return (
    <li className={`panel p-4 ${unlocked ? '' : 'brightness-75 saturate-50'}`} data-testid={`stage-${stage.id}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-gold">Ải {stage.code}{stage.boss ? ' • Boss' : ''}</p>
          <h3 className="text-lg leading-tight font-bold">{stage.name}</h3>
        </div>
        {done && (
          <span className="flex items-center gap-1 text-xs font-semibold text-jade">
            <Check size={14} /> Đã vượt
          </span>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {foes.map((id) => (
          <Portrait key={id} heroId={id} flip className="size-9 rounded border border-gold/60" />
        ))}
        <span className="ml-auto text-right text-xs text-mist">
          Lực chiến địch
          <b className="block text-sm text-cream tabular-nums">{formatNumber(power)}</b>
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <span className="flex items-center gap-1"><Coins size={14} className="text-gold-2" />{formatNumber(stage.rewards.gold)}</span>
          <span className="flex items-center gap-1"><FlaskConical size={14} className="text-jade" />{formatNumber(stage.rewards.essence)}</span>
          {!done && <span className="flex items-center gap-1"><Gem size={14} className="text-[#7fc8ff]" />{stage.firstClear.spiritStones}</span>}
        </span>
        <button
          className={`btn ${unlocked && !done ? 'btn-gold' : 'btn-blue'} px-4!`}
          disabled={!unlocked}
          onClick={() => navigate(ready ? `/tran-chien/${stage.id}` : '/doi-hinh')}
        >
          {unlocked ? <Swords size={17} /> : <Lock size={15} />}
          {!unlocked ? 'Chưa mở' : !ready ? 'Xếp đủ đội hình' : done ? 'Đánh lại' : 'Khiêu chiến'}
        </button>
      </div>
    </li>
  );
}

function chapterOpen(chapter: ChapterDef, cleared: string[]): boolean {
  if (chapter.number === 1) return true;
  const previous = CHAPTERS[chapter.number - 2];
  const last = previous?.stages.at(-1);
  return Boolean(last && cleared.includes(last.id));
}

export function CampaignPage() {
  const cleared = useGameStore((state) => state.clearedStages);
  const firstOpen = CHAPTERS.find((chapter) => chapterOpen(chapter, cleared) && chapter.stages.some((stage) => !cleared.includes(stage.id))) ?? CHAPTERS[0];
  const [chapterId, setChapterId] = useState(firstOpen?.id ?? CHAPTERS[0]?.id);
  const chapter = CHAPTERS.find((item) => item.id === chapterId) ?? CHAPTERS[0];
  if (!chapter) return null;
  const open = chapterOpen(chapter, cleared);

  return (
    <div className="fade-in mx-auto flex h-full max-w-[1400px] flex-col gap-3 overflow-y-auto p-3 lg:flex-row lg:overflow-hidden lg:p-5">
      <aside className="grid flex-none grid-cols-2 gap-2 lg:flex lg:w-[280px] lg:flex-col">
        <h1 className="plate text-base max-lg:col-span-2"><span className="text-gold">CHIẾN DỊCH</span></h1>
        {CHAPTERS.map((item) => {
          const unlocked = chapterOpen(item, cleared);
          const done = item.stages.filter((stage) => cleared.includes(stage.id)).length;
          return (
            <button
              key={item.id}
              onClick={() => setChapterId(item.id)}
              className={`panel-soft p-3 text-left ${item.id === chapter.id ? 'border-gold-2!' : ''} ${unlocked ? '' : 'opacity-70'}`}
            >
              <span className="flex items-center justify-between text-xs text-gold">
                Chương {item.number}
                {!unlocked && <Lock size={13} aria-label="Chưa mở" />}
              </span>
              <b className="block">{item.name}</b>
              <span className="text-xs text-mist">{done}/{item.stages.length} ải</span>
            </button>
          );
        })}
      </aside>
      <section className="min-h-0 flex-1 lg:overflow-y-auto">
        <div className="panel mb-3 p-4">
          <h2 className="text-xl font-extrabold">{chapter.name}</h2>
          <p className="mt-1 text-sm leading-relaxed text-mist">{chapter.story}</p>
          {!open && <p className="mt-2 text-sm font-semibold text-gold-2">Vượt boss chương trước để mở chương này.</p>}
        </div>
        <ol className="grid gap-3 md:grid-cols-2">
          {chapter.stages.map((stage) => (
            <StageRow key={stage.id} stage={stage} />
          ))}
        </ol>
      </section>
    </div>
  );
}
