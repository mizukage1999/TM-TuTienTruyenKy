import { getCharacterArt } from '@/assets/manifest';
import { FactionIcon, PassiveGlyph, RoleBadge, SkillGlyph, Stars } from '@/components/ui/icons';
import { Modal } from '@/components/ui/Modal';
import { FACTIONS, RARITIES, getUnitDef, skillsOf } from '@/data';
import { getHeroPower, growStats } from '@/domain/rules/team';
import type { OwnedHero, SkillDef } from '@/domain/types';
import { formatNumber } from '@/features/battle/log';

const KIND: Record<SkillDef['kind'], string> = { basic: 'Đánh thường', skill: 'Kỹ năng', ultimate: 'Tuyệt Kỹ' };
const percent = (value: number) => `${Math.round(value * 100)}%`;

export function HeroDetail({ hero, onClose }: { hero: OwnedHero; onClose: () => void }) {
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
    <Modal title={def.name} onClose={onClose} wide>
      <div className="grid gap-5 sm:grid-cols-[210px_1fr]">
        <div>
          <div
            className="relative h-52 overflow-hidden rounded-md border border-gold/60 sm:h-80"
            style={{ background: `radial-gradient(circle at 50% 40%, ${FACTIONS[def.faction].color}66, #101a35 75%)` }}
          >
            <img src={getCharacterArt(def.id)} alt="" className="size-full object-contain p-2" />
          </div>
          <p className="mt-3 text-sm font-semibold text-gold-2">{def.title}</p>
          <p className="mt-1 text-xs leading-relaxed text-mist">{def.description}</p>
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <b style={{ color: RARITIES[def.rarity].color }}>{def.rarity}</b>
            <span>Cấp {hero.level}</span>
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
                    {skill.name} <span className="font-medium text-gold">{KIND[skill.kind]}{skill.cooldown > 0 && `, hồi chiêu ${skill.cooldown} lượt`}</span>
                  </p>
                  <p className="text-mist">{skill.description}</p>
                </div>
              </li>
            ))}
            <li className="flex gap-3">
              <PassiveGlyph className="size-11 flex-none border border-gold/60" />
              <div className="text-xs leading-relaxed">
                <p className="text-sm font-bold">{def.passive.name} <span className="font-medium text-gold">Nội tại</span></p>
                <p className="text-mist">{def.passive.description}</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </Modal>
  );
}
