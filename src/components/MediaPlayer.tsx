import { BASE_URL } from '@/api/setup';
import Icon from '@/components/Icon';
import { useEffect, useRef, useState } from 'react';

export interface Midia {
  titulo: string;
  tipo: 'AUDIO' | 'VIDEO';
  url: string | null;
  embed_url: string | null;
  audio_url: string | null;
  capa: string | null;
}

/**
 * Endereço do som para o leitor do site. O Google Drive recusa pedidos de outros sites, por isso os áudios do
 * Drive passam pela API; os outros ficheiros de som (.mp3, …) tocam directamente.
 */
export const fonteAudio = (m: { id: number; provider: string; audio_url: string | null }) =>
  m.audio_url && m.provider === 'GOOGLE_DRIVE' ? `${BASE_URL}/api/multimedia/${m.id}/audio` : m.audio_url;

const FICHEIRO_VIDEO = /\.(mp4|webm|ogv|mov|m4v)(\?|$)/i;
const SALTO = 30;

const tempo = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = Math.floor(s % 60);
  return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(ss).padStart(2, '0')}`;
};

/** Toca a pregação dentro da página: leitor próprio para áudio e ficheiros de vídeo, ou o leitor do serviço (YouTube, Drive…). */
export default function MediaPlayer({ m }: { m: Midia }) {
  const [falhou, setFalhou] = useState(false);
  if (m.tipo === 'AUDIO' && m.audio_url && !falhou) return <LeitorAudio m={m} src={m.audio_url} onFalha={() => setFalhou(true)} />;
  if (m.tipo === 'VIDEO' && m.url && FICHEIRO_VIDEO.test(m.url)) {
    return <div className="player"><video src={m.url} poster={m.capa ?? undefined} controls autoPlay playsInline /></div>;
  }
  if (m.embed_url) {
    const src = m.embed_url.includes('youtube.com/embed/') ? `${m.embed_url}?autoplay=1&rel=0&modestbranding=1` : m.embed_url;
    return (
      <div className={`player ${m.tipo === 'AUDIO' ? 'player--audio' : ''}`}>
        <iframe src={src} title={m.titulo} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
      </div>
    );
  }
  return (
    <div className="player-vazio">
      {m.capa && <img src={m.capa} alt="" />}
      <p>{m.url || m.audio_url ? 'Não foi possível tocar esta pregação aqui. Tente mais tarde.' : 'Esta pregação estará disponível em breve.'}</p>
    </div>
  );
}

function LeitorAudio({ m, src, onFalha }: { m: Midia; src: string; onFalha: () => void }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [aTocar, setATocar] = useState(false);
  const [aCarregar, setACarregar] = useState(true);
  const [pos, setPos] = useState(0);
  const [dur, setDur] = useState(0);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    a.play().catch(() => undefined);
  }, [src]);

  const a = () => ref.current!;
  const alternar = () => (a().paused ? a().play().catch(() => undefined) : a().pause());
  const saltar = (d: number) => { a().currentTime = Math.max(0, Math.min((dur || a().duration || 0), a().currentTime + d)); };

  return (
    <div className="leitor">
      <audio
        ref={ref}
        src={src}
        preload="auto"
        onPlay={() => setATocar(true)}
        onPause={() => setATocar(false)}
        onWaiting={() => setACarregar(true)}
        onCanPlay={() => setACarregar(false)}
        onPlaying={() => setACarregar(false)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
        onDurationChange={(e) => setDur(e.currentTarget.duration)}
        onTimeUpdate={(e) => setPos(e.currentTarget.currentTime)}
        onError={onFalha}
      />
      <div className={`leitor__capa ${aTocar ? 'is-playing' : ''}`}>
        {m.capa ? <img src={m.capa} alt="" /> : <Icon name="music" size={56} />}
        <span className="leitor__ondas" aria-hidden="true"><i /><i /><i /><i /><i /></span>
      </div>
      <input
        className="leitor__barra"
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
      <div className="leitor__tempos"><span>{tempo(pos)}</span><span>{dur ? tempo(dur) : '--:--'}</span></div>
      <div className="leitor__botoes">
        <button type="button" onClick={() => saltar(-SALTO)} aria-label={`Recuar ${SALTO} segundos`}><Icon name="rotateCcw" size={22} /><small>{SALTO}</small></button>
        <button type="button" className="leitor__play" onClick={alternar} aria-label={aTocar ? 'Pausa' : 'Tocar'}>
          {aCarregar && aTocar ? <span className="leitor__spin" /> : <Icon name={aTocar ? 'pause' : 'tocar'} size={30} />}
        </button>
        <button type="button" onClick={() => saltar(SALTO)} aria-label={`Avançar ${SALTO} segundos`}><Icon name="rotateCw" size={22} /><small>{SALTO}</small></button>
      </div>
      {aCarregar && !aTocar && <p className="leitor__nota">A preparar o áudio…</p>}
    </div>
  );
}
