import api from '@/api';
import { fileUrl } from '@/api/setup';
import Icon from '@/components/Icon';
import { useAsync } from '@/hooks/use-async';
import type { Paginated } from '@/model/church';
import type { FotoPostagem, Postagem } from '@/model/postagem';
import { formatDay } from '@/utils/format';
import { CAPAS, SITE } from '@/utils/site-content';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Convite, PageHero, Titulo } from './partes';

/** Sem foto de capa, uma imagem neutra (varia para os cartões não ficarem iguais). */
const capaDe = (p: Postagem, i = 0) => fileUrl(p.capa) ?? CAPAS.evento[i % CAPAS.evento.length];

export function PostagensSiteView() {
  const [page, setPage] = useState(1);
  const q = useAsync(() => api.get<Paginated<Postagem>>('/api/postagens', { limit: 12, page }), [page]);
  const lista = q.data?.data ?? [];
  const total = q.data?.pagination.totalPages ?? 1;
  return (
    <>
      <PageHero eyebrow="Postagens" titulo="A vida da igreja" texto="Notícias, momentos e fotografias do MIPV." topo={SITE.topos.postagens} />
      <section className="site__section">
        <div className="site__wrap">
          <Titulo titulo="Últimas postagens" />
          {q.loading ? <p className="muted">A carregar…</p> : q.error ? <p className="muted">Não foi possível carregar as postagens.</p> : !lista.length ? <p className="muted">Ainda não há postagens.</p> : (
            <div className="grid-3">
              {lista.map((p, i) => (
                <Link key={p.id} to={`/postagens/${p.id}`} className="ev-card">
                  <span className="ev-card__img"><img src={capaDe(p, i)} alt="" loading="lazy" /></span>
                  <span className="ev-card__body">
                    <strong>{p.titulo}</strong>
                    <span className="ev-card__meta"><Icon name="calendar" size={15} /> {formatDay(p.publicado_em)}{p.total_fotos > 0 && <><Icon name="image" size={15} /> {p.total_fotos} {p.total_fotos === 1 ? 'foto' : 'fotos'}</>}</span>
                    <span className="ev-card__texto">{p.descricao}</span>
                    <span className="ev-card__mais">Ler mais <Icon name="arrowRight" size={15} /></span>
                  </span>
                </Link>
              ))}
            </div>
          )}
          {total > 1 && (
            <div className="paginas-site">
              <button type="button" className="btn btn--ghost" disabled={page <= 1} onClick={() => { setPage(page - 1); window.scrollTo(0, 0); }}><Icon name="arrowLeft" size={16} /> Anteriores</button>
              <span className="muted">Página {page} de {total}</span>
              <button type="button" className="btn btn--ghost" disabled={page >= total} onClick={() => { setPage(page + 1); window.scrollTo(0, 0); }}>Seguintes <Icon name="arrowRight" size={16} /></button>
            </div>
          )}
        </div>
      </section>
      <Convite />
    </>
  );
}

export function PostagemSiteView() {
  const { id = '' } = useParams();
  const q = useAsync(() => api.get<Postagem>(`/api/postagens/${id}`), [id]);
  const [aberta, setAberta] = useState<number | null>(null);
  const p = q.data;
  if (q.loading) return <div className="site__wrap site__section site__section--topo"><p className="muted">A carregar…</p></div>;
  if (!p) return <div className="site__wrap site__section site__section--topo"><h1>Postagem não encontrada</h1><Link to="/postagens" className="btn btn--primary">Ver as postagens</Link></div>;
  const fotos = p.fotos ?? [];
  return (
    <section className="site__section site__section--topo">
      <article className="site__wrap postagem-pub">
        <Link to="/postagens" className="evento-pub__voltar"><Icon name="arrowLeft" size={17} /> Postagens</Link>
        <h1 className="evento-pub__titulo">{p.titulo}</h1>
        <p className="evento-pub__data"><Icon name="calendar" size={18} /> {formatDay(p.publicado_em)}</p>
        <img className="evento-pub__img" src={capaDe(p)} alt="" />
        <p className="lead pre">{p.descricao}</p>
        {fotos.length > 0 && (
          <>
            <h2 className="postagem-pub__galeria-titulo">Fotografias</h2>
            <ul className="post-galeria">
              {fotos.map((f, i) => (
                <li key={f.id}>
                  <button type="button" className="post-galeria__foto" onClick={() => setAberta(i)} aria-label={f.descricao ? `Ver a foto: ${f.descricao}` : `Ver a foto ${i + 1}`}>
                    <img src={fileUrl(f.imagem)} alt={f.descricao ?? ''} loading="lazy" />
                  </button>
                  {f.descricao && <p className="post-galeria__descricao">{f.descricao}</p>}
                </li>
              ))}
            </ul>
          </>
        )}
        <Link to="/postagens" className="btn btn--ghost postagem-pub__voltar">Ver todas as postagens</Link>
      </article>
      {aberta !== null && <Visualizador fotos={fotos} indice={aberta} onChange={setAberta} onClose={() => setAberta(null)} />}
    </section>
  );
}

/** Foto em ecrã inteiro, com a descrição e setas para as outras (também com o teclado). */
function Visualizador({ fotos, indice, onChange, onClose }: { fotos: FotoPostagem[]; indice: number; onChange: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const f = fotos[indice];
  const ir = (d: number) => onChange((indice + d + fotos.length) % fotos.length);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="visualizador"
      onClose={onClose}
      aria-label={`Foto ${indice + 1} de ${fotos.length}`}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') ir(1);
        if (e.key === 'ArrowLeft') ir(-1);
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <button type="button" className="visualizador__fechar" onClick={onClose} aria-label="Fechar"><Icon name="x" size={22} /></button>
      <figure>
        <img src={fileUrl(f.imagem)} alt={f.descricao ?? ''} />
        <figcaption>
          {f.descricao && <span>{f.descricao}</span>}
          <span className="visualizador__conta">{indice + 1} / {fotos.length}</span>
        </figcaption>
      </figure>
      {fotos.length > 1 && (
        <>
          <button type="button" className="visualizador__seta visualizador__seta--ant" onClick={() => ir(-1)} aria-label="Foto anterior"><Icon name="arrowLeft" size={22} /></button>
          <button type="button" className="visualizador__seta visualizador__seta--seg" onClick={() => ir(1)} aria-label="Foto seguinte"><Icon name="arrowRight" size={22} /></button>
        </>
      )}
    </dialog>
  );
}
