import { create } from 'zustand';
import type { StageDef } from '@/domain/types';
import { createBattle, performAction } from './engine/engine';
import type { BattleAction, BattleEvent, BattleState, BattleUnit, Side, TeamConfig, UnitSnapshot } from './engine/types';
import { describeEvent, type LogEntry } from './log';

type Phase = 'loading' | 'playing' | 'ended';

interface BattleStore {
  phase: Phase;
  stage: StageDef | null;
  state: BattleState | null;
  queue: BattleEvent[];
  units: BattleUnit[];
  round: number;
  order: string[];
  activeUid: string | null;
  winner: Side | null;
  log: LogEntry[];
  cutIn: { uid: string; skillName: string } | null;
  paused: boolean;
  skipping: boolean;

  start(stage: StageDef, player: TeamConfig, seed: number): void;
  resolve(action: BattleAction): void;
  takeEvent(): BattleEvent | undefined;
  present(event: BattleEvent): void;
  finish(): void;
  setPaused(paused: boolean): void;
  skip(): void;
  setCutIn(cutIn: BattleStore['cutIn']): void;
}

const LOG_LIMIT = 200;
let logId = 0;

const withSnapshots = (units: BattleUnit[], snapshots: UnitSnapshot[]): BattleUnit[] =>
  snapshots.length === 0
    ? units
    : units.map((unit) => {
        const snapshot = snapshots.find((candidate) => candidate.uid === unit.uid);
        return snapshot ? { ...unit, ...snapshot } : unit;
      });

export const useBattleStore = create<BattleStore>((set, get) => ({
  phase: 'loading',
  stage: null,
  state: null,
  queue: [],
  units: [],
  round: 1,
  order: [],
  activeUid: null,
  winner: null,
  log: [],
  cutIn: null,
  paused: false,
  skipping: false,

  start(stage, player, seed) {
    const { state, events } = createBattle({
      seed,
      player,
      enemy: { members: stage.enemies, formationId: stage.formationId, tactic: 'balanced' },
    });
    set({
      phase: 'playing',
      stage,
      state,
      queue: events,
      units: state.units.map((unit) => ({ ...unit, hp: unit.stats.hp, rage: 0, alive: true, statuses: [] })),
      round: 1,
      order: [],
      activeUid: null,
      winner: null,
      log: [],
      cutIn: null,
      paused: false,
      skipping: false,
    });
  },

  resolve(action) {
    const { state, queue } = get();
    if (!state) return;
    const step = performAction(state, action);
    set({ state: step.state, queue: [...queue, ...step.events], phase: 'playing' });
  },

  takeEvent() {
    const [event, ...rest] = get().queue;
    if (event) set({ queue: rest });
    return event;
  },

  present(event) {
    const { units, log } = get();
    const next = withSnapshots(units, event.snapshots);
    const segments = describeEvent(event, next);
    set({
      units: next,
      log: segments ? [...log, { id: ++logId, segments, heading: event.type === 'round' }].slice(-LOG_LIMIT) : log,
      ...(event.type === 'round' ? { round: event.round, order: event.order } : {}),
      ...(event.type === 'turn' ? { activeUid: event.uid } : {}),
      ...(event.type === 'end' ? { activeUid: null, winner: event.winner } : {}),
    });
  },

  finish: () => set({ phase: 'ended', cutIn: null, paused: false, skipping: false }),
  setPaused: (paused) => {
    if (get().phase !== 'ended') set({ paused });
  },
  skip: () => {
    if (get().phase !== 'ended') set({ skipping: true, paused: false, cutIn: null });
  },
  setCutIn: (cutIn) => set({ cutIn }),
}));
