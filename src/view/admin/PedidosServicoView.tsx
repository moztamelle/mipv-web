import api from '@/api';
import OpcoesEstrutura from '@/components/OpcoesEstrutura';
import { errorMessage } from '@/api/api-response-status';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Tabs from '@/components/Tabs';
import { useAsync } from '@/hooks/use-async';
import { useReferenceData } from '@/hooks/use-reference-data';
import type { Paginated } from '@/model/church';
import type { Servico } from '@/model/user';
import { SERVICO_ESTADO } from '@/model/user';
import { formatDay } from '@/utils/format';
import { promptAction } from '@/zustand/confirm';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

type Pedido = Servico & { pessoa_id: number; nome: string; foto: string | null; filial: string | null; decidido_por_nome: string | null };

export default function PedidosServicoView() {
  const { departamentos, filiais, load } = useReferenceData();
  useEffect(() => void load(), [load]);
  const [params, setParams] = useSearchParams();
  const estado = params.get('estado') ?? '';
  const [dep, setDep] = useState('');
  const [filial, setFilial] = useState('');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const list = useAsync(() => api.get<Paginated<Pedido>>('/api/servicos', { estado, departamento_id: dep || undefined, filial_id: filial || undefined, page }), [estado, dep, filial, page]);

  const decide = async (p: Pedido, novo: 'VALIDADO' | 'REJEITADO') => {
    let nota: string | undefined;
    if (novo === 'REJEITADO') {
      const texto = await promptAction({
        title: 'Rejeitar pedido',
        message: `${p.nome} pediu para servir em ${p.departamento}. O membro é notificado.`,
        label: 'Nota para o membro (opcional)',
        multiline: true,
        confirmLabel: 'Rejeitar pedido',
        danger: true,
      });
      if (texto === null) return;
      nota = texto || undefined;
    }
    const r = await api.patch(`/api/servicos/${p.id}/decidir`, { estado: novo, nota });
    setMessage(r.ok ? '' : errorMessage(r.error));
    void list.reload();
  };

  return (
    <>
      <PageHeader title="Pedidos de serviço" subtitle="Validar quem serve na casa do Senhor. O membro é notificado da decisão." />
      <div className="toolbar">
        <Tabs label="Estado" value={estado} onChange={(e) => { setParams(e ? { estado: e } : {}, { replace: true }); setPage(1); }} items={[
          { value: '', label: 'Todos' },
          { value: 'PENDENTE', label: 'Pendentes', tone: 'warning' },
          { value: 'VALIDADO', label: 'Validados', tone: 'success' },
          { value: 'REJEITADO', label: 'Rejeitados', tone: 'danger' },
          { value: 'TERMINADO', label: 'Terminados', tone: 'neutral' },
        ]} />
        <select value={dep} onChange={(e) => { setDep(e.target.value); setPage(1); }} aria-label="Departamento">
          <option value="">Departamento, ministério ou órgão</option>
          <OpcoesEstrutura lista={departamentos} />
        </select>
        <select value={filial} onChange={(e) => { setFilial(e.target.value); setPage(1); }} aria-label="Filial">
          <option value="">Todas as filiais</option>
          {filiais.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
        </select>
      </div>
      <Alert>{message}</Alert>
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : list.data?.data.length ? (
        <>
          <div className="table-wrap card">
            <table className="table">
              <thead><tr><th>Membro</th><th>Departamento</th><th>Filial</th><th>Pedido</th><th>Estado</th><th /></tr></thead>
              <tbody>
                {list.data.data.map((p) => (
                  <tr key={p.id}>
                    <td><Link to={`/membros/${p.pessoa_id}`} className="person"><Avatar name={p.nome} photo={p.foto} size={28} /> {p.nome}</Link></td>
                    <td>{p.departamento}</td>
                    <td>{p.filial}</td>
                    <td>{formatDay(p.pedido_em)}</td>
                    <td><Badge tone={SERVICO_ESTADO[p.estado].tone}>{SERVICO_ESTADO[p.estado].label}</Badge>{p.decidido_por_nome && <div className="muted small">por {p.decidido_por_nome}</div>}</td>
                    <td className="row-actions">
                      {p.estado === 'PENDENTE' && (
                        <>
                          <Button variant="success" onClick={() => decide(p, 'VALIDADO')}>Validar</Button>
                          <Button variant="ghost" className="btn--text-danger" onClick={() => decide(p, 'REJEITADO')}>Rejeitar</Button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={setPage} />
        </>
      ) : (
        <Empty icon="heart" title={estado ? 'Não há pedidos neste estado.' : 'Ainda não há pedidos de serviço.'} />
      )}
    </>
  );
}
