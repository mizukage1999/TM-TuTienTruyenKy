import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}

/** Dùng <dialog> gốc để có sẵn bẫy tiêu điểm và phím Esc. */
export function Modal({ title, onClose, children, footer, wide }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === ref.current && onClose()}
      className={`m-auto w-[calc(100%-1.5rem)] bg-transparent text-cream backdrop:bg-[#050a1ccc] ${wide ? 'max-w-3xl' : 'max-w-md'}`}
    >
      <div className="panel corners pop-in flex max-h-[88dvh] flex-col p-5 sm:p-6">
        <header className="mb-4 flex items-center justify-between gap-4">
          <h2 className="text-gold text-xl font-extrabold">{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Đóng">
            <X size={18} />
          </button>
        </header>
        <div className="min-h-0 overflow-y-auto pr-1">{children}</div>
        {footer && <footer className="mt-5 flex flex-wrap justify-end gap-3">{footer}</footer>}
      </div>
    </dialog>
  );
}
