import api from '@/api';
import { coverUrl } from '@/components/CoverPicker';
import { errorMessage } from '@/api/api-response-status';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Tabs from '@/components/Tabs';
import { useAsync } from '@/hooks/use-async';
import type { Paginated } from '@/model/church';
import type { Multimedia } from '@/model/multimedia';
import { formatDay } from '@/utils/format';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const ESTADO: Record<Multimedia['estado'], { label: string; tone: 'success' | 'neutral' | 'warning' }> = {
  PUBLICADO: { label: 'Publicado', tone: 'success' },
  RASCUNHO: { label: 'Rascunho', tone: 'warning' },
  INATIVO: { label: 'Inactivo', tone: 'neutral' },
};

export default function MultimediaAdminView() {
  const [estado, setEstado] = useState<Multimedia['estado']>('PUBLICADO');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const [deleting, setDeleting] = useState<Multimedia | null>(null);
  const list = useAsync(() => api.get<Paginated<Multimedia>>('/api/multimedia', { estado, q: q || undefined, page, limit: 20 }), [estado, q, page]);

  const setState = async (m: Multimedia, novo: Multimedia['estado']) => {
    const r = await api.patch(`/api/multimedia/${m.id}/estado`, { estado: novo });
    setMessage(r.ok ? '' : errorMessage(r.error));
    void list.reload();
  };

  return (
    <>
      <PageHeader title="Multimédia" subtitle="Publicar áudios e vídeos por link." actions={<Link to="/multimedia/novo" className="btn btn--primary">Novo conteúdo</Link>} />
      <div className="toolbar">
        <Tabs label="Estado" value={estado} onChange={(e) => { setEstado(e); setPage(1); }} items={(Object.keys(ESTADO) as Multimedia['estado'][]).map((e) => ({ value: e, ...ESTADO[e] }))} />
        <input type="search" placeholder="Pesquisar" aria-label="Pesquisar" defaultValue={q} onKeyDown={(e) => { if (e.key === 'Enter') { setQ(e.currentTarget.value); setPage(1); } }} />
      </div>
      <Alert>{message}</Alert>
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : list.data?.data.length ? (
        <>
          <div className="table-wrap card">
            <table className="table">
              <thead><tr><th>Capa</th><th>Título</th><th>Tipo</th><th>Culto</th><th>Pregador</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {list.data.data.map((m) => (
                  <tr key={m.id}>
                    <td>{coverUrl(m) ? <img className="cover-thumb" src={coverUrl(m)} alt="" loading="lazy" /> : <span className="cover-thumb cover-thumb--empty"><Icon name={m.tipo === 'VIDEO' ? 'play' : 'music'} /></span>}</td>
                    <td><Link to={`/multimedia/${m.id}`}>{m.titulo}</Link>{m.serie && <div className="muted small">Série: {m.serie}</div>}</td>
                    <td><Badge tag tone={m.tipo === 'VIDEO' ? 'violet' : 'info'}>{m.tipo === 'VIDEO' ? 'Vídeo' : 'Áudio'}</Badge></td>
                    <td>{m.tipo_culto} · {formatDay(m.data_culto)}</td>
                    <td>{m.pregador ?? '—'}</td>
                    <td><Badge tone={ESTADO[m.estado].tone}>{ESTADO[m.estado].label}</Badge></td>
                    <td className="row-actions">
                      {m.estado !== 'PUBLICADO' && <Button variant="success" onClick={() => setState(m, 'PUBLICADO')}>Publicar</Button>}
                      {m.estado === 'PUBLICADO' && <Button variant="ghost" onClick={() => setState(m, 'INATIVO')}>Desactivar</Button>}
                      {m.url && <a href={m.url} target="_blank" rel="noreferrer" className="btn btn--ghost">Abrir link</a>}
                      <Button variant="ghost" className="btn--text-danger" onClick={() => setDeleting(m)} aria-label={`Apagar ${m.titulo}`}>Apagar</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={setPage} />
        </>
      ) : (
        <Empty icon="play" title="Não há conteúdos neste estado." />
      )}
      {deleting && (
        <DeleteDialog
          item={deleting}
          onClose={() => setDeleting(null)}
          onDone={() => {
            setDeleting(null);
            setMessage('');
            // Era o último desta página: recua uma (a mudança de página já recarrega a lista)
            if (list.data?.data.length === 1 && page > 1) setPage(page - 1);
            else void list.reload();
          }}
        />
      )}
    </>
  );
}

function DeleteDialog({ item, onClose, onDone }: { item: Multimedia; onClose: () => void; onDone: () => void }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <Dialog
      open
      title="Apagar conteúdo"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button
            variant="danger"
            loading={busy}
            onClick={async () => {
              setBusy(true);
              const r = await api.delete(`/api/multimedia/${item.id}`);
              setBusy(false);
              if (r.ok) onDone();
              else setError(errorMessage(r.error));
            }}
          >
            Apagar para sempre
          </Button>
        </>
      }
    >
      <Alert>{error}</Alert>
      <p>Apagar <strong>{item.titulo}</strong>? Esta acção não pode ser desfeita.</p>
      <p className="muted">O vídeo ou áudio continua no site onde está alojado.{item.estado === 'PUBLICADO' ? ' Se só quer escondê-lo, use “Desactivar”.' : ''}</p>
    </Dialog>
  );
}
