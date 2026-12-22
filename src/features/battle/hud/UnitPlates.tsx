import { ChevronDown } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import { FactionIcon, StatusIcon } from '@/components/ui/icons';
import { getUnitDef, skillsOf } from '@/data';
import { useBattleStore } from '../battleStore';
import { getShield } from '../engine/engine';
import { getSelectableTargets } from '../engine/targeting';
import type { BattleUnit } from '../engine/types';
import { getBattleLayout, type UnitPlacement } from '../layout';

interface PlateProps {
  unit: BattleUnit;
  place: UnitPlacement;
  active: boolean;
  targetable: boolean;
  compact: boolean;
  onTarget: (uid: string) => void;
}

const UnitPlate = memo(function UnitPlate({ unit, place, active, targetable, compact, onTarget }: PlateProps) {
  const def = getUnitDef(unit.heroId);
  const shield = getShield(unit);
  const width = compact ? Math.min(92, place.height * 0.85) : Math.max(84, Math.min(136, place.height * 0.6));

  return (
    <div
      className="absolute transition-opacity duration-500"
      style={{
        left: place.x, top: place.y - place.height, width, height: place.height, marginLeft: -width / 2,
        zIndex: Math.round(place.y), opacity: unit.alive ? 1 : 0,
      }}
      data-testid={`unit-${unit.uid}`}
      data-hp={unit.hp}
      data-rage={unit.rage}
    >
      <div className={`pointer-events-none absolute inset-x-0 bottom-full rounded-md px-1 py-0.5 ${active ? 'bg-[#0a1126cc] shadow-[0_0_0_1px_#f3c875]' : 'bg-[#0a112688]'}`}>
        <div className={`flex items-center gap-1.5 ${compact ? 'hidden' : ''}`}>
          <FactionIcon faction={def.faction} size={14} />
          <span className="min-w-0 flex-1 truncate text-[10.5px] leading-4 font-semibold tracking-tight [text-shadow:0_1px_2px_#000]">{unit.name}</span>
          <span className="text-[10px] font-bold text-gold-2" aria-label={`Cấp ${unit.level}`}>{unit.level}</span>
        </div>
        <div className="bar mt-0.5 h-[7px]" role="meter" aria-label={`HP ${unit.name}`} aria-valuemin={0} aria-valuemax={unit.stats.hp} aria-valuenow={unit.hp}>
          <i className="bg-[#ffe2a8] duration-700!" style={{ transform: `scaleX(${unit.hp / unit.stats.hp})` }} />
          <i
            className={unit.side === 'player' ? 'bg-gradient-to-b from-[#9ff5b4] to-[#2fa862]' : 'bg-gradient-to-b from-[#ff9d8f] to-[#c93645]'}
            style={{ transform: `scaleX(${unit.hp / unit.stats.hp})` }}
          />
          {shield > 0 && <i className="bg-[#c9fff3aa]" style={{ transform: `scaleX(${Math.min(1, shield / unit.stats.hp)})` }} />}
        </div>
        <div className="bar mt-0.5 h-1" role="meter" aria-label={`Nộ ${unit.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={unit.rage}>
          <i className={unit.rage >= 100 ? 'bg-gold-2' : 'bg-[#5b9dff]'} style={{ transform: `scaleX(${unit.rage / 100})` }} />
        </div>
        {unit.statuses.length > 0 && (
          <div className="absolute top-full left-0 mt-1 flex max-w-full flex-wrap gap-0.5">
            {unit.statuses.map((status) => (
              <StatusIcon key={status.id} id={status.id} duration={status.duration} stacks={status.stacks} />
            ))}
          </div>
        )}
      </div>
      {targetable && (
        <button
          onClick={() => onTarget(unit.uid)}
          aria-label={`Chọn mục tiêu ${unit.name}`}
          data-testid={`target-${unit.uid}`}
          className="pointer-events-auto absolute inset-0 rounded-[40%] transition hover:bg-[radial-gradient(ellipse,#ff8a7e55,transparent_70%)]"
        >
          <ChevronDown
            size={34}
            strokeWidth={3.5}
            className="target-marker absolute -top-3 left-1/2 text-[#ff8a7e] drop-shadow-[0_0_6px_#ff4d4d]"
          />
        </button>
      )}
    </div>
  );
});

export function UnitPlates() {
  const root = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const { units, activeUid, phase, state, selectedSkillId, paused, submit } = useBattleStore();

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const layout = getBattleLayout(size.width, size.height);
  const actor = phase === 'awaiting' && !paused ? state?.units.find((unit) => unit.uid === state.activeUid) : undefined;
  const skill = actor && skillsOf(getUnitDef(actor.heroId)).find((candidate) => candidate.id === selectedSkillId);
  const targets = state && actor && skill ? getSelectableTargets(state, actor, skill).map((unit) => unit.uid) : [];

  return (
    <div ref={root} className="pointer-events-none absolute inset-0">
      {units.map((unit) => (
        <UnitPlate
          key={unit.uid}
          unit={unit}
          place={layout.place(unit.side, unit.slot, getUnitDef(unit.heroId).scale)}
          active={unit.uid === activeUid}
          compact={layout.portrait || size.height < 500}
          targetable={targets.includes(unit.uid)}
          onTarget={(targetUid) => actor && skill && submit({ uid: actor.uid, skillId: skill.id, targetUid })}
        />
      ))}
    </div>
  );
}
