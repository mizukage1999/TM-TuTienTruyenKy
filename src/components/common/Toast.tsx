import { useEffect } from 'react';
import { useGameStore } from '@/stores/gameStore';

export function Toast() {
  const toast = useGameStore((state) => state.toast);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      if (useGameStore.getState().toast?.id === toast.id) useGameStore.setState({ toast: null });
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;
  return (
    <div className="pointer-events-none fixed inset-x-4 top-20 z-[100] flex justify-center">
      <div
        key={toast.id}
        role={toast.tone === 'error' ? 'alert' : 'status'}
        className={`panel pop-in px-6 py-3 text-center text-sm font-semibold ${toast.tone === 'error' ? 'text-[#ffb3ad]' : 'text-gold-2'}`}
      >
        {toast.message}
      </div>
    </div>
  );
}
