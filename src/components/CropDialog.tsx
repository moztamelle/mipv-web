import { type PointerEvent, useEffect, useRef, useState } from 'react';
import Button from './Button';
import Dialog from './Dialog';

const RATIO = 16 / 9;
const MAX_WIDTH = 1280;
const clamp = (value: number, max: number) => Math.min(Math.max(0, value), Math.max(0, max));

interface Props {
  file: File;
  onDone: (cropped: File) => void;
  onCancel: () => void;
  onError: () => void;
}

/** Corte obrigatório dos cartazes e capas em 16:9: arrasta-se a imagem e aproxima-se. */
export default function CropDialog({ file, onDone, onCancel, onError }: Props) {
  const image = useRef<HTMLImageElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [src, setSrc] = useState('');
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  /** Centro do corte, em píxeis da imagem. */
  const [center, setCenter] = useState({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const cw = Math.min(size.w, size.h * RATIO) / zoom;
  const ch = cw / RATIO;
  const left = clamp(center.x - cw / 2, size.w - cw);
  const top = clamp(center.y - ch / 2, size.h - ch);

  /** Move o corte; parte sempre da posição visível, para não "colar" às margens. */
  const move = (dx: number, dy: number) => setCenter({ x: clamp(left + dx, size.w - cw) + cw / 2, y: clamp(top + dy, size.h - ch) + ch / 2 });

  const onPointerMove = (e: PointerEvent) => {
    if (!drag.current || !stage.current) return;
    const scale = cw / stage.current.clientWidth;
    move((drag.current.x - e.clientX) * scale, (drag.current.y - e.clientY) * scale);
    drag.current = { x: e.clientX, y: e.clientY };
  };

  const finish = () => {
    if (!image.current) return;
    setBusy(true);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(Math.min(MAX_WIDTH, cw));
    canvas.height = Math.round(canvas.width / RATIO);
    const ctx = canvas.getContext('2d')!;
    // O JPEG não tem transparência
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image.current, left, top, cw, ch, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => (blob ? onDone(new File([blob], 'cartaz.jpg', { type: 'image/jpeg' })) : onError()), 'image/jpeg', 0.92);
  };

  return (
    <Dialog open title="Ajustar a imagem" onClose={onCancel}>
      <div className="crop">
        <p className="confirm__message">Arraste a imagem para escolher a parte que aparece. Fica sempre em 16:9, como na app.</p>
        <div
          ref={stage}
          className="crop__stage"
          tabIndex={0}
          role="group"
          aria-label="Área do corte. Use as setas para mover a imagem."
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={onPointerMove}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onKeyDown={(e) => {
            const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
            if (!step) return;
            e.preventDefault();
            move((step[0] * cw) / 20, (step[1] * ch) / 20);
          }}
        >
          {src && (
            <img
              ref={image}
              src={src}
              alt=""
              draggable={false}
              onLoad={(e) => {
                const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
                setSize({ w, h });
                setCenter({ x: w / 2, y: h / 2 });
              }}
              onError={onError}
              style={size.w ? { width: `${(size.w / cw) * 100}%`, left: `${(-left / cw) * 100}%`, top: `${(-top / ch) * 100}%` } : { visibility: 'hidden' }}
            />
          )}
        </div>
        <label className="crop__zoom">
          Aproximar
          <input type="range" min={1} max={3} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
        </label>
        <div className="dialog__footer">
          <Button variant="ghost" onClick={onCancel}>Voltar</Button>
          <Button onClick={finish} disabled={!size.w || busy}>Usar imagem</Button>
        </div>
      </div>
    </Dialog>
  );
}
