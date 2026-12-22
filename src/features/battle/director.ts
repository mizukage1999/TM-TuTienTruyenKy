import { getUnitDef } from '@/data';
import { useGameStore } from '@/stores/gameStore';
import { useBattleStore } from './battleStore';
import { chooseAction } from './engine/ai';
import { getUnit } from './engine/engine';
import type { BattleEvent, BattleUnit } from './engine/types';

type EventOf<T extends BattleEvent['type']> = Extract<BattleEvent, { type: T }>;

/** Những gì phần hiển thị phải cung cấp. Thời gian do renderer giữ để tạm dừng và tăng tốc đồng bộ. */
export interface BattleRenderer {
  windUp(event: EventOf<'action'>): Promise<void>;
  impact(event: BattleEvent): void;
  recover(): Promise<void>;
  wait(ms: number): Promise<void>;
  sync(units: BattleUnit[]): void;
  setActive(uid: string | null): void;
  setPaused(paused: boolean): void;
  setSpeed(speed: number): void;
}

/** Thời gian nghỉ sau mỗi sự kiện nằm ngoài một đòn đánh. */
const PAUSES: Partial<Record<BattleEvent['type'], number>> = {
  round: 420,
  turn: 140,
  damage: 420,
  heal: 260,
  skip: 520,
  death: 420,
  shield: 60,
  end: 900,
};

/** Các sự kiện thuộc về đòn đánh vừa thi triển. */
const isResult = (event: BattleEvent | undefined): event is BattleEvent =>
  event !== undefined && !['turn', 'round', 'action', 'skip', 'end'].includes(event.type);

/** Phát sự kiện của engine theo thời gian và xin lệnh kế tiếp từ người chơi hoặc AI. */
export class BattleDirector {
  private disposed = false;
  private wake: (() => void) | null = null;
  private readonly unsubscribe: (() => void)[];

  constructor(private readonly renderer: BattleRenderer) {
    this.unsubscribe = [
      useBattleStore.subscribe((state, previous) => {
        if (state.paused !== previous.paused) renderer.setPaused(state.paused);
        if (state.pendingAction !== previous.pendingAction || state.skipping !== previous.skipping) this.wake?.();
      }),
      useGameStore.subscribe((state, previous) => {
        if (state.settings.speed !== previous.settings.speed) renderer.setSpeed(state.settings.speed);
        if (state.settings.auto !== previous.settings.auto) this.wake?.();
      }),
    ];
    renderer.setSpeed(useGameStore.getState().settings.speed);
  }

  dispose() {
    this.disposed = true;
    this.wake?.();
    this.unsubscribe.forEach((stop) => stop());
  }

  async run(): Promise<void> {
    while (!this.disposed) {
      const store = useBattleStore.getState();
      if (store.queue.length > 0) {
        await this.playNext();
        continue;
      }
      if (!store.state) return;
      if (store.state.winner) {
        this.renderer.sync(store.units);
        store.finish();
        return;
      }

      const actor = getUnit(store.state, store.state.activeUid ?? '');
      const automatic = actor.side === 'enemy' || useGameStore.getState().settings.auto || store.skipping;
      if (automatic) {
        store.resolve(chooseAction(store.state));
        continue;
      }
      if (store.pendingAction) {
        store.resolve(store.pendingAction);
        continue;
      }
      if (store.phase !== 'awaiting') store.awaitCommand(getUnitDef(actor.heroId).basic.id);
      await new Promise<void>((resolve) => {
        this.wake = resolve;
      });
      this.wake = null;
    }
  }

  private async playNext() {
    const store = useBattleStore.getState();
    const event = store.takeEvent();
    if (!event) return;
    if (store.skipping) {
      store.present(event);
      return;
    }
    if (event.type === 'action') return this.playAction(event);

    store.present(event);
    if (event.type === 'turn') this.renderer.setActive(event.uid);
    this.renderer.impact(event);
    const pause = PAUSES[event.type];
    if (pause) await this.renderer.wait(pause);
  }

  private async playAction(action: EventOf<'action'>) {
    const store = useBattleStore.getState();
    store.present(action);
    if (action.kind === 'ultimate') {
      store.setCutIn({ uid: action.uid, skillName: action.skillName });
      await this.renderer.wait(850);
      store.setCutIn(null);
    }
    await this.renderer.windUp(action);

    const hits = new Map<string, number>();
    while (!this.disposed && isResult(useBattleStore.getState().queue[0])) {
      const event = store.takeEvent();
      if (!event) break;
      if (event.type === 'damage' || event.type === 'miss') {
        // Các mục tiêu khác nhau trúng gần như cùng lúc; đòn lặp lên một mục tiêu thì tách nhịp.
        const count = hits.get(event.target) ?? 0;
        await this.renderer.wait(count > 0 ? 190 : hits.size > 0 ? 55 : 0);
        hits.set(event.target, count + 1);
      }
      store.present(event);
      this.renderer.impact(event);
    }
    await this.renderer.recover();
  }
}
