import { ArrowLeftRight, Check, Hexagon, Save, Sparkles, Swords, Target } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { FactionIcon } from '@/components/ui/icons';
import { Modal } from '@/components/ui/Modal';
import { BONDS, FACTIONS, FORMATIONS, TACTICS, getUnitDef } from '@/data';
import {
  buildTeam, getActiveBonds, getResonances, isFullTeam, placeHero, recommendTeam, removeHero, swapSlots, toTeamMembers,
} from '@/domain/rules/team';
import type { FormationId, OwnedHero, Slots, TacticId } from '@/domain/types';
import { formatNumber } from '@/features/battle/log';
import { getCurrentStage, useGameStore } from '@/stores/gameStore';
import { FormationSlot } from './FormationSlot';
import { HeroDetail } from './HeroDetail';
import { RosterPanel } from './RosterPanel';

export function FormationPage() {
  const saved = useGameStore((state) => state.formation);
  const roster = useGameStore((state) => state.roster);
  const cleared = useGameStore((state) => state.clearedStages);
  const { saveFormation, notify } = useGameStore.getState();
  const navigate = useNavigate();

  const [slots, setSlots] = useState<Slots>(saved.slots);
  const [formationId, setFormationId] = useState<FormationId>(saved.formationId);
  const [tactic, setTactic] = useState<TacticId>(saved.tactic);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [pickedHero, setPickedHero] = useState<string | null>(null);
  const [choosingFormation, setChoosingFormation] = useState(false);
  const [choosingTactic, setChoosingTactic] = useState(false);
  const [inspecting, setInspecting] = useState<OwnedHero | null>(null);
  const rosterRef = useRef<HTMLDivElement>(null);

  const members = useMemo(
    () => buildTeam(toTeamMembers({ slots }, roster), formationId),
    [slots, formationId, roster],
  );
  const power = members.reduce((sum, member) => sum + member.power, 0);
  const heroIds = members.map((member) => member.heroId);
  const resonances = getResonances(heroIds);
  const bonds = getActiveBonds(heroIds);
  const dirty =
    formationId !== saved.formationId ||
    tactic !== saved.tactic ||
    slots.some((id, index) => id !== saved.slots[index]);
  const full = isFullTeam(slots);
  const stage = getCurrentStage(cleared);

  const clearSelection = () => {
    setSelectedSlot(null);
    setPickedHero(null);
  };
  const apply = (next: Slots) => {
    setSlots(next);
    clearSelection();
  };

  const selectSlot = (slot: number) => {
    if (pickedHero) return apply(placeHero(slots, slot, pickedHero));
    if (selectedSlot === null) return setSelectedSlot(slot);
    if (selectedSlot === slot) return clearSelection();
    if (!slots[selectedSlot] && !slots[slot]) return setSelectedSlot(slot);
    apply(swapSlots(slots, selectedSlot, slot));
  };

  const pickHero = (heroId: string) => {
    if (selectedSlot !== null) return apply(placeHero(slots, selectedSlot, heroId));
    const empty = slots.indexOf(null);
    if (!slots.includes(heroId) && empty >= 0) return apply(placeHero(slots, empty, heroId));
    setPickedHero(pickedHero === heroId ? null : heroId);
  };

  const startSwap = () => {
    if (selectedSlot === null) setSelectedSlot(0);
    setPickedHero(null);
    rosterRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const current = { slots, formationId, tactic };

  const save = () => {
    if (saveFormation(current)) notify('Đã lưu đội hình.');
  };

  const fight = () => {
    if (dirty) saveFormation(current);
    navigate(`/tran-chien/${stage.id}`);
  };

  const selectedName = selectedSlot !== null && slots[selectedSlot] ? getUnitDef(slots[selectedSlot]).name : null;
  const hint = pickedHero
    ? `Chọn một ô để đặt ${getUnitDef(pickedHero).name}.`
    : selectedSlot !== null
      ? selectedName
        ? `Chọn tu sĩ trong danh sách để thay ${selectedName}, hoặc bấm ô khác để đổi chỗ.`
        : `Chọn tu sĩ để đặt vào ô ${selectedSlot + 1}.`
      : full
        ? 'Bấm vào một tu sĩ để thay hoặc đổi chỗ. Có thể kéo thả.'
        : `Cần đủ 6 tu sĩ để ra trận, còn thiếu ${6 - members.length}.`;

  return (
    <div className="fade-in mx-auto flex h-full max-w-[1700px] flex-col gap-3 overflow-y-auto p-2 sm:p-3 lg:flex-row lg:overflow-hidden lg:px-6">
      <section className="panel corners flex flex-none flex-col gap-2.5 p-3 sm:p-4 lg:min-h-0 lg:flex-1">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <h1 className="plate mx-auto text-base sm:text-xl xl:mx-0"><span className="text-gold">ĐỘI HÌNH RA TRẬN</span></h1>
          <div className="flex items-center gap-2.5 leading-tight">
            <Swords size={30} strokeWidth={1.5} className="text-gold-2" />
            <div>
              <p className="text-[11px] font-semibold text-mist">Lực chiến</p>
              <p className="text-gold text-2xl font-extrabold tabular-nums" data-testid="team-power">{formatNumber(power)}</p>
            </div>
          </div>
          <ul className="flex flex-1 flex-wrap gap-x-4 gap-y-1 text-xs" aria-label="Cộng hưởng, duyên phận và trận pháp">
            {resonances.filter((item) => item.tiers.length > 0).map(({ faction, count, tiers }) => (
              <li key={faction} className="flex items-center gap-2 whitespace-nowrap">
                <FactionIcon faction={faction} size={15} />
                <span><b>{FACTIONS[faction].name} x{count}</b> <span className="text-jade">{tiers.map((tier) => tier.label).join(', ')}</span></span>
              </li>
            ))}
            {bonds.map((bond) => (
              <li key={bond.id} className="whitespace-nowrap">
                <b>{bond.name}</b> <span className="text-jade">{bond.label}</span>
              </li>
            ))}
            {bonds.length === 0 && (
              <li className="text-mist">Chưa kích hoạt duyên phận. Ghép đủ nhóm: {BONDS[0]?.name}.</li>
            )}
            <li className="flex items-center gap-1.5 whitespace-nowrap">
              <Hexagon size={15} className="text-gold-2" />
              <b>{FORMATIONS[formationId].name}</b> <span className="text-jade">{FORMATIONS[formationId].effect}</span>
            </li>
            <li className="flex items-center gap-1.5 whitespace-nowrap">
              <Target size={15} className="text-gold-2" />
              <b>{TACTICS[tactic].name}</b>
            </li>
          </ul>
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[auto_1fr] gap-x-2 gap-y-2.5 max-lg:h-[min(92vw,520px)] max-lg:flex-none">
          {[0, 3].map((start) => (
            <div key={start} className="contents">
              <p className="self-center text-[11px] font-semibold text-gold [writing-mode:vertical-rl] rotate-180">{start === 0 ? 'Hàng trước' : 'Hàng sau'}</p>
              <div className="grid min-h-0 grid-cols-3 gap-2 sm:gap-3">
                {[0, 1, 2].map((offset) => {
                  const slot = start + offset;
                  return (
                    <FormationSlot
                      key={slot}
                      slot={slot}
                      member={members.find((member) => member.slot === slot)}
                      selected={selectedSlot === slot}
                      inviting={pickedHero !== null}
                      onSelect={() => selectSlot(slot)}
                      onRemove={() => apply(removeHero(slots, slot))}
                      onDropHero={(heroId) => apply(placeHero(slots, slot, heroId))}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="sticky bottom-0 z-10 -mx-3 mt-auto bg-[#101a35f2] px-3 pt-2 pb-1 lg:static lg:mx-0 lg:bg-transparent lg:px-0 lg:pt-0">
          <p className="min-h-4 text-center text-xs text-mist" role="status">{hint}</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-3">
            <button className="btn btn-blue px-2!" onClick={startSwap}><ArrowLeftRight size={17} /> Đổi người</button>
            <button className="btn btn-blue px-2!" onClick={() => setSlots(recommendTeam(roster, formationId))}><Sparkles size={17} /> Đề xuất</button>
            <button className="btn btn-blue px-2!" onClick={() => setChoosingFormation(true)}><Hexagon size={17} /> Trận pháp</button>
            <button className="btn btn-blue px-2!" onClick={() => setChoosingTactic(true)}><Target size={17} /> Chiến thuật</button>
            <button className="btn btn-blue px-2! max-sm:col-span-2" onClick={save} disabled={!dirty}>
              {dirty ? <Save size={17} /> : <Check size={17} />} {dirty ? 'Lưu đội hình' : 'Đã lưu'}
            </button>
          </div>
          <button className="btn btn-gold mt-2 w-full" onClick={fight} disabled={!full} title={full ? `Ải ${stage.code}: ${stage.name}` : 'Cần đủ 6 tu sĩ'}>
            <Swords size={17} /> Bắt đầu chiến đấu
          </button>
        </div>
      </section>

      <div ref={rosterRef} className="flex flex-none flex-col lg:min-h-0">
        <RosterPanel
          roster={roster}
          slots={slots}
          picking={selectedSlot !== null}
          pickedHero={pickedHero}
          onPick={pickHero}
          onInspect={setInspecting}
        />
      </div>

      {choosingFormation && (
        <Modal title="Trận pháp" onClose={() => setChoosingFormation(false)}>
          <ul className="grid gap-3">
            {Object.values(FORMATIONS).map((formation) => {
              const active = formation.id === formationId;
              return (
                <li key={formation.id}>
                  <button
                    aria-pressed={active}
                    onClick={() => {
                      setFormationId(formation.id);
                      setChoosingFormation(false);
                    }}
                    className={`panel-soft flex w-full items-center gap-4 p-4 text-left transition hover:brightness-125 ${active ? 'border-gold-2! shadow-[0_0_14px_#f3c87566]!' : ''}`}
                  >
                    <Hexagon size={34} strokeWidth={1.3} className={active ? 'text-gold-2' : 'text-mist'} />
                    <span className="flex-1">
                      <b>{formation.name}</b>
                      <span className="block text-sm text-jade">{formation.effect}</span>
                      <span className="block text-xs text-mist">{formation.description}</span>
                    </span>
                    {active && <Check size={20} className="text-gold-2" aria-label="Đang dùng" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </Modal>
      )}
      {choosingTactic && (
        <Modal title="Chiến thuật" onClose={() => setChoosingTactic(false)}>
          <ul className="grid gap-3">
            {(Object.entries(TACTICS) as [TacticId, (typeof TACTICS)[TacticId]][]).map(([id, item]) => {
              const active = id === tactic;
              return (
                <li key={id}>
                  <button
                    aria-pressed={active}
                    onClick={() => {
                      setTactic(id);
                      setChoosingTactic(false);
                    }}
                    className={`panel-soft flex w-full items-center gap-4 p-4 text-left transition hover:brightness-125 ${active ? 'border-gold-2! shadow-[0_0_14px_#f3c87566]!' : ''}`}
                  >
                    <Target size={34} strokeWidth={1.3} className={active ? 'text-gold-2' : 'text-mist'} />
                    <span className="flex-1">
                      <b>{item.name}</b>
                      <span className="block text-sm text-mist">{item.description}</span>
                    </span>
                    {active && <Check size={20} className="text-gold-2" aria-label="Đang dùng" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </Modal>
      )}
      {inspecting && <HeroDetail hero={inspecting} onClose={() => setInspecting(null)} />}
    </div>
  );
}
