import Icon from '@/components/Icon';
import { useAudio } from '@/zustand/audio';
import { useEffect, useRef, useState } from 'react';

const SALTO = 30;
const tempo = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = Math.floor(s % 60);
  return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(ss).padStart(2, '0')}`;
};

/**
 * Leitor de áudio fixo no canto inferior direito. Fica por cima do site, sem o bloquear, e continua a tocar
 * quando se muda de página.
 */
export default function LeitorFlutuante() {
  const { atual, fechar } = useAudio();
  const ref = useRef<HTMLAudioElement>(null);
  const [aTocar, setATocar] = useState(false);
  const [aCarregar, setACarregar] = useState(true);
  const [pos, setPos] = useState(0);
  const [dur, setDur] = useState(0);
  const [falhou, setFalhou] = useState(false);
  const [mini, setMini] = useState(false);

  useEffect(() => {
    setPos(0); setDur(0); setFalhou(false); setACarregar(true); setMini(false);
    ref.current?.play().catch(() => undefined);
  }, [atual?.id]);

  if (!atual) return null;
  const a = () => ref.current!;
  const alternar = () => (a().paused ? a().play().catch(() => undefined) : a().pause());
  const saltar = (d: number) => { a().currentTime = Math.max(0, Math.min(dur || a().duration || 0, a().currentTime + d)); };

  return (
    <aside className={`flutuante ${mini ? 'is-mini' : ''}`} aria-label="Leitor de áudio">
      {!falhou && (
        <audio
          ref={ref}
          src={atual.src}
          preload="auto"
          autoPlay
          onPlay={() => setATocar(true)}
          onPause={() => setATocar(false)}
          onWaiting={() => setACarregar(true)}
          onCanPlay={() => setACarregar(false)}
          onPlaying={() => setACarregar(false)}
          onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
          onDurationChange={(e) => setDur(e.currentTarget.duration)}
          onTimeUpdate={(e) => setPos(e.currentTarget.currentTime)}
          onEnded={() => setATocar(false)}
          onError={() => setFalhou(true)}
        />
      )}
      <div className="flutuante__topo">
        <span className={`flutuante__capa ${aTocar ? 'is-playing' : ''}`}>
          {atual.capa ? <img src={atual.capa} alt="" /> : <Icon name="music" size={22} />}
        </span>
        <span className="flutuante__texto">
          <strong title={atual.titulo}>{atual.titulo}</strong>
          <small>{falhou ? 'Leitor alternativo' : aCarregar && aTocar ? 'A carregar…' : atual.subtitulo ?? 'Pregação'}</small>
        </span>
        {mini && !falhou && (
          <button type="button" className="flutuante__play flutuante__play--mini" onClick={alternar} aria-label={aTocar ? 'Pausa' : 'Tocar'}>
            <Icon name={aTocar ? 'pause' : 'tocar'} size={18} />
          </button>
        )}
        <button type="button" className="flutuante__icone" onClick={() => setMini(!mini)} aria-label={mini ? 'Mostrar o leitor' : 'Minimizar o leitor'} title={mini ? 'Mostrar' : 'Minimizar'}>
          <Icon name={mini ? 'chevronUp' : 'chevronDown'} size={18} />
        </button>
        <button type="button" className="flutuante__icone" onClick={fechar} aria-label="Fechar o leitor" title="Fechar">
          <Icon name="x" size={18} />
        </button>
      </div>

      {!mini && (falhou ? (
        atual.embed
          ? <iframe className="flutuante__embed" src={atual.embed} title={atual.titulo} allow="autoplay" />
          : <p className="flutuante__erro">Não foi possível tocar este áudio. Tente mais tarde.</p>
      ) : (
        <>
          <input
            className="leitor__barra flutuante__barra"
            type="range"
            min={0}
            max={dur || 0}
            step={1}
            value={Math.min(pos, dur || 0)}
            onChange={(e) => { a().currentTime = Number(e.target.value); setPos(Number(e.target.value)); }}
            aria-label="Posição"
            style={{ '--p': `${dur ? (pos / dur) * 100 : 0}%` } as React.CSSProperties}
            disabled={!dur}
          />
          <div className="flutuante__fundo">
            <span className="flutuante__tempo">{tempo(pos)}</span>
            <div className="flutuante__botoes">
              <button type="button" onClick={() => saltar(-SALTO)} aria-label={`Recuar ${SALTO} segundos`} title={`-${SALTO}s`}><Icon name="rotateCcw" size={18} /></button>
              <button type="button" className="flutuante__play" onClick={alternar} aria-label={aTocar ? 'Pausa' : 'Tocar'}>
                {aCarregar && aTocar ? <span className="leitor__spin" /> : <Icon name={aTocar ? 'pause' : 'tocar'} size={22} />}
              </button>
              <button type="button" onClick={() => saltar(SALTO)} aria-label={`Avançar ${SALTO} segundos`} title={`+${SALTO}s`}><Icon name="rotateCw" size={18} /></button>
            </div>
            <span className="flutuante__tempo">{dur ? tempo(dur) : '--:--'}</span>
          </div>
        </>
      ))}
    </aside>
  );
}
