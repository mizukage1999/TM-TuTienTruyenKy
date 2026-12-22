import { Check, Coins, Gem, Lock, Swords, UsersRound } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router';
import { getCharacterArt } from '@/assets/manifest';
import { Portrait } from '@/components/ui/Portrait';
import { STAGES, getUnitDef } from '@/data';
import { getTeamPower, isFullTeam } from '@/domain/rules/team';
import type { StageDef } from '@/domain/types';
import { formatNumber } from '@/features/battle/log';
import { getCurrentStage, isStageUnlocked, useGameStore, useSavedPower } from '@/stores/gameStore';

function StageCard({ stage }: { stage: StageDef }) {
  const cleared = useGameStore((state) => state.clearedStages);
  const ready = useGameStore((state) => isFullTeam(state.formation.slots));
  const navigate = useNavigate();
  const unlocked = isStageUnlocked(stage, cleared);
  const done = cleared.includes(stage.id);
  const power = useMemo(() => getTeamPower(stage.enemies, stage.formationId), [stage]);
  const foes = [...new Set(stage.enemies.map((enemy) => enemy.heroId))];

  return (
    <li className={`panel p-4 ${unlocked ? '' : 'brightness-75 saturate-50'}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-gold">Ải {String(stage.number).padStart(2, '0')}</p>
          <h3 className="text-lg leading-tight font-bold">{stage.name}</h3>
        </div>
        {done && (
          <span className="flex items-center gap-1 text-xs font-semibold text-jade">
            <Check size={14} /> Đã vượt
          </span>
        )}
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-mist">{stage.description}</p>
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
        <span className="flex items-center gap-3 text-xs font-semibold">
          <span className="flex items-center gap-1"><Coins size={14} className="text-gold-2" />{formatNumber(stage.rewards.gold)}</span>
          {!done && <span className="flex items-center gap-1"><Gem size={14} className="text-[#7fc8ff]" />{stage.rewards.spiritStones}</span>}
        </span>
        <button
          className={`btn ${unlocked && !done ? 'btn-gold' : 'btn-blue'} px-4!`}
          disabled={!unlocked}
          onClick={() => navigate(ready ? `/tran-chien/${stage.id}` : '/doi-hinh')}
        >
          {unlocked ? <Swords size={17} /> : <Lock size={15} />}
          {!unlocked ? `Vượt ải ${stage.number - 1} để mở` : !ready ? 'Xếp đủ đội hình' : done ? 'Đánh lại' : 'Khiêu chiến'}
        </button>
      </div>
    </li>
  );
}

export function LobbyPage() {
  const slots = useGameStore((state) => state.formation.slots);
  const cleared = useGameStore((state) => state.clearedStages);
  const power = useSavedPower();
  const stage = getCurrentStage(cleared);
  const leader = getUnitDef(slots[1] ?? slots.find(Boolean) ?? 'ninh-vo-tran');

  return (
    <div className="fade-in mx-auto flex h-full max-w-[1500px] flex-col gap-4 overflow-y-auto p-3 lg:flex-row lg:items-stretch lg:overflow-hidden lg:p-6">
      <section className="relative flex min-h-[270px] flex-1 items-end lg:min-h-0" aria-label="Chủ tướng">
        <img
          src={getCharacterArt(leader.id)}
          alt={leader.name}
          draggable={false}
          className="float absolute right-0 bottom-0 h-[95%] max-w-none object-contain drop-shadow-[0_0_28px_#8fc2ff88] sm:right-[8%] lg:right-[4%] lg:h-[98%]"
        />
        <div className="relative max-w-[62%] pb-2 lg:max-w-md lg:pb-8">
          <h1 className="text-gold text-4xl leading-[1.15] font-extrabold sm:text-5xl xl:text-6xl">
            Thiên Mệnh
            <span className="block text-xl font-bold sm:text-2xl xl:text-3xl">Tu Tiên Truyền Kỳ</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed [text-shadow:0_1px_4px_#050a1c]">
            {cleared.length === STAGES.length
              ? 'Ma Tôn đã bại. Có thể đánh lại mọi ải để thử đội hình mới.'
              : `Trận kế tiếp: ải ${stage.number}, ${stage.name}.`}
          </p>
          <Link to="/doi-hinh" className="btn btn-blue mt-4">
            <UsersRound size={18} /> Đội hình
            <span className="text-gold-2 tabular-nums">{formatNumber(power)}</span>
          </Link>
        </div>
      </section>
      <section className="flex-none lg:w-[400px] lg:overflow-y-auto" aria-labelledby="stages">
        <h2 id="stages" className="plate mb-3 text-base">Vượt ải</h2>
        <ol className="grid gap-3 md:max-lg:grid-cols-2">
          {STAGES.map((item) => (
            <StageCard key={item.id} stage={item} />
          ))}
        </ol>
      </section>
    </div>
  );
}
