import { useRef, useState } from 'react';
import Avatar from './Avatar';
import Button from './Button';

/** Foto de perfil: escolher (JPG/PNG até 5 MB) ou remover. A API redimensiona e comprime. */
export default function PhotoPicker({
  name,
  photo,
  onUpload,
  onRemove,
}: {
  name: string;
  photo: string | null;
  onUpload: (file: File) => Promise<string | null>;
  onRemove: () => Promise<string | null>;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (fn: () => Promise<string | null>) => {
    setBusy(true);
    setError((await fn()) ?? '');
    setBusy(false);
  };

  return (
    <div className="photo-picker">
      <Avatar name={name} photo={photo} size={88} />
      <div>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png"
          hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            if (file.size > 5 * 1024 * 1024) return setError('A imagem pode ter no máximo 5 MB.');
            void run(() => onUpload(file));
          }}
        />
        <Button variant="light" onClick={() => input.current?.click()} loading={busy}>
          {photo ? 'Trocar foto' : 'Escolher foto'}
        </Button>
        {photo && (
          <Button variant="ghost" onClick={() => run(onRemove)} disabled={busy}>
            Remover
          </Button>
        )}
        {error && <p className="field__error">{error}</p>}
      </div>
    </div>
  );
}
