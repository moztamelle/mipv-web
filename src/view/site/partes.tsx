import Dialog from '@/components/Dialog';
import Icon from '@/components/Icon';
import MediaPlayer from '@/components/MediaPlayer';
import { useAudio } from '@/zustand/audio';
import { LOGO_URL } from '@/utils/brand';
import { formatDay, formatTime } from '@/utils/format';
import { SITE } from '@/utils/site-content';
import { type ReactNode, useState } from 'react';
import { Link } from 'react-router-dom';
import type { EventoSite, PregacaoSite } from './dados';

/** Topo de cada página: imagem, título e uma frase. */
export function PageHero({ titulo, texto, topo, eyebrow }: { titulo: string; texto: string; topo: { imagem: string; posicao: string }; eyebrow?: string }) {
  return (
    <section className="page-hero" style={{ backgroundImage: `linear-gradient(100deg, rgba(20,23,58,0.92) 10%, rgba(20,23,58,0.55) 70%), url(${topo.imagem})`, backgroundPosition: `center, ${topo.posicao}` }}>
      <div className="site__wrap">
        {eyebrow && <p className="site__eyebrow">{eyebrow}</p>}
        <h1>{titulo}</h1>
        <p>{texto}</p>
      </div>
    </section>
  );
}

export function Titulo({ eyebrow, titulo, texto, centro, accao }: { eyebrow?: string; titulo: string; texto?: string; centro?: boolean; accao?: ReactNode }) {
  return (
    <div className={`titulo ${centro ? 'titulo--centro' : ''}`}>
      <div>
        {eyebrow && <p className="site__eyebrow">{eyebrow}</p>}
        <h2>{titulo}</h2>
        {texto && <p className="titulo__texto">{texto}</p>}
      </div>
      {accao}
    </div>
  );
}

export function EventoCard({ e }: { e: EventoSite }) {
  const [dia, mes] = formatDay(e.inicio).split(' ');
  return (
    <Link to={`/agenda/${e.id}`} className="ev-card">
      <span className="ev-card__img"><img src={e.imagem} alt="" loading="lazy" /><span className="ev-card__data"><strong>{dia}</strong>{mes}</span></span>
      <span className="ev-card__body">
        <strong>{e.titulo}</strong>
        <span className="ev-card__meta"><Icon name="clock" size={15} /> {formatTime(e.inicio)} <Icon name="pin" size={15} /> {e.local}</span>
        <span className="ev-card__texto">{e.texto}</span>
        <span className="ev-card__mais">Saber mais <Icon name="arrowRight" size={15} /></span>
      </span>
    </Link>
  );
}

/** Áudios tocam no leitor flutuante (o site continua utilizável); vídeos e o resto abrem na janela. */
export function PregacaoCard({ p, onOpen }: { p: PregacaoSite; onOpen: (p: PregacaoSite) => void }) {
  const tocar = useAudio((s) => s.tocar);
  const abrir = () => {
    if (p.tipo === 'AUDIO' && p.audio) tocar({ id: `site-${p.id}`, titulo: p.titulo, subtitulo: [p.pregador, formatDay(p.data)].filter(Boolean).join(' · '), src: p.audio, capa: p.imagem, embed: p.embed });
    else onOpen(p);
  };
  return (
    <button type="button" className="pr-card" onClick={abrir}>
      <span className="pr-card__img">
        <img src={p.imagem} alt="" loading="lazy" />
        <span className="pr-card__play" aria-hidden="true"><Icon name={p.tipo === 'VIDEO' ? 'play' : 'music'} size={26} /></span>
        <span className={`pr-card__tipo ${p.tipo === 'VIDEO' ? 'is-video' : ''}`}>{p.tipo === 'VIDEO' ? 'Vídeo' : 'Áudio'}</span>
      </span>
      <span className="pr-card__body">
        {p.serie && <span className="pr-card__serie">Série: {p.serie}</span>}
        <strong>{p.titulo}</strong>
        <span className="muted small">{[p.pregador, formatDay(p.data)].filter(Boolean).join(' · ')}</span>
        {p.passagem && <span className="pr-card__passagem"><Icon name="book" size={14} /> {p.passagem}</span>}
      </span>
    </button>
  );
}

