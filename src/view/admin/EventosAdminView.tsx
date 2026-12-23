import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Button from '@/components/Button';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Tabs from '@/components/Tabs';
import Vagas from '@/components/Vagas';
import { useAsync } from '@/hooks/use-async';
import type { Paginated } from '@/model/church';
import { ESTADO_EVENTO_LABEL, ESTADO_EVENTO_TONE, PUBLICO_LABEL, type Evento, type EventoEstado } from '@/model/evento';
import { formatDateTime } from '@/utils/format';
import { confirmAction } from '@/zustand/confirm';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

export default function EventosAdminView() {
  // Depois de guardar, o formulário diz em que estado ficou
  const location = useLocation();
  const [estado, setEstado] = useState<EventoEstado | 'TODOS'>(location.state?.estado ?? 'TODOS');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const list = useAsync(() => api.get<Paginated<Evento>>('/api/eventos', { estado, page, limit: 20 }), [estado, page]);

  const change = async (e: Evento, novo: EventoEstado) => {
    if (novo === 'CANCELADO') {
      const aviso = e.estado === 'PUBLICADO' ? 'Os inscritos e interessados são avisados. ' : '';
      const ok = await confirmAction({
        title: 'Cancelar evento',
        message: `Cancelar “${e.titulo}”? ${aviso}Um evento cancelado não pode voltar a ser publicado.`,
        confirmLabel: 'Cancelar evento',
        danger: true,
      });
      if (!ok) return;
    }
    const r = await api.patch(`/api/eventos/${e.id}/estado`, { estado: novo });
    setMessage(r.ok ? '' : errorMessage(r.error));
    void list.reload();
  };

  return (
    <>
      <PageHeader title="Eventos" subtitle="Ao publicar, o público-alvo recebe uma notificação." actions={<Link to="/eventos/novo" className="btn btn--primary">Novo evento</Link>} />
      <Tabs label="Estado" value={estado} onChange={(e) => { setEstado(e); setPage(1); }} items={[{ value: 'TODOS', label: 'Todos' }, ...(Object.keys(ESTADO_EVENTO_LABEL) as EventoEstado[]).map((e) => ({ value: e, label: ESTADO_EVENTO_LABEL[e], tone: ESTADO_EVENTO_TONE[e] }))]} />
      <Alert>{message}</Alert>
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : list.data?.data.length ? (
        <>
          <div className="table-wrap card">
            <table className="table">
              <thead><tr><th>Evento</th><th>Início</th><th>Departamento</th><th>Público</th><th>Inscritos</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {list.data.data.map((e) => (
                  <tr key={e.id}>
                    <td><Link to={`/eventos/${e.id}`}>{e.titulo}</Link><div className="muted small">{e.local}{e.filial ? ` · ${e.filial}` : ''}</div></td>
                    <td>{formatDateTime(e.inicio)}</td>
                    <td>
                      {e.departamento ?? <Badge tone="warning">Por escolher</Badge>}
                      {e.responsaveis.length > 0 && <div className="muted small">{e.responsaveis.map((p) => p.nome).join(', ')}</div>}
                    </td>
                    <td>{PUBLICO_LABEL[e.publico_alvo]}{e.apenas_servos && <> <Badge tone="violet">Só quem serve</Badge></>}</td>
                    <td>
                      <Link to={`/eventos/${e.id}/inscritos`} aria-label={`Inscritos em ${e.titulo}`}><Vagas ocupadas={e.ocupadas} vagas={e.vagas} /></Link>
                      {e.lotado && <> <Badge tone="danger">Lotado</Badge></>}
                      {e.interessados > 0 && <div className="muted small">{e.interessados} interessado(s)</div>}
                    </td>
                    <td><Badge tone={ESTADO_EVENTO_TONE[e.estado]}>{ESTADO_EVENTO_LABEL[e.estado]}</Badge></td>
                    <td className="row-actions">
                      {e.estado === 'RASCUNHO' && <Button variant="success" onClick={() => change(e, 'PUBLICADO')}>Publicar</Button>}
                      {(e.estado === 'RASCUNHO' || e.estado === 'PUBLICADO') && <Button variant="ghost" className="btn--text-danger" onClick={() => change(e, 'CANCELADO')}>Cancelar</Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={setPage} />
        </>
      ) : (
        <Empty icon="calendar" title={estado === 'TODOS' ? 'Ainda não há eventos.' : 'Não há eventos neste estado.'} />
      )}
    </>
  );
}
