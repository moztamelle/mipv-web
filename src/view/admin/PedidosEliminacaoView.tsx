import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Button from '@/components/Button';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Tabs from '@/components/Tabs';
import { useAsync } from '@/hooks/use-async';
import type { Paginated } from '@/model/church';
import { formatDateTime } from '@/utils/format';
import { confirmAction } from '@/zustand/confirm';
import { useState } from 'react';
import { Link } from 'react-router-dom';

interface Pedido {
  id: number;
  pessoa_id: number | null;
  nome: string;
  motivo: string | null;
  estado: 'PENDENTE' | 'CONCLUIDO' | 'RECUSADO';
  pedido_em: string;
  tratado_por_nome: string | null;
  tratado_em: string | null;
}

export default function PedidosEliminacaoView() {
  const [estado, setEstado] = useState('PENDENTE');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const list = useAsync(() => api.get<Paginated<Pedido>>('/api/admin/pedidos-eliminacao', { estado, page }), [estado, page]);

  return (
    <>
      <PageHeader title="Pedidos de eliminação" subtitle="Para eliminar, abra o membro e use “Eliminar definitivamente”, no fim da página: o pedido fica concluído." />
      <Tabs label="Estado" value={estado} onChange={(v) => { setEstado(v); setPage(1); }} items={[{ value: 'PENDENTE', label: 'Pendentes', tone: 'warning' }, { value: 'CONCLUIDO', label: 'Concluídos', tone: 'success' }, { value: 'RECUSADO', label: 'Recusados', tone: 'danger' }]} />
      <Alert>{message}</Alert>
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : list.data?.data.length ? (
        <>
        <ul className="list">
          {list.data.data.map((p) => (
            <li key={p.id} className="card list__item">
              <div className="list__main">
                <strong>{p.nome}</strong>
                <span className="muted">Pedido em {formatDateTime(p.pedido_em)}{p.tratado_por_nome ? ` · tratado por ${p.tratado_por_nome} em ${formatDateTime(p.tratado_em)}` : ''}</span>
                {p.motivo && <span>Motivo: {p.motivo}</span>}
              </div>
              {p.estado !== 'PENDENTE' && <Badge tone={p.estado === 'CONCLUIDO' ? 'success' : 'danger'}>{p.estado === 'CONCLUIDO' ? 'Eliminado' : 'Recusado'}</Badge>}
              {p.estado === 'PENDENTE' && (
                <div className="row-actions">
                  {p.pessoa_id && <Link className="btn btn--danger" to={`/membros/${p.pessoa_id}`}>Abrir e eliminar</Link>}
                  <Button
                    variant="ghost"
                    onClick={async () => {
                      const ok = await confirmAction({
                        title: 'Recusar pedido',
                        message: `Recusar o pedido de ${p.nome}? A conta mantém-se e o membro é notificado.`,
                        confirmLabel: 'Recusar pedido',
                        danger: true,
                      });
                      if (!ok) return;
                      const r = await api.patch(`/api/admin/pedidos-eliminacao/${p.id}/recusar`);
                      setMessage(r.ok ? '' : errorMessage(r.error));
                      // Era o último desta página: recua uma
                      if (r.ok && list.data?.data.length === 1 && page > 1) setPage(page - 1);
                      else void list.reload();
                    }}
                  >
                    Recusar
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
        <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={setPage} />
        </>
      ) : (
        <Empty icon="userX" title="Não há pedidos neste estado." />
      )}
    </>
  );
}
