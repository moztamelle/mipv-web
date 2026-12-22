import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import { fileUrl } from '@/api/setup';
import Button from '@/components/Button';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Tabs from '@/components/Tabs';
import { useAsync } from '@/hooks/use-async';
import type { Paginated } from '@/model/church';
import { ESTADO_POSTAGEM, type Postagem } from '@/model/postagem';
import { formatDay } from '@/utils/format';
import { confirmAction } from '@/zustand/confirm';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function PostagensView() {
  // Depois de guardar, o formulário diz em que estado ficou
  const location = useLocation();
  const [estado, setEstado] = useState<Postagem['estado'] | 'TODOS'>(location.state?.estado ?? 'TODOS');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const list = useAsync(() => api.get<Paginated<Postagem>>('/api/postagens', { estado, page }), [estado, page]);

  const run = async (call: ReturnType<typeof api.patch>, sai = estado !== 'TODOS') => {
    const r = await call;
    setMessage(r.ok ? '' : errorMessage(r.error));
    // Se a postagem sai desta lista e era a última da página, recua uma
    if (sai && r.ok && list.data?.data.length === 1 && page > 1) setPage(page - 1);
    else void list.reload();
  };

  const publicar = async (p: Postagem) => {
    const ok = p.avisado || await confirmAction({ title: 'Publicar postagem', message: `Publicar “${p.titulo}”? Fica no site e na app, e os membros recebem uma notificação.`, confirmLabel: 'Publicar' });
    if (ok) void run(api.patch(`/api/postagens/${p.id}/estado`, { estado: 'PUBLICADO' }));
  };

  const remove = async (p: Postagem) => {
    const ok = await confirmAction({ title: 'Eliminar postagem', message: `Eliminar “${p.titulo}” e as suas fotos? Esta acção não pode ser desfeita.`, confirmLabel: 'Eliminar postagem', danger: true });
    if (ok) void run(api.delete(`/api/postagens/${p.id}`), true);
  };

  return (
    <>
      <PageHeader title="Postagens" subtitle="Notícias da igreja com fotos: aparecem no site e na app." actions={<Link to="/gerir-postagens/nova" className="btn btn--primary">Nova postagem</Link>} />
      <Tabs label="Estado" value={estado} onChange={(e) => { setEstado(e); setPage(1); }} items={[{ value: 'TODOS', label: 'Todas' }, ...(Object.keys(ESTADO_POSTAGEM) as Postagem['estado'][]).map((e) => ({ value: e, label: e === 'PUBLICADO' ? 'Publicadas' : 'Rascunhos', tone: ESTADO_POSTAGEM[e].tone }))]} />
      <Alert>{message}</Alert>
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : list.data?.data.length ? (
        <>
          <div className="table-wrap card">
            <table className="table">
              <thead><tr><th>Postagem</th><th>Fotos</th><th>Data</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {list.data.data.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="postagem-linha">
                        {p.capa ? <img className="postagem-linha__capa" src={fileUrl(p.capa)} alt="" /> : <span className="postagem-linha__capa postagem-linha__capa--vazia"><Icon name="image" size={18} /></span>}
                        <Link to={`/gerir-postagens/${p.id}`}>{p.titulo}</Link>
                      </div>
                    </td>
                    <td>{p.total_fotos}</td>
                    <td>{formatDay(p.publicado_em ?? p.criado_em)}</td>
                    <td><Badge tone={ESTADO_POSTAGEM[p.estado].tone}>{ESTADO_POSTAGEM[p.estado].label}</Badge></td>
                    <td className="row-actions">
                      {p.estado === 'RASCUNHO'
                        ? <Button variant="success" onClick={() => publicar(p)}>Publicar</Button>
                        : <Button variant="ghost" onClick={() => run(api.patch(`/api/postagens/${p.id}/estado`, { estado: 'RASCUNHO' }))}>Retirar</Button>}
                      <Button variant="ghost" className="btn--text-danger" onClick={() => remove(p)} aria-label={`Eliminar ${p.titulo}`}>Eliminar</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={setPage} />
        </>
      ) : (
        <Empty icon="image" title={estado === 'TODOS' ? 'Ainda não há postagens.' : estado === 'PUBLICADO' ? 'Não há postagens publicadas.' : 'Não há rascunhos.'} />
      )}
    </>
  );
}
