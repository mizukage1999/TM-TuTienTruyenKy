import { Info } from 'lucide-react';
import { useMemo, useState } from 'react';
import { FactionIcon, RoleBadge, Stars } from '@/components/ui/icons';
import { Portrait } from '@/components/ui/Portrait';
import { FACTIONS, RARITIES, ROLES, getUnitDef } from '@/data';
import { getHeroPower } from '@/domain/rules/team';
import type { OwnedHero, Slots } from '@/domain/types';
import { formatNumber } from '@/features/battle/log';

type SortKey = 'power' | 'level' | 'rarity' | 'name';

interface RosterPanelProps {
  roster: OwnedHero[];
  slots: Slots;
  picking: boolean;
  pickedHero: string | null;
  onPick: (heroId: string) => void;
  onInspect: (hero: OwnedHero) => void;
}

const LEVELS = [1, 10, 20];
const POWERS = [8000, 12000, 16000];

function Filter({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: [string, string][] }) {
  return (
    <select className="field" aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
      {options.map(([id, name]) => (
        <option key={id} value={id}>{name}</option>
      ))}
    </select>
  );
}

export function RosterPanel({ roster, slots, picking, pickedHero, onPick, onInspect }: RosterPanelProps) {
  const [faction, setFaction] = useState('');
  const [role, setRole] = useState('');
  const [rarity, setRarity] = useState('');
  const [minLevel, setMinLevel] = useState('');
  const [minPower, setMinPower] = useState('');
  const [sort, setSort] = useState<SortKey>('power');

  const heroes = useMemo(() => {
    const items = roster.map((hero) => ({ hero, def: getUnitDef(hero.heroId), power: getHeroPower(hero) }));
    return items
      .filter(({ hero, def, power }) =>
        (!faction || def.faction === faction) && (!role || def.role === role) && (!rarity || def.rarity === rarity) &&
        (!minLevel || hero.level >= Number(minLevel)) && (!minPower || power >= Number(minPower)),
      )
      .sort((a, b) => {
        if (sort === 'name') return a.def.name.localeCompare(b.def.name, 'vi');
        if (sort === 'level') return b.hero.level - a.hero.level || b.power - a.power;
        if (sort === 'rarity') return RARITIES[b.def.rarity].rank - RARITIES[a.def.rarity].rank || b.power - a.power;
        return b.power - a.power;
      });
  }, [roster, faction, role, rarity, minLevel, minPower, sort]);

  const clear = () => [setFaction, setRole, setRarity, setMinLevel, setMinPower].forEach((set) => set(''));

  return (
    <section
      aria-label="Danh sách tướng"
      className={`panel flex min-h-0 flex-col p-3 transition-shadow lg:w-[330px] xl:w-[400px] ${picking ? 'shadow-[0_0_0_2px_#f3c875,0_0_28px_#f3c87577]!' : ''}`}
    >
      <h2 className="mb-2 flex items-baseline justify-between px-1 font-bold">
        Danh sách tu sĩ <span className="text-xs font-medium text-mist">{heroes.length}/{roster.length}</span>
      </h2>
      <div className="grid grid-cols-3 gap-1.5">
        <Filter label="Lọc theo phe" value={faction} onChange={setFaction} options={[['', 'Mọi phe'], ...Object.entries(FACTIONS).map(([id, item]): [string, string] => [id, item.name])]} />
        <Filter label="Lọc theo vai trò" value={role} onChange={setRole} options={[['', 'Mọi vai trò'], ...Object.entries(ROLES).map(([id, item]): [string, string] => [id, item.name])]} />
        <Filter label="Lọc theo phẩm chất" value={rarity} onChange={setRarity} options={[['', 'Mọi phẩm chất'], ...Object.entries(RARITIES).map(([id, item]): [string, string] => [id, item.name])]} />
        <Filter label="Lọc theo cấp độ" value={minLevel} onChange={setMinLevel} options={[['', 'Mọi cấp'], ...LEVELS.map((level): [string, string] => [String(level), `Từ cấp ${level}`])]} />
        <Filter label="Lọc theo lực chiến" value={minPower} onChange={setMinPower} options={[['', 'Mọi lực chiến'], ...POWERS.map((power): [string, string] => [String(power), `Từ ${formatNumber(power)}`])]} />
        <Filter label="Sắp xếp" value={sort} onChange={(value) => setSort(value as SortKey)} options={[['power', 'Xếp: lực chiến'], ['level', 'Xếp: cấp độ'], ['rarity', 'Xếp: độ hiếm'], ['name', 'Xếp: tên']]} />
      </div>

      {heroes.length === 0 ? (
        <div className="grid flex-1 place-items-center py-10 text-center text-sm text-mist">
          <p>
            Không có tu sĩ phù hợp bộ lọc.
            <button className="mt-3 block w-full font-semibold text-gold-2 underline underline-offset-4" onClick={clear}>Xóa bộ lọc</button>
          </p>
        </div>
      ) : (
        <ul className="mt-3 grid min-h-0 grid-cols-3 content-start gap-2 overflow-y-auto p-0.5 pr-1 sm:max-lg:grid-cols-6">
          {heroes.map(({ hero, def, power }) => {
            const slot = slots.indexOf(def.id);
            const picked = pickedHero === def.id;
            return (
              <li key={def.id} className="relative">
                <button
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.setData('text/hero', def.id);
                    event.dataTransfer.effectAllowed = 'move';
                  }}
                  onClick={() => onPick(def.id)}
                  aria-pressed={picked}
                  data-testid={`roster-${def.id}`}
                  className={`block w-full overflow-hidden rounded-md border-2 bg-ink text-left transition hover:brightness-115 active:scale-[.97] ${picked ? 'shadow-[0_0_14px_#f3c875]' : ''}`}
                  style={{ borderColor: picked ? '#FFE9B5' : RARITIES[def.rarity].color }}
                >
                  <span className="relative block">
                    <Portrait heroId={def.id} className={`aspect-square w-full ${slot >= 0 ? 'brightness-60' : ''}`} />
                    <span className="absolute top-1 left-1"><FactionIcon faction={def.faction} size={16} /></span>
                    {slot >= 0 && <span className="absolute inset-0 grid place-items-center text-xs font-bold text-gold-2 [text-shadow:0_1px_3px_#000]">Ra trận</span>}
                    <span className="absolute right-0 bottom-0 left-0 flex items-end justify-between bg-gradient-to-t from-black/85 px-1 pt-3 pb-0.5 text-[10px] font-bold">
                      <span>Cấp {hero.level}</span>
                      <RoleBadge role={def.role} compact />
                    </span>
                  </span>
                  <span className="block px-1 pt-0.5 pb-1 text-center leading-tight">
                    <span className="block truncate text-xs font-semibold">{def.name}</span>
                    <Stars count={hero.stars} size={9} />
                    <span className="block text-[11px] font-semibold text-gold-2 tabular-nums">{formatNumber(power)}</span>
                  </span>
                </button>
                <button
                  onClick={() => onInspect(hero)}
                  aria-label={`Xem ${def.name}`}
                  className="absolute top-0 right-0 grid size-8 place-items-center text-cream drop-shadow-[0_0_3px_#000] hover:text-gold-2"
                >
                  <Info size={16} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