/** Abre a pregação e toca-a aqui mesmo, sem sair do site. */
export function PregacaoDialog({ p, onClose }: { p: PregacaoSite; onClose: () => void }) {
  return (
    <Dialog open title={p.titulo} onClose={onClose} className="dialog--player">
      <MediaPlayer m={{ titulo: p.titulo, tipo: p.tipo, url: p.url, embed_url: p.embed, audio_url: p.audio, capa: p.imagem }} />
      <div className="pr-dialog__info">
        {p.serie && <span className="pr-card__serie">Série: {p.serie}</span>}
        <p className="muted small">{[p.pregador, formatDay(p.data), p.passagem].filter(Boolean).join(' · ')}</p>
        {p.descricao && <p className="pre">{p.descricao}</p>}
      </div>
    </Dialog>
  );
}

export function Cultos() {
  return (
    <ul className="cultos">
      {SITE.cultos.map((c) => (
        <li key={c.dia} className={`cor--${c.cor}`}>
          <span className="cultos__dia">{c.dia}</span>
          <strong className="cultos__hora">{c.hora}</strong>
          <h3>{c.nome}</h3>
          <p>{c.texto}</p>
          {c.indisponivel && (
            <p className="cultos__aviso"><Icon name="warning" size={17} /><strong>Indisponível no momento</strong></p>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Versiculo() {
  return (
    <section className="versiculo">
      <div className="site__wrap">
        <Icon name="book" size={30} />
        <blockquote>“{SITE.versiculo.texto}”</blockquote>
        <cite>{SITE.versiculo.ref}</cite>
      </div>
    </section>
  );
}

export function AppBanner() {
  return (
    <section className="site__section">
      <div className="site__wrap">
        <div className="app-banner">
          <div className="app-banner__texto">
            <p className="site__eyebrow">Aplicação MIPV</p>
            <h2>{SITE.app.titulo}</h2>
            <p>{SITE.app.texto}</p>
            <ul>{SITE.app.pontos.map((p) => <li key={p}><Icon name="check" size={17} /> {p}</li>)}</ul>
            <span className="app-banner__nota">{SITE.app.nota}</span>
          </div>
          <div className="app-banner__fone" aria-hidden="true">
            <div className="fone">
              <div className="fone__topo"><img src={LOGO_URL} alt="" /><span>Olá, bem-vindo(a)</span></div>
              <div className="fone__card cor--violet" />
              <div className="fone__card cor--coral" />
              <div className="fone__linhas"><span /><span /><span /></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Galeria({ limite }: { limite?: number }) {
  const [aberta, setAberta] = useState<number | null>(null);
  const itens = SITE.galeria.slice(0, limite);
  return (
    <>
      <ul className="galeria">
        {itens.map((g, i) => (
          <li key={g.imagem}>
            <button type="button" onClick={() => setAberta(i)} aria-label={`Ver: ${g.legenda}`}>
              <img src={g.imagem} alt="" loading="lazy" />
              <span>{g.legenda}</span>
            </button>
          </li>
        ))}
      </ul>
      {aberta !== null && (
        <Dialog open title={itens[aberta].legenda} onClose={() => setAberta(null)} footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setAberta((aberta - 1 + itens.length) % itens.length)}>Anterior</button>
            <button type="button" className="btn btn--primary" onClick={() => setAberta((aberta + 1) % itens.length)}>Seguinte</button>
          </>
        }>
          <img className="galeria__grande" src={itens[aberta].imagem} alt={itens[aberta].legenda} />
        </Dialog>
      )}
    </>
  );
}

export function Testemunhos() {
  return (
    <ul className="testemunhos">
      {SITE.testemunhos.map((t) => (
        <li key={t.nome}>
          <span className="testemunhos__aspas" aria-hidden="true">“</span>
          <p>{t.texto}</p>
          <strong>{t.nome}</strong>
          <span>{t.info}</span>
        </li>
      ))}
    </ul>
  );
}

export function Convite() {
  return (
    <section className="convite">
      <div className="site__wrap convite__inner">
        <div>
          <h2>Venha visitar-nos este domingo</h2>
          <p>{SITE.cultos[0].nome}, às {SITE.cultos[0].hora}. Há um lugar guardado para si.</p>
        </div>
        <div className="convite__btns">
          <Link to="/contactos" className="btn btn--accent">Como chegar</Link>
          <Link to="/agenda" className="btn btn--on-dark">Ver a agenda</Link>
        </div>
      </div>
    </section>
  );
}
