import * as Phaser from 'phaser';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { Header } from '@/components/layout/Header';
import { Modal } from '@/components/ui/Modal';
import { getStage } from '@/data';
import { isFullTeam, toTeamMembers } from '@/domain/rules/team';
import type { StageDef } from '@/domain/types';
import { isStageUnlocked, useGameStore } from '@/stores/gameStore';
import { useBattleStore } from './battleStore';
import { BattleDirector } from './director';
import { BattleHud } from './hud/BattleHud';
import { ResultOverlay } from './hud/ResultOverlay';
import { BattleScene, getPixelRatio } from './scene/BattleScene';

function BattleView({ stage }: { stage: StageDef }) {
  const host = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const ended = useBattleStore((state) => state.phase === 'ended');
  const setPaused = useBattleStore((state) => state.setPaused);
  const navigate = useNavigate();

  useEffect(() => {
    const parent = host.current;
    if (!parent) return;
    const { formation, roster } = useGameStore.getState();
    useBattleStore.getState().start(
      stage,
      { members: toTeamMembers(formation, roster), formationId: formation.formationId, tactic: formation.tactic },
      crypto.getRandomValues(new Int32Array(1))[0] ?? Date.now(),
    );

    let game: Phaser.Game | null = null;
    let director: BattleDirector | null = null;
    let cancelled = false;
    setReady(false);
    setProgress(0);

    // Chờ font để số sát thương trong Phaser hiển thị đúng dấu tiếng Việt.
    const boot = async () => {
      await document.fonts.load('800 24px "Be Vietnam Pro"', 'Chí mạng ưởẫ').catch(() => undefined);
      if (cancelled) return;
      const scene = new BattleScene(
        stage,
        useBattleStore.getState().units,
        (created) => {
          if (cancelled) return;
          setReady(true);
          director = new BattleDirector(created);
          if (useBattleStore.getState().paused) created.setPaused(true);
          void created.wait(650).then(() => director?.run());
        },
        (value) => !cancelled && setProgress(value),
      );
      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent,
        backgroundColor: '#0A1126',
        scale: {
          mode: Phaser.Scale.NONE,
          width: Math.round(parent.clientWidth * getPixelRatio()),
          height: Math.round(parent.clientHeight * getPixelRatio()),
          zoom: 1 / getPixelRatio(),
        },
        banner: false,
        audio: { noAudio: true },
        input: { mouse: false, touch: false, keyboard: false },
        scene,
      });
    };
    void boot();

    const observer = new ResizeObserver(() => {
      if (!game?.isBooted || parent.clientWidth === 0) return;
      const ratio = getPixelRatio();
      game.scale.setZoom(1 / ratio);
      game.scale.resize(Math.round(parent.clientWidth * ratio), Math.round(parent.clientHeight * ratio));
    });
    observer.observe(parent);

    return () => {
      cancelled = true;
      observer.disconnect();
      director?.dispose();
      game?.destroy(true);
    };
  }, [stage, attempt]);

  const requestLeave = useCallback(() => {
    if (useBattleStore.getState().phase === 'ended') return navigate('/');
    setPaused(true);
    setLeaving(true);
  }, [navigate, setPaused]);

  return (
    <div className="relative h-dvh overflow-hidden bg-abyss" data-testid="battle">
      <div ref={host} className="absolute inset-0" />
      <BattleHud header={<Header onOverlay={setPaused} />} onLeave={requestLeave} visible={ready} />
      {!ready && (
        <div className="absolute inset-0 z-40 grid place-content-center gap-3 bg-abyss text-center" role="status">
          <p className="text-gold text-xl font-extrabold">{stage.name}</p>
          <div className="bar h-2 w-64"><i className="bg-gold-2" style={{ transform: `scaleX(${progress})` }} /></div>
          <p className="text-xs text-mist">Đang bày trận...</p>
        </div>
      )}
      {ended && <ResultOverlay key={attempt} stage={stage} onReplay={() => setAttempt((value) => value + 1)} />}
      {leaving && (
        <Modal
          title="Rời trận?"
          onClose={() => {
            setLeaving(false);
            setPaused(false);
          }}
          footer={
            <>
              <button className="btn btn-blue" onClick={() => navigate('/')}>Rời trận</button>
              <button
                className="btn btn-gold"
                onClick={() => {
                  setLeaving(false);
                  setPaused(false);
                }}
              >
                Đánh tiếp
              </button>
            </>
          }
        >
          <p className="text-sm text-mist">Trận đang đánh sẽ không được lưu. Đội hình và tiến trình vẫn giữ nguyên.</p>
        </Modal>
      )}
    </div>
  );
}

export default function BattlePage() {
  const { stageId } = useParams();
  const stage = getStage(stageId);
  const cleared = useGameStore((state) => state.clearedStages);
  const full = useGameStore((state) => isFullTeam(state.formation.slots));

  if (!stage || !isStageUnlocked(stage, cleared)) return <Navigate to="/" replace />;
  if (!full) return <Navigate to="/doi-hinh" replace />;
  return <BattleView key={stage.id} stage={stage} />;
}
