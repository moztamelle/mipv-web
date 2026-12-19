import { useConfirm } from '@/zustand/confirm';
import { useEffect, useRef, useState } from 'react';
import Button from './Button';
import Dialog from './Dialog';

/** Janela única de confirmação do site (ver zustand/confirm). Fica montada em App. */
export default function ConfirmHost() {
  const { request, answer } = useConfirm();
  const [value, setValue] = useState('');
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!request) return;
    setValue(request.prompt?.initialValue ?? '');
    // Foco no campo ou em "Voltar", para um Enter distraído não confirmar
    form.current?.querySelector<HTMLElement>('input, textarea, button')?.focus();
  }, [request]);

  if (!request) return null;
  const { prompt } = request;
  const field = { id: 'confirm-value', value, onChange: (e: { target: { value: string } }) => setValue(e.target.value) };

  return (
    <Dialog open title={request.title} onClose={() => answer(null)}>
      <form
        ref={form}
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          answer(value.trim());
        }}
      >
        {request.message && <p className="confirm__message">{request.message}</p>}
        {prompt && (
          <div className="field">
            <label htmlFor="confirm-value">{prompt.label}</label>
            {prompt.multiline ? <textarea rows={3} {...field} /> : <input {...field} />}
          </div>
        )}
        <div className="dialog__footer">
          <Button variant="ghost" onClick={() => answer(null)}>Voltar</Button>
          <Button type="submit" variant={request.danger ? 'danger' : 'primary'} disabled={prompt?.required && !value.trim()}>
            {request.confirmLabel}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
