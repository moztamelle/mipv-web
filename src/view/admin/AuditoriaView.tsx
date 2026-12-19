import api from '@/api';
import ActivityList from '@/components/ActivityList';
import { Empty, ErrorState, Loading } from '@/components/Feedback';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import { useAsync } from '@/hooks/use-async';
import type { Registo } from '@/model/auditoria';
import type { Paginated } from '@/model/church';
import { useState } from 'react';

export default function AuditoriaView() {
  const [page, setPage] = useState(1);
  const list = useAsync(() => api.get<Paginated<Registo>>('/api/admin/auditoria', { page }), [page]);
  return (
    <>
      <PageHeader title="Auditoria" subtitle="Quem fez o quê e quando." />
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : list.data?.data.length ? (
        <>
          <div className="card"><ActivityList registos={list.data.data} /></div>
          <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={setPage} />
        </>
      ) : (
        <Empty title="Sem registos." />
      )}
    </>
  );
}
