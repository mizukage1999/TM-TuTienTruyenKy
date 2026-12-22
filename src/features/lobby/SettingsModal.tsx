import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { useGameStore } from '@/stores/gameStore';

function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 border-b border-gold/20 py-3">
      <span>
        <span className="font-semibold">{label}</span>
        {hint && <span className="block text-xs text-mist">{hint}</span>}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span className="relative h-6 w-11 flex-none rounded-full border border-gold/60 bg-abyss transition peer-checked:bg-jade peer-focus-visible:outline-2 peer-focus-visible:outline-gold-2 after:absolute after:top-0.5 after:left-0.5 after:size-4.5 after:rounded-full after:bg-cream after:transition peer-checked:after:translate-x-5" />
    </label>
  );
}

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const settings = useGameStore((state) => state.settings);
  const { updateSettings, resetProgress, notify } = useGameStore.getState();
  const [confirming, setConfirming] = useState(false);

  return (
    <Modal title="Cài đặt" onClose={onClose}>
      <div className="border-b border-gold/20 py-3">
        <p className="font-semibold">Tốc độ trận đấu</p>
        <p className="mt-1 text-xs text-mist">Trận luôn tự động. Có thể tạm dừng hoặc bỏ qua diễn hoạt.</p>
        <div className="mt-3 flex gap-2">
          {([1, 2, 3] as const).map((speed) => (
            <button
              key={speed}
              className={`btn flex-1 ${settings.speed === speed ? 'btn-gold' : 'btn-blue'}`}
              aria-pressed={settings.speed === speed}
              onClick={() => updateSettings({ speed })}
            >
              x{speed}
            </button>
          ))}
        </div>
      </div>
      <Toggle label="Nhạc nền" hint="Đã lưu lựa chọn, bản này chưa có nhạc." checked={settings.music} onChange={(music) => updateSettings({ music })} />
      <Toggle label="Âm thanh hiệu ứng" hint="Đã lưu lựa chọn, bản này chưa có âm thanh." checked={settings.sfx} onChange={(sfx) => updateSettings({ sfx })} />
      <div className="pt-4">
        {confirming ? (
          <div className="rounded-md border border-danger/60 bg-danger/10 p-3">
            <p className="text-sm">Xóa đội hình, tiến trình và phần thưởng đã lưu trên trình duyệt này?</p>
            <div className="mt-3 flex gap-2">
              <button
                className="btn btn-danger flex-1"
                onClick={() => {
                  resetProgress();
                  notify('Đã đặt lại tiến trình.');
                  onClose();
                }}
              >
                Xóa dữ liệu
              </button>
              <button className="btn btn-blue flex-1" onClick={() => setConfirming(false)}>
                Giữ lại
              </button>
            </div>
          </div>
        ) : (
          <button className="text-sm text-mist underline underline-offset-4 hover:text-cream" onClick={() => setConfirming(true)}>
            Đặt lại tiến trình
          </button>
        )}
      </div>
    </Modal>
  );
}
