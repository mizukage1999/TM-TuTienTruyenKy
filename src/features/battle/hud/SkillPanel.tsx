import { useEffect } from 'react';
import { PassiveGlyph, SkillGlyph } from '@/components/ui/icons';
import { Portrait } from '@/components/ui/Portrait';
import { getUnitDef, skillsOf } from '@/data';
import type { SkillDef } from '@/domain/types';
import { useBattleStore } from '../battleStore';
import { MAX_RAGE, getSkillBlock } from '../engine/engine';
import { needsTargetChoice } from '../engine/targeting';
import { formatNumber } from '../log';

export function SkillPanel() {
  const { units, activeUid, phase, state, selectedSkillId, paused, selectSkill, submit } = useBattleStore();
  const unit = units.find((candidate) => candidate.uid === activeUid);
  const mine = unit?.side === 'player';
  // Hồi chiêu lấy từ engine; khi chờ lệnh, phần hiển thị và engine trùng nhau.
  const actor = phase === 'awaiting' ? state?.units.find((candidate) => candidate.uid === activeUid) : undefined;
  const commanding = Boolean(actor) && !paused;

  const use = (skill: SkillDef) => {
    if (!actor || !commanding || getSkillBlock(actor, skill)) return;
    if (needsTargetChoice(skill)) selectSkill(skill.id);
    else submit({ uid: actor.uid, skillId: skill.id });
  };

  useEffect(() => {
    if (!actor) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || document.querySelector('dialog[open]')) return;
      const skill = skillsOf(getUnitDef(actor.heroId))[Number(event.key) - 1];
      if (skill) use(skill);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!unit) return <div className="h-[132px] w-full short:h-16 sm:w-[600px]" />;

  const def = getUnitDef(unit.heroId);
  const selected = actor && skillsOf(def).find((skill) => skill.id === selectedSkillId);
  const message = !mine
    ? 'Đối phương đang hành động'
    : !commanding
      ? paused ? 'Đang tạm dừng' : 'Đang hành động'
      : selected
        ? `${selected.name}: chọn mục tiêu`
        : 'Chọn kỹ năng';

  return (
    <section className="panel flex w-full items-center gap-2.5 px-3 py-2.5 sm:w-auto sm:gap-5 sm:px-5" aria-label="Bảng kỹ năng" data-testid="skill-panel" data-commanding={commanding}>
      <div className="w-[88px] flex-none short:hidden sm:w-[212px]">
        <div className="flex items-center gap-3">
          <Portrait
            heroId={unit.heroId}
            flip={!mine}
            className={`size-14 flex-none rounded-lg border-2 sm:size-18 ${mine ? 'border-gold-2 shadow-[0_0_14px_#f3c87577]' : 'border-danger'}`}
          />
          <div className="hidden min-w-0 flex-1 sm:block">
            <p className="truncate font-bold">{unit.name}</p>
            <p className="text-[11px] text-mist tabular-nums">HP {formatNumber(unit.hp)}/{formatNumber(unit.stats.hp)}</p>
            <div className="bar mt-1 h-2"><i className="bg-gradient-to-b from-[#9ff5b4] to-[#2fa862]" style={{ transform: `scaleX(${unit.hp / unit.stats.hp})` }} /></div>
            <p className="mt-1 text-[11px] text-mist tabular-nums">Nộ {unit.rage}/{MAX_RAGE}</p>
            <div className="bar mt-0.5 h-1.5"><i className={unit.rage >= MAX_RAGE ? 'bg-gold-2' : 'bg-[#5b9dff]'} style={{ transform: `scaleX(${unit.rage / MAX_RAGE})` }} /></div>
          </div>
        </div>
        <p className="mt-1 truncate text-[11px] font-bold tracking-tight sm:hidden">{unit.name}</p>
        <p className="text-[10px] text-mist tabular-nums sm:hidden">Nộ {unit.rage}/{MAX_RAGE}</p>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex justify-between gap-1.5 sm:justify-start sm:gap-3">
          {skillsOf(def).map((skill, index) => {
            const block = getSkillBlock(actor ?? unit, skill);
            const ultimate = skill.kind === 'ultimate';
            const usable = commanding && !block;
            const active = commanding && selectedSkillId === skill.id;
            const cooldown = (actor ?? unit).cooldowns[skill.id] ?? 0;
            return (
              <button
                key={skill.id}
                onClick={() => use(skill)}
                disabled={!usable}
                aria-pressed={active}
                aria-label={`${skill.name}${block ? `, ${block}` : ''}`}
                title={`${skill.name} (phím ${index + 1})\n${skill.description}`}
                data-testid={`skill-${skill.kind}`}
                className="group w-[62px] text-center disabled:cursor-not-allowed sm:w-[84px]"
              >
                <span
                  className={`relative mx-auto block size-13 rounded-lg border-2 transition group-active:scale-95 short:size-12! sm:size-16 ${
                    active ? 'border-[#fff3cf] shadow-[0_0_18px_#8fc2ff]' : ultimate ? 'border-gold-2' : 'border-gold/80'
                  } ${usable ? 'group-hover:brightness-120' : ''} ${ultimate && usable ? 'ult-ready' : ''}`}
                >
                  <SkillGlyph skill={skill} heroId={def.id} className={`size-full rounded-md! ${usable ? '' : 'brightness-45 saturate-50'}`} />
                  {mine && cooldown > 0 && <b className="absolute inset-0 grid place-items-center text-2xl [text-shadow:0_0_6px_#000]">{cooldown}</b>}
                  {mine && ultimate && unit.rage < MAX_RAGE && (
                    <b className="absolute inset-0 grid place-content-center text-[11px] leading-tight [text-shadow:0_0_5px_#000,0_0_5px_#000]">
                      Thiếu<br />{MAX_RAGE - unit.rage} Nộ
                    </b>
                  )}
                </span>
                <span className={`mt-1 line-clamp-2 short:hidden text-[10px] leading-tight font-semibold tracking-tight sm:text-[11px] sm:tracking-normal ${ultimate ? 'text-gold-2' : ''}`}>{skill.name}</span>
              </button>
            );
          })}
          <div className="w-[62px] text-center sm:w-[84px]" title={`${def.passive.name} (nội tại)\n${def.passive.description}`}>
            <PassiveGlyph className="mx-auto size-13 border border-mist/40 short:size-12! sm:size-16" />
            <span className="mt-1 block short:hidden text-[10px] leading-tight text-mist sm:text-[11px]">Nội tại<br />{def.passive.name}</span>
          </div>
        </div>
        <p className={`mt-1 truncate text-center text-xs font-semibold sm:text-left ${commanding ? 'text-gold-2' : 'text-mist'}`} role="status">{message}</p>
      </div>
    </section>
  );
}
