import { fileUrl } from '@/api/setup';
import type { Multimedia } from '@/model/multimedia';
import { useEffect, useRef, useState } from 'react';
import Button from './Button';
import CropDialog from './CropDialog';

const MAX_BYTES = 5 * 1024 * 1024;

/** Imagem a mostrar: a capa carregada ou, sem ela, a do link. */
export const coverUrl = (m: Pick<Multimedia, 'capa' | 'miniatura_url'>) => fileUrl(m.capa) ?? (m.miniatura_url || undefined);

interface Props {
  current?: string | null;
  linkUrl: string;
  file: File | null;
  onPick: (file: File | null) => void;
  onRemoveCurrent: () => void;
}

/** Cartaz / capa: escolhe uma imagem do computador e mostra-a; só é enviada ao guardar o formulário. */
export default function CoverPicker({ current, linkUrl, file, onPick, onRemoveCurrent }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<string>();
  const [toCrop, setToCrop] = useState<File | null>(null);

  useEffect(() => {
    if (!file) return setPreview(undefined);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const src = preview ?? coverUrl({ capa: current ?? null, miniatura_url: linkUrl });

  return (
    <div className="cover-picker">
      {src ? <img src={src} alt="Capa do conteúdo" /> : <div className="cover-picker__empty">Sem capa</div>}
      <div className="cover-picker__side">
        <input
          ref={input}
          id="capa"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={(e) => {
            const picked = e.target.files?.[0];
            e.target.value = '';
            if (!picked) return;
            if (!/^image\/(jpeg|png|webp)$/.test(picked.type)) return setError('Escolha uma imagem JPG, PNG ou WebP.');
            if (picked.size > MAX_BYTES) return setError('A imagem pode ter no máximo 5 MB.');
            setError('');
            setToCrop(picked);
          }}
        />
        <div className="row-actions">
          <Button variant="light" onClick={() => input.current?.click()}>{file || current ? 'Trocar imagem' : 'Carregar imagem'}</Button>
          {(file || current) && <Button variant="ghost" onClick={() => (file ? onPick(null) : onRemoveCurrent())}>Remover</Button>}
        </div>
        <span className="field__hint">JPG, PNG ou WebP, até 5 MB. É cortada em 16:9 e enviada ao guardar.</span>
        {error && <span className="field__error" role="alert">{error}</span>}
      </div>
      {toCrop && (
        <CropDialog
          file={toCrop}
          onCancel={() => setToCrop(null)}
          onDone={(cropped) => {
            setToCrop(null);
            onPick(cropped);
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
