import { getFallbackArt, getPortrait } from '@/assets/manifest';
import { FACTIONS, getUnitDef } from '@/data';

export function Portrait({ heroId, className = '', flip }: { heroId: string; className?: string; flip?: boolean }) {
  const def = getUnitDef(heroId);
  const color = FACTIONS[def.faction].color;
  return (
    <img
      src={getPortrait(heroId)}
      alt={def.name}
      draggable={false}
      onError={(event) => {
        event.currentTarget.onerror = null;
        event.currentTarget.src = getFallbackArt(def, true);
      }}
      className={`object-cover ${flip ? '-scale-x-100' : ''} ${className}`}
      style={{ background: `radial-gradient(circle at 50% 30%, ${color}88, #142142 78%)` }}
    />
  );
}
