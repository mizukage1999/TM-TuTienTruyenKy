import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { getCharacterArt } from '@/assets/manifest';
import { FactionIcon, RoleBadge, Stars } from '@/components/ui/icons';
import { FACTIONS, getUnitDef } from '@/data';
import type { BuiltMember } from '@/domain/rules/team';
import { formatNumber } from '@/features/battle/log';

interface FormationSlotProps {
  slot: number;
  member: BuiltMember | undefined;
  selected: boolean;
  inviting: boolean;
  onSelect: () => void;
  onRemove: () => void;
  onDropHero: (heroId: string) => void;
}

export function FormationSlot({ slot, member, selected, inviting, onSelect, onRemove, onDropHero }: FormationSlotProps) {
  const [over, setOver] = useState(false);
  const def = member && getUnitDef(member.heroId);
  const color = def ? FACTIONS[def.faction].color : '#6f86b5';
  const position = `${slot < 3 ? 'Hàng trước' : 'Hàng sau'}, ô ${slot + 1}`;

  return (
    <div
      className="relative min-h-0"
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        const heroId = event.dataTransfer.getData('text/hero');
        if (heroId) onDropHero(heroId);
      }}
    >
      <button
        onClick={onSelect}
        aria-pressed={selected}
        aria-label={def ? `${position}: ${def.name}` : `${position}: trống`}
        data-testid={`slot-${slot}`}
        data-hero={member?.heroId ?? ''}
        draggable={Boolean(member)}
        onDragStart={(event) => member && event.dataTransfer.setData('text/hero', member.heroId)}
        className={`group relative block size-full overflow-hidden rounded-lg border transition ${
          selected ? 'border-[#ffe9b5] shadow-[0_0_22px_#f3c875aa]' : over || inviting ? 'border-gold-2 shadow-[0_0_14px_#f3c87577]' : 'border-[#8fb0e466] hover:border-gold'
        }`}
        style={{ background: `linear-gradient(180deg, #1a2c5299 0%, ${color}2e 62%, ${color}66 100%)` }}
      >
        {/* Bệ linh quang dưới chân tướng. */}
        <span
          className="absolute bottom-[15%] left-1/2 h-[17%] w-[84%] -translate-x-1/2 rounded-[50%] border"
          style={{ borderColor: color, boxShadow: `0 0 22px ${color}, inset 0 0 22px ${color}88` }}
        />
        {def && member ? (
          <>
            <img
              src={getCharacterArt(def.id)}
              alt=""
              draggable={false}
              className="absolute bottom-[17%] left-1/2 h-[82%] max-w-none -translate-x-1/2 object-contain drop-shadow-[0_6px_10px_#050a1caa] transition duration-200 group-hover:scale-[1.03]"
            />
            <span className="absolute top-2.5 left-2.5"><FactionIcon faction={def.faction} size={20} /></span>
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#081022f5] via-[#0b1530e6] to-transparent px-0.5 pt-6 pb-1.5 sm:px-1.5 text-center leading-tight">
              <span className="block truncate text-[12px] font-bold tracking-tight sm:text-base sm:tracking-normal">{def.name}</span>
              <span className="flex flex-wrap items-center justify-center gap-x-2 text-[10px] sm:text-xs">
                <span>Cấp {member.level}</span>
                <Stars count={member.stars} size={10} />
              </span>
              <span className="mt-0.5 flex items-center justify-center gap-x-2 text-[10px] sm:text-xs">
                <span className="max-sm:hidden"><RoleBadge role={def.role} /></span>
                <span className="font-bold text-gold-2 tabular-nums">{formatNumber(member.power)}</span>
              </span>
            </span>
          </>
        ) : (
          <span className="absolute inset-0 grid place-content-center justify-items-center gap-1 text-xs font-semibold text-mist">
            <Plus size={30} strokeWidth={1.4} className={inviting ? 'text-gold-2' : ''} />
            Ô {slot + 1}
          </span>
        )}
      </button>
      {def && (
        <button
          onClick={onRemove}
          aria-label={`Loại ${def.name} khỏi đội`}
          className="absolute top-0 right-0 grid size-10 place-items-center text-mist drop-shadow-[0_0_3px_#000] transition hover:text-danger"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}
