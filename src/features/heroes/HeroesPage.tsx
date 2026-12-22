import { useMemo, useState } from 'react';
import { FactionIcon, RoleBadge, Stars } from '@/components/ui/icons';
import { Portrait } from '@/components/ui/Portrait';
import { FACTIONS, RARITIES, getUnitDef } from '@/data';
import { getHeroPower } from '@/domain/rules/team';
import { formatNumber } from '@/features/battle/log';
import { HeroDetailBody, LevelUpBar } from '@/features/formation/HeroDetail';
import { useGameStore } from '@/stores/gameStore';

export function HeroesPage() {
  const roster = useGameStore((state) => state.roster);
  const [faction, setFaction] = useState('');
  const [selectedId, setSelectedId] = useState(roster[0]?.heroId ?? '');

  const heroes = useMemo(() => {
    return roster
      .map((hero) => ({ hero, def: getUnitDef(hero.heroId), power: getHeroPower(hero) }))
      .filter(({ def }) => !faction || def.faction === faction)
      .sort((a, b) => b.power - a.power);
  }, [roster, faction]);

  const selected = roster.find((hero) => hero.heroId === selectedId) ?? heroes[0]?.hero;

  return (
    <div className="fade-in mx-auto flex h-full max-w-[1500px] flex-col gap-3 overflow-y-auto p-3 lg:flex-row lg:overflow-hidden lg:p-5">
      <section className="panel flex flex-none flex-col p-3 lg:w-[380px] lg:min-h-0 max-lg:max-h-[52vh]">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h1 className="plate text-base"><span className="text-gold">TU SĨ</span></h1>
          <span className="text-xs text-mist">{heroes.length}/{roster.length}</span>
        </div>
        <select className="field mb-3" aria-label="Lọc theo phe" value={faction} onChange={(event) => setFaction(event.target.value)}>
          <option value="">Mọi phe</option>
          {Object.entries(FACTIONS).map(([id, item]) => (
            <option key={id} value={id}>{item.name}</option>
          ))}
        </select>
        <ul className="grid min-h-0 grid-cols-3 content-start gap-2 overflow-y-auto p-0.5 sm:max-lg:grid-cols-6">
          {heroes.map(({ hero, def, power }) => (
            <li key={def.id}>
              <button
                onClick={() => setSelectedId(def.id)}
                aria-pressed={selected?.heroId === def.id}
                data-testid={`hero-${def.id}`}
                className={`block w-full overflow-hidden rounded-md border-2 bg-ink text-left ${selected?.heroId === def.id ? 'shadow-[0_0_14px_#f3c875]' : ''}`}
                style={{ borderColor: selected?.heroId === def.id ? '#FFE9B5' : RARITIES[def.rarity].color }}
              >
                <span className="relative block">
                  <Portrait heroId={def.id} className="aspect-square w-full" />
                  <span className="absolute top-1 left-1"><FactionIcon faction={def.faction} size={16} /></span>
                  <span className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/85 px-1 pt-3 pb-0.5 text-[10px] font-bold">
                    Cấp {hero.level}
                  </span>
                </span>
                <span className="block px-1 pt-0.5 pb-1 text-center leading-tight">
                  <span className="block truncate text-xs font-semibold">{def.name}</span>
                  <Stars count={hero.stars} size={9} />
                  <span className="mt-0.5 block"><RoleBadge role={def.role} compact /></span>
                  <span className="block text-[11px] font-semibold text-gold-2 tabular-nums">{formatNumber(power)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="panel corners min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
        {selected ? (
          <>
            <h2 className="mb-4 text-2xl font-extrabold">{getUnitDef(selected.heroId).name}</h2>
            <HeroDetailBody hero={selected} />
            <LevelUpBar hero={selected} />
            <p className="mt-3 text-xs text-mist">Tăng sao, đột phá, trang bị và pháp bảo đang phát triển.</p>
          </>
        ) : (
          <p className="text-mist">Chưa có tu sĩ.</p>
        )}
      </section>
    </div>
  );
}
