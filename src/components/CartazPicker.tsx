import { fileUrl } from '@/api/setup';
import { useEffect, useRef, useState } from 'react';
import Button from './Button';
import CropDialog from './CropDialog';

const MAX_MB = 5;

interface Props {
  /** Cartaz já guardado. */
  imagem?: string | null;
  /** Imagem escolhida agora; só é enviada ao guardar o formulário. */
  file: File | null;
  onChange: (file: File | null) => void;
  disabled?: boolean;
}

/** Escolha do cartaz de um evento ou anúncio, com pré-visualização. O título fica a cargo de quem o usa. */
export default function CartazPicker({ imagem, file, onChange, disabled }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState('');
  const [toCrop, setToCrop] = useState<File | null>(null);
  useEffect(() => {
    if (!file) return setPreview('');
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const src = preview || (imagem ? fileUrl(imagem) : '');

  const choose = (chosen?: File) => {
    if (!chosen) return;
    if (!['image/jpeg', 'image/png'].includes(chosen.type)) return setError('Escolha uma imagem JPG ou PNG.');
    if (chosen.size > MAX_MB * 1024 * 1024) return setError(`A imagem não pode ter mais de ${MAX_MB} MB.`);
    setError('');
    setToCrop(chosen);
  };

  return (
    <div className="field">
      <div className="image-upload">
        {!src && <div className="image-upload__empty">Sem cartaz</div>}
        {src && (
          <img
            src={src}
            alt="Cartaz"
            onError={() => {
              if (!preview) return;
              setError('Não foi possível abrir esta imagem. Escolha outra.');
              onChange(null);
            }}
          />
        )}
        <input
          ref={input}
          id="cartaz"
          type="file"
          accept="image/jpeg,image/png"
          hidden
          onChange={(ev) => {
            choose(ev.target.files?.[0]);
            ev.target.value = '';
          }}
        />
        {!disabled && (
          <div className="row-actions">
            <Button variant="light" onClick={() => input.current?.click()}>{src ? 'Trocar cartaz' : 'Escolher cartaz'}</Button>
            {file && <Button variant="ghost" onClick={() => onChange(null)}>{imagem ? 'Manter o anterior' : 'Retirar'}</Button>}
          </div>
        )}
      </div>
      {error ? <span className="field__error" role="alert">{error}</span> : <span className="field__hint">JPG ou PNG, até {MAX_MB} MB. É cortado em 16:9.</span>}
      {toCrop && (
        <CropDialog
          file={toCrop}
          onCancel={() => setToCrop(null)}
          onDone={(cropped) => {
            setToCrop(null);
            onChange(cropped);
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
