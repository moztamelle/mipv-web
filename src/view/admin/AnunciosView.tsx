import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Button from '@/components/Button';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Tabs from '@/components/Tabs';
import { useAsync } from '@/hooks/use-async';
import { ESTADO_ANUNCIO, type Anuncio } from '@/model/anuncio';
import type { Paginated } from '@/model/church';
import { PUBLICO_LABEL } from '@/model/evento';
import { formatDateTime, formatDay } from '@/utils/format';
import { confirmAction } from '@/zustand/confirm';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function AnunciosView() {
  // Depois de guardar, o formulário diz em que estado ficou
  const location = useLocation();
  const [estado, setEstado] = useState<Anuncio['estado'] | 'TODOS'>(location.state?.estado ?? 'TODOS');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const list = useAsync(() => api.get<Paginated<Anuncio>>('/api/anuncios', { estado, page }), [estado, page]);

  const run = async (call: ReturnType<typeof api.patch>, sai = estado !== 'TODOS') => {
    const r = await call;
    setMessage(r.ok ? '' : errorMessage(r.error));
    // Se o anúncio sai desta lista e era o último da página, recua uma
    if (sai && r.ok && list.data?.data.length === 1 && page > 1) setPage(page - 1);
    else void list.reload();
  };

  const remove = async (a: Anuncio) => {
    const ok = await confirmAction({ title: 'Eliminar anúncio', message: `Eliminar “${a.titulo}”? Esta acção não pode ser desfeita.`, confirmLabel: 'Eliminar anúncio', danger: true });
    if (ok) void run(api.delete(`/api/anuncios/${a.id}`), true);
  };

  return (
    <>
      <PageHeader title="Anúncios" subtitle="Só informativos: os fiéis lêem, mas não se inscrevem." actions={<Link to="/anuncios/novo" className="btn btn--primary">Novo anúncio</Link>} />
      <Tabs label="Estado" value={estado} onChange={(e) => { setEstado(e); setPage(1); }} items={[{ value: 'TODOS', label: 'Todos' }, ...(Object.keys(ESTADO_ANUNCIO) as Anuncio['estado'][]).map((e) => ({ value: e, ...ESTADO_ANUNCIO[e] }))]} />
      <Alert>{message}</Alert>
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : list.data?.data.length ? (
        <>
          <div className="table-wrap card">
            <table className="table">
              <thead><tr><th>Anúncio</th><th>Departamento</th><th>Público</th><th>Mostrar até</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {list.data.data.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <Link to={`/anuncios/${a.id}`}>{a.titulo}</Link>
                      <div className="muted small">{[a.inicio && formatDateTime(a.inicio), a.local, a.filial].filter(Boolean).join(' · ')}</div>
                    </td>
                    <td>{a.departamento}</td>
                    <td>{PUBLICO_LABEL[a.publico_alvo]}</td>
                    <td>{formatDay(a.mostrar_ate)}</td>
                    <td><Badge tone={ESTADO_ANUNCIO[a.estado].tone}>{ESTADO_ANUNCIO[a.estado].label}</Badge></td>
                    <td className="row-actions">
                      {a.estado === 'RASCUNHO' && <Button variant="success" onClick={() => run(api.patch(`/api/anuncios/${a.id}/estado`, { estado: 'PUBLICADO' }))}>Publicar</Button>}
                      {a.estado !== 'RASCUNHO' && <Button variant="ghost" onClick={() => run(api.patch(`/api/anuncios/${a.id}/estado`, { estado: 'RASCUNHO' }))}>{a.estado === 'PUBLICADO' ? 'Retirar' : 'Passar a rascunho'}</Button>}
                      <Button variant="ghost" className="btn--text-danger" onClick={() => remove(a)} aria-label={`Eliminar ${a.titulo}`}>Eliminar</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={setPage} />
        </>
      ) : (
        <Empty icon="megaphone" title={estado === 'TODOS' ? 'Ainda não há anúncios.' : 'Não há anúncios neste estado.'} />
      )}
    </>
  );
}
