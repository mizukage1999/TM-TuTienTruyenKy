import { PassiveGlyph, SkillGlyph } from '@/components/ui/icons';
import { Portrait } from '@/components/ui/Portrait';
import { getUnitDef } from '@/data';
import { useBattleStore } from '../battleStore';
import { formatNumber } from '../log';

export function SkillPanel() {
  const { units, activeUid } = useBattleStore();
  const unit = units.find((candidate) => candidate.uid === activeUid);
  if (!unit) return <div className="h-[108px] w-full short:h-16 sm:w-[520px]" />;

  const def = getUnitDef(unit.heroId);
  const mine = unit.side === 'player';
  const ready = unit.rage >= unit.rageCost;

  return (
    <section className="panel flex w-full items-center gap-3 px-3 py-2.5 sm:w-auto sm:px-5" aria-label="Tu sĩ đang hành động" data-testid="skill-panel">
      <Portrait
        heroId={unit.heroId}
        flip={!mine}
        className={`size-14 flex-none rounded-lg border-2 sm:size-16 ${mine ? 'border-gold-2' : 'border-danger'}`}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold">{unit.name}</p>
        <p className="text-[11px] text-mist tabular-nums">HP {formatNumber(unit.hp)}/{formatNumber(unit.stats.hp)}</p>
        <div className="bar mt-1 h-2"><i className="bg-gradient-to-b from-[#9ff5b4] to-[#2fa862]" style={{ transform: `scaleX(${unit.hp / unit.stats.hp})` }} /></div>
        <p className="mt-1 text-[11px] text-mist tabular-nums">Nộ {unit.rage}/{unit.rageCost}</p>
        <div className="bar mt-0.5 h-1.5"><i className={ready ? 'bg-gold-2' : 'bg-[#5b9dff]'} style={{ transform: `scaleX(${unit.rage / unit.rageCost})` }} /></div>
      </div>
      <div className="flex gap-2">
        <div className="w-14 text-center" title={`${def.basic.name}\n${def.basic.description}`}>
          <SkillGlyph skill={def.basic} heroId={def.id} className="mx-auto size-12 border border-gold/70" />
          <span className="mt-1 block truncate text-[10px] font-semibold">{def.basic.name}</span>
        </div>
        <div className={`w-14 text-center ${ready ? 'ult-ready rounded-lg' : ''}`} title={`${def.ultimate.name}\n${def.ultimate.description}`}>
          <SkillGlyph skill={def.ultimate} heroId={def.id} className={`mx-auto size-12 border-2 ${ready ? 'border-gold-2' : 'border-gold/50 brightness-75'}`} />
          <span className="mt-1 block truncate text-[10px] font-semibold text-gold-2">{def.ultimate.name}</span>
        </div>
        <div className="hidden w-14 text-center sm:block" title={def.passives.map((passive) => `${passive.name}: ${passive.description}`).join('\n')}>
          <PassiveGlyph className="mx-auto size-12 border border-mist/40" />
          <span className="mt-1 block truncate text-[10px] text-mist">{def.passives[0]?.name}</span>
        </div>
      </div>
    </section>
  );
}
