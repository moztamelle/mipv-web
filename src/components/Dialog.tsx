import { useEffect, useRef, type ReactNode } from 'react';

interface Props {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  /** Classe extra, por exemplo 'dialog--player' para uma janela larga. */
  className?: string;
}

/** Janela modal com <dialog> (fecha com Esc e com o botão). */
export default function Dialog({ open, title, onClose, children, footer, className }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} className={`dialog ${className ?? ''}`} onClose={onClose} aria-labelledby="dialog-title">
      <div className="dialog__header">
        <h2 id="dialog-title">{title}</h2>
        <button type="button" className="dialog__close" onClick={onClose} aria-label="Fechar">
          ×
        </button>
      </div>
      <div className="dialog__body">{children}</div>
      {footer && <div className="dialog__footer">{footer}</div>}
    </dialog>
  );
}
