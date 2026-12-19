import { useAudio } from '@/zustand/audio';
import api from '@/api';
import { fileUrl } from '@/api/setup';
import Dialog from '@/components/Dialog';
import MediaPlayer, { fonteAudio } from '@/components/MediaPlayer';
import { Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Tabs from '@/components/Tabs';
import { useAsync } from '@/hooks/use-async';
import type { Paginated } from '@/model/church';
import type { Multimedia } from '@/model/multimedia';
import { formatDay } from '@/utils/format';
import { useEffect, useState } from 'react';

type Tipo = '' | 'VIDEO' | 'AUDIO';

/** Mensagens publicadas (vídeo e áudio), da mais recente para a mais antiga. */
export default function MultimediaFielView() {
  const [tipo, setTipo] = useState<Tipo>('');
  const [texto, setTexto] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [aberto, setAberto] = useState<Multimedia | null>(null);
  const tocar = useAudio((s) => s.tocar);
  useEffect(() => {
    const t = setTimeout(() => { setQ(texto.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [texto]);
  const list = useAsync(() => api.get<Paginated<Multimedia>>('/api/multimedia', { tipo: tipo || undefined, q: q || undefined, page, limit: 12 }), [tipo, q, page]);

  return (
    <>
      <PageHeader title="Multimédia" subtitle="Pregações e mensagens em vídeo e áudio." />
      <div className="toolbar">
        <Tabs label="Tipo" value={tipo} onChange={(v) => { setTipo(v); setPage(1); }} items={[{ value: '', label: 'Todos' }, { value: 'VIDEO', label: 'Vídeos' }, { value: 'AUDIO', label: 'Áudios' }]} />
        <input type="search" className="toolbar__search" aria-label="Pesquisar" placeholder="Pesquisar título, pregador ou passagem" value={texto} onChange={(e) => setTexto(e.target.value)} />
      </div>
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : !list.data?.data.length ? (
        <div className="card"><Empty title={q ? 'Nada encontrado.' : 'Ainda não há vídeos nem áudios.'} icon="play" /></div>
      ) : (
        <>
          <ul className="tiles">
            {list.data.data.map((m) => {
              const capa = fileUrl(m.capa) ?? m.miniatura_url;
              return (
                <li key={m.id}>
                  <button type="button" className="tile" onClick={() => {
                    const src = m.tipo === 'AUDIO' ? fonteAudio(m) : null;
                    if (src) tocar({ id: `fiel-${m.id}`, titulo: m.titulo, subtitulo: [m.pregador_nome ?? m.pregador, formatDay(m.data_culto)].filter(Boolean).join(' · '), src, capa: capa ?? null, embed: m.embed_url });
                    else setAberto(m);
                  }}>
                    <span className="tile__media">
                      {capa ? <img src={capa} alt="" loading="lazy" /> : <span className="tile__date tile__date--icon" aria-hidden="true">{m.tipo === 'VIDEO' ? '▶' : '♪'}</span>}
                    </span>
                    <span className="tile__body">
                      <strong className="tile__title">{m.titulo}</strong>
                      <span className="muted small">{[m.pregador_nome ?? m.pregador, formatDay(m.data_culto), m.tipo_culto].filter(Boolean).join(' · ')}</span>
                      <span><Badge tag tone={m.tipo === 'VIDEO' ? 'danger' : 'violet'}>{m.tipo === 'VIDEO' ? 'Vídeo' : 'Áudio'}</Badge>{m.serie && <Badge tag>{m.serie}</Badge>}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={setPage} />
        </>
      )}
      {aberto && (
        <Dialog open title={aberto.titulo} onClose={() => setAberto(null)} className="dialog--player">
          <MediaPlayer m={{ ...aberto, audio_url: fonteAudio(aberto), capa: fileUrl(aberto.capa) ?? aberto.miniatura_url }} />
          <p className="muted small">{[aberto.pregador_nome ?? aberto.pregador, formatDay(aberto.data_culto), aberto.passagem].filter(Boolean).join(' · ')}</p>
          {aberto.descricao && <p className="pre">{aberto.descricao}</p>}
        </Dialog>
      )}
    </>
  );
}
