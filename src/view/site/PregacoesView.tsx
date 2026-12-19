import { SITE } from '@/utils/site-content';
import { useEffect, useState } from 'react';
import { type PregacaoSite, usePregacoes } from './dados';
import { PageHero, PregacaoCard, PregacaoDialog, Versiculo } from './partes';

export default function PregacoesView() {
  const [tipo, setTipo] = useState('');
  const [texto, setTexto] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [aberta, setAberta] = useState<PregacaoSite | null>(null);
  useEffect(() => {
    const t = setTimeout(() => { setQ(texto.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [texto]);
  const p = usePregacoes({ limit: 9, page, tipo, q }, 6);
  return (
    <>
      <PageHero eyebrow="Pregações" titulo="A Palavra, onde estiver" texto="Veja e ouça as mensagens dos nossos cultos, quando e onde quiser." imagem={SITE.pregacoes[0].imagem} />
      <section className="site__section">
        <div className="site__wrap">
          <div className="filtros">
            <div className="separadores" role="tablist" aria-label="Tipo">
              {[['', 'Todas'], ['VIDEO', 'Vídeos'], ['AUDIO', 'Áudios']].map(([v, l]) => (
                <button key={v} type="button" role="tab" aria-selected={tipo === v} className={tipo === v ? 'is-active' : ''} onClick={() => { setTipo(v); setPage(1); }}>{l}</button>
              ))}
            </div>
            <input type="search" placeholder="Pesquisar título, pregador ou passagem" aria-label="Pesquisar" value={texto} onChange={(e) => setTexto(e.target.value)} />
          </div>
          {p.loading ? <p className="muted">A carregar…</p> : !p.lista.length ? <p className="muted">Nenhuma pregação encontrada.</p> : (
            <div className="grid-3">{p.lista.map((x) => <PregacaoCard key={x.id} p={x} onOpen={setAberta} />)}</div>
          )}
          {p.totalPages > 1 && (
            <nav className="paginas" aria-label="Páginas">
              <button type="button" className="btn btn--ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Anterior</button>
              <span>Página {page} de {p.totalPages}</span>
              <button type="button" className="btn btn--ghost" disabled={page >= p.totalPages} onClick={() => setPage(page + 1)}>Seguinte</button>
            </nav>
          )}
        </div>
      </section>
      <Versiculo />
      {aberta && <PregacaoDialog p={aberta} onClose={() => setAberta(null)} />}
    </>
  );
}
