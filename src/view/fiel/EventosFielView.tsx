import api from '@/api';
import { fileUrl } from '@/api/setup';
import DateTile from '@/components/DateTile';
import { Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Tabs from '@/components/Tabs';
import { useAsync } from '@/hooks/use-async';
import type { Paginated } from '@/model/church';
import type { Evento } from '@/model/evento';
import { formatDay, formatTime } from '@/utils/format';
import { useState } from 'react';
import { Link } from 'react-router-dom';

type Periodo = 'proximos' | 'passados';

/** Eventos publicados, para os fiéis: só para ver; inscrevem-se na app. */
export default function EventosFielView() {
  const [periodo, setPeriodo] = useState<Periodo>('proximos');
  const [page, setPage] = useState(1);
  const list = useAsync(() => api.get<Paginated<Evento>>('/api/eventos', { periodo, page, limit: 12 }), [periodo, page]);

  return (
    <>
      <PageHeader title="Eventos" subtitle="Para participar ou marcar interesse, use a aplicação MIPV no telemóvel." />
      <Tabs
        label="Período"
        value={periodo}
        onChange={(v) => { setPeriodo(v); setPage(1); }}
        items={[{ value: 'proximos', label: 'Próximos' }, { value: 'passados', label: 'Passados' }]}
      />
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : !list.data?.data.length ? (
        <div className="card"><Empty title={periodo === 'proximos' ? 'Não há eventos marcados.' : 'Ainda não há eventos passados.'} icon="calendar" /></div>
      ) : (
        <>
          <ul className="tiles">
            {list.data.data.map((e) => <li key={e.id}><EventoTile evento={e} /></li>)}
          </ul>
          <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={setPage} />
        </>
      )}
    </>
  );
}

export const estadoEvento = (e: Evento) => {
  if (e.estado === 'CANCELADO') return <Badge tone="danger">Cancelado</Badge>;
  if (e.estado === 'CONCLUIDO' || new Date(e.fim ?? e.inicio) < new Date()) return <Badge>Realizado</Badge>;
  if (e.lotado) return <Badge tone="warning">Lotado</Badge>;
  if (e.vagas_restantes !== null) return <Badge tone="info">{e.vagas_restantes === 1 ? '1 vaga' : `${e.vagas_restantes} vagas`}</Badge>;
  return null;
};

function EventoTile({ evento: e }: { evento: Evento }) {
  return (
    <Link to={`/eventos/${e.id}`} className="tile">
      <span className="tile__media">
        {e.imagem ? <img src={fileUrl(e.imagem)} alt="" loading="lazy" /> : <span className="tile__date"><DateTile value={e.inicio} /></span>}
      </span>
      <span className="tile__body">
        <strong className="tile__title">{e.titulo}</strong>
        <span className="muted small">{formatDay(e.inicio)}, {formatTime(e.inicio)} · {[e.local, e.filial].filter(Boolean).join(' · ')}</span>
        <span>{estadoEvento(e)}</span>
      </span>
    </Link>
  );
}
