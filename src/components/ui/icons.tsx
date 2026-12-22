import {
  Brush, ChevronsDown, ChevronsUp, CircleDashed, Droplet, Flame, HeartPulse, Leaf, Megaphone, Moon, MoonStar,
  Orbit, Shield, ShieldHalf, ShieldMinus, ShieldPlus, Skull, Snowflake, Sparkles, Star, Sun, Sword, Swords, SwordsIcon,
  TrendingDown, TrendingUp, VolumeX, WandSparkles, Zap, type LucideIcon,
} from 'lucide-react';
import { FACTIONS, ROLES, STATUSES } from '@/data';
import { Portrait } from './Portrait';
import type { FactionId, RoleId, SkillDef, StatusId, VfxId } from '@/domain/types';

const FACTION_ICONS: Record<FactionId, LucideIcon> = {
  ma: Flame,
  tien: Sun,
  nghich: Moon,
  di: Leaf,
};

const ROLE_ICONS: Record<RoleId, LucideIcon> = {
  guardian: Shield,
  striker: Swords,
  mage: Sparkles,
  support: ChevronsUp,
  controller: Orbit,
  healer: HeartPulse,
};

const STATUS_ICONS: Record<StatusId, LucideIcon> = {
  stun: CircleDashed,
  freeze: Snowflake,
  silence: VolumeX,
  burn: Flame,
  poison: Skull,
  bleed: Droplet,
  shield: Shield,
  taunt: Megaphone,
  counter: SwordsIcon,
  immune: ShieldHalf,
  undying: HeartPulse,
  lifesteal: Droplet,
  atkUp: TrendingUp,
  atkDown: TrendingDown,
  defUp: ShieldPlus,
  defDown: ShieldMinus,
  spdUp: ChevronsUp,
  spdDown: ChevronsDown,
};

const SKILL_STYLES: Record<VfxId, { icon: LucideIcon; from: string; to: string }> = {
  sword: { icon: Sword, from: '#7cc4ff', to: '#14377a' },
  fire: { icon: Flame, from: '#ffb36b', to: '#8a2412' },
  thunder: { icon: Zap, from: '#c8a8ff', to: '#3a1d86' },
  shield: { icon: Shield, from: '#8ff0da', to: '#12584f' },
  ice: { icon: Snowflake, from: '#d2f3ff', to: '#1f5d8f' },
  gold: { icon: Sun, from: '#ffe3a0', to: '#8a5a16' },
  poison: { icon: Skull, from: '#c5f08d', to: '#2c5a1b' },
  shadow: { icon: MoonStar, from: '#c79bff', to: '#331463' },
  wood: { icon: Leaf, from: '#a6f3c4', to: '#13603c' },
  ink: { icon: Brush, from: '#c9d3ea', to: '#1b2136' },
  blood: { icon: Droplet, from: '#ff9d92', to: '#7a0f22' },
};

export function FactionIcon({ faction, size = 20 }: { faction: FactionId; size?: number }) {
  const Icon = FACTION_ICONS[faction];
  const { name, color } = FACTIONS[faction];
  return (
    <span
      role="img"
      aria-label={`Phe ${name}`}
      title={name}
      className="inline-grid flex-none rotate-45 place-items-center rounded-[4px] border bg-ink"
      style={{ width: size, height: size, borderColor: color, color, boxShadow: `0 0 8px ${color}66` }}
    >
      <Icon className="-rotate-45" size={size * 0.62} strokeWidth={2.4} />
    </span>
  );
}

export function RoleBadge({ role, compact }: { role: RoleId; compact?: boolean }) {
  const Icon = ROLE_ICONS[role];
  const { name, color } = ROLES[role];
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap font-semibold" style={{ color }} title={name}>
      <Icon size={compact ? 13 : 15} strokeWidth={2.4} aria-hidden={!compact} />
      {!compact && name}
    </span>
  );
}

export function StatusIcon({ id, duration, stacks }: { id: StatusId; duration: number; stacks: number }) {
  const Icon = STATUS_ICONS[id];
  const { name, kind } = STATUSES[id];
  return (
    <span
      role="img"
      aria-label={`${name}, còn ${duration} lượt`}
      title={`${name}: còn ${duration} lượt${stacks > 1 ? `, ${stacks} tầng` : ''}`}
      className={`relative inline-grid size-[17px] place-items-center rounded-[3px] border text-white ${
        kind === 'buff' ? 'border-[#8fe8c8] bg-[#17694f]' : 'border-[#ffb0a6] bg-[#8a2738]'
      }`}
    >
      <Icon size={12} strokeWidth={2.6} />
      {stacks > 1 && <b className="absolute -right-1 -bottom-1.5 text-[9px] leading-none [text-shadow:0_0_3px_#000,0_0_3px_#000]">{stacks}</b>}
    </span>
  );
}

/** Đánh thường dùng biểu tượng vũ khí, kỹ năng Nộ dùng chân dung tướng. */
export function SkillGlyph({ skill, heroId, className = '' }: { skill: SkillDef; heroId: string; className?: string }) {
  const { icon, from, to } = SKILL_STYLES[skill.vfx];
  const Icon = skill.kind === 'basic' ? (skill.motion === 'melee' ? Sword : WandSparkles) : icon;
  if (skill.kind === 'ultimate') {
    return (
      <span className={`relative block overflow-hidden rounded-lg ${className}`} aria-hidden>
        <Portrait heroId={heroId} className="size-full scale-125" />
        <span className="absolute inset-0 mix-blend-overlay" style={{ background: `linear-gradient(0deg, ${from}, transparent 80%)` }} />
        <Icon className="absolute right-0.5 bottom-0.5 size-[34%] text-white drop-shadow-[0_0_4px_#000]" strokeWidth={2.4} />
      </span>
    );
  }
  return (
    <span
      className={`grid place-items-center overflow-hidden rounded-lg ${className}`}
      style={{ background: `radial-gradient(circle at 50% 32%, ${from}, ${to} 72%)` }}
      aria-hidden
    >
      <Icon className="size-[56%] text-white drop-shadow-[0_0_7px_#fff]" strokeWidth={1.9} />
    </span>
  );
}

export function PassiveGlyph({ className = '' }: { className?: string }) {
  return (
    <span className={`grid place-items-center rounded-lg bg-[radial-gradient(circle_at_50%_32%,#4d679b,#16233f_72%)] ${className}`} aria-hidden>
      <ShieldHalf className="size-[50%] text-mist" strokeWidth={1.7} />
    </span>
  );
}

export function Stars({ count, size = 11 }: { count: number; size?: number }) {
  return (
    <span className="inline-flex gap-px text-gold-2" role="img" aria-label={`${count} sao`}>
      {Array.from({ length: count }, (_, index) => (
        <Star key={index} size={size} fill="currentColor" strokeWidth={0} />
      ))}
    </span>
  );
}
