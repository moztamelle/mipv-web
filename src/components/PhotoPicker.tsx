import { useRef, useState } from 'react';
import Avatar from './Avatar';
import Button from './Button';
import CropDialog from './CropDialog';

/** Foto de perfil: escolher (JPG/PNG, de qualquer tamanho), cortar em quadrado e enviar (reduzida a 500 KB), ou remover. */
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
  const [toCrop, setToCrop] = useState<File | null>(null);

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
            if (!['image/jpeg', 'image/png'].includes(file.type)) return setError('Escolha uma imagem JPG ou PNG.');
            setError('');
            setToCrop(file);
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
      {toCrop && (
        <CropDialog
          file={toCrop}
          ratio={1}
          onCancel={() => setToCrop(null)}
          onDone={(cropped) => {
            setToCrop(null);
            void run(() => onUpload(cropped));
          }}
          onError={() => {
            setToCrop(null);
            setError('Não foi possível abrir esta imagem. Escolha outra.');
          }}
        />
      )}
    </div>
  );
}
