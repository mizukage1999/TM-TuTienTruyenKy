import { getCharacterArt } from '@/assets/manifest';
import { FactionIcon, PassiveGlyph, RoleBadge, SkillGlyph, Stars } from '@/components/ui/icons';
import { Modal } from '@/components/ui/Modal';
import { FACTIONS, HERO_LEVEL_CAP, RARITIES, getLevelCost, getUnitDef, skillsOf } from '@/data';
import { getHeroPower, growStats } from '@/domain/rules/team';
import type { OwnedHero, SkillDef } from '@/domain/types';
import { formatNumber } from '@/features/battle/log';
import { useGameStore } from '@/stores/gameStore';

const KIND: Record<SkillDef['kind'], string> = { basic: 'Đánh thường', ultimate: 'Kỹ năng Nộ' };
const percent = (value: number) => `${Math.round(value * 100)}%`;

export function HeroDetailBody({ hero }: { hero: OwnedHero }) {
  const def = getUnitDef(hero.heroId);
  const stats = growStats(def.baseStats, hero.level, hero.stars);
  const rows: [string, string][] = [
    ['HP', formatNumber(stats.hp)],
    ['Công kích', formatNumber(stats.atk)],
    ['Phòng thủ', formatNumber(stats.def)],
    ['Tốc độ', formatNumber(stats.spd)],
    ['Chí mạng', percent(stats.crit)],
    ['ST chí mạng', percent(stats.critDmg)],
    ['Chính xác', percent(stats.acc)],
    ['Né tránh', percent(stats.eva)],
    ['Kháng hiệu ứng', percent(stats.res)],
  ];

  return (
    <div className="grid gap-5 sm:grid-cols-[210px_1fr]">
      <div>
        <div
          className="relative h-52 overflow-hidden rounded-md border border-gold/60 sm:h-80"
          style={{ background: `radial-gradient(circle at 50% 40%, ${FACTIONS[def.faction].color}66, #101a35 75%)` }}
        >
          <img src={getCharacterArt(def.id)} alt="" className="size-full object-contain p-2" />
        </div>
        <p className="mt-3 text-sm font-semibold text-gold-2">{def.title}</p>
        <p className="mt-1 text-xs leading-relaxed text-mist">{def.story}</p>
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <b style={{ color: RARITIES[def.rarity].color }}>{RARITIES[def.rarity].name}</b>
          <span>Cấp {hero.level}/{HERO_LEVEL_CAP}</span>
          <Stars count={hero.stars} />
          <span className="flex items-center gap-2"><FactionIcon faction={def.faction} size={17} />{FACTIONS[def.faction].name}</span>
          <RoleBadge role={def.role} />
          <span className="text-mist">{def.specialty}</span>
        </div>
        <p className="mt-2 text-sm">Lực chiến <b className="text-gold-2 tabular-nums">{formatNumber(getHeroPower(hero))}</b></p>
        <dl className="mt-3 grid grid-cols-2 gap-x-5 text-xs sm:grid-cols-3">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between border-b border-gold/15 py-1.5">
              <dt className="text-mist">{label}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-4 grid gap-3">
          {skillsOf(def).map((skill) => (
            <li key={skill.id} className="flex gap-3">
              <SkillGlyph skill={skill} heroId={def.id} className="size-11 flex-none border border-gold/60" />
              <div className="text-xs leading-relaxed">
                <p className="text-sm font-bold">
                  {skill.name}{' '}
                  <span className="font-medium text-gold">
                    {KIND[skill.kind]}
                    {skill.kind === 'ultimate' ? `, tiêu hao ${def.rage.cost} Nộ` : ''}
                  </span>
                </p>
                <p className="text-mist">{skill.description}</p>
              </div>
            </li>
          ))}
          {def.passives.map((passive) => (
            <li key={passive.name} className="flex gap-3">
              <PassiveGlyph className="size-11 flex-none border border-gold/60" />
              <div className="text-xs leading-relaxed">
                <p className="text-sm font-bold">{passive.name} <span className="font-medium text-gold">Nội tại</span></p>
                <p className="text-mist">{passive.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function LevelUpBar({ hero }: { hero: OwnedHero }) {
  const profile = useGameStore((state) => state.profile);
  const { levelUp, notify } = useGameStore.getState();
  const capped = hero.level >= HERO_LEVEL_CAP;
  const cost = getLevelCost(hero.level);
  const ready = !capped && profile.gold >= cost.gold && profile.essence >= cost.essence;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gold/25 pt-4">
      <p className="text-xs text-mist">
        {capped
          ? 'Đã đạt giới hạn cấp hiện tại. Đột phá đang phát triển.'
          : `Cần ${formatNumber(cost.gold)} vàng và ${formatNumber(cost.essence)} Tu Linh Đan.`}
      </p>
      <button
        className="btn btn-gold"
        disabled={!ready}
        data-testid="level-up"
        onClick={() => {
          if (levelUp(hero.heroId)) notify(`${getUnitDef(hero.heroId).name} đã lên cấp ${hero.level + 1}.`);
        }}
      >
        Tăng cấp
      </button>
    </div>
  );
}

export function HeroDetail({ hero, onClose }: { hero: OwnedHero; onClose: () => void }) {
  const live = useGameStore((state) => state.roster.find((item) => item.heroId === hero.heroId)) ?? hero;
  return (
    <Modal title={getUnitDef(live.heroId).name} onClose={onClose} wide>
      <HeroDetailBody hero={live} />
      <LevelUpBar hero={live} />
    </Modal>
  );
}
