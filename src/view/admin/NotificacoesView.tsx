import api from '@/api';
import Button from '@/components/Button';
import { Empty, ErrorState, Loading, type Tone } from '@/components/Feedback';
import Icon, { type IconName } from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import { useAsync } from '@/hooks/use-async';
import type { Notificacao, Paginated } from '@/model/church';
import { formatDateTime } from '@/utils/format';
import { useAppInfo } from '@/zustand/app-info';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const target = (n: Notificacao) => {
  if (n.dados?.evento_id) return `/eventos/${n.dados.evento_id}/inscritos`;
  if (n.dados?.postagem_id) return `/gerir-postagens/${n.dados.postagem_id}`;
  if (n.tipo === 'PEDIDO_SERVICO') return '/servico';
  if (n.tipo === 'PEDIDO_ELIMINACAO') return '/eliminacoes';
  if (n.tipo === 'MENSAGEM') return '/mensagens';
  return null;
};

/** Cor e ícone de cada tipo de aviso. */
const LOOK: Record<string, { tone: Tone; icon: IconName }> = {
  PEDIDO_SERVICO: { tone: 'warning', icon: 'heart' },
  SERVICO_DECIDIDO: { tone: 'success', icon: 'heart' },
  PEDIDO_ELIMINACAO: { tone: 'danger', icon: 'userX' },
  MENSAGEM: { tone: 'info', icon: 'message' },
  INSCRICAO: { tone: 'success', icon: 'calendar' },
  EVENTO_PUBLICADO: { tone: 'info', icon: 'calendar' },
  EVENTO_ALTERADO: { tone: 'warning', icon: 'calendar' },
  EVENTO_CANCELADO: { tone: 'danger', icon: 'calendar' },
  POSTAGEM: { tone: 'violet', icon: 'image' },
  MEMBRESIA: { tone: 'success', icon: 'check' },
  CONVITE_FAMILIA: { tone: 'violet', icon: 'users' },
};
const look = (n: Notificacao) =>
  // A API usa o mesmo tipo para inscrever e cancelar
  n.tipo === 'INSCRICAO' && n.titulo.includes('cancelada')
    ? { tone: 'danger' as const, icon: 'calendar' as const }
    : LOOK[n.tipo] ?? { tone: 'neutral' as const, icon: 'bell' as const };

export default function NotificacoesView() {
  const [page, setPage] = useState(1);
  const refreshUnread = useAppInfo((s) => s.refreshUnread);
  const navigate = useNavigate();
  const list = useAsync(() => api.get<Paginated<Notificacao> & { nao_lidas: number }>('/api/notificacoes', { page }), [page]);

  const open = async (n: Notificacao) => {
    if (!n.lida) {
      await api.patch(`/api/notificacoes/${n.id}/lida`);
      void refreshUnread();
    }
    const to = target(n);
    if (to) navigate(to);
    else void list.reload();
  };

  return (
    <>
      <PageHeader
        title="Notificações"
        actions={
          <Button
            variant="ghost"
            onClick={async () => {
              await api.patch('/api/notificacoes/lidas');
              void refreshUnread();
              void list.reload();
            }}
          >
            Marcar todas como lidas
          </Button>
        }
      />
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : list.data?.data.length ? (
        <>
          <ul className="list">
            {list.data.data.map((n) => (
              <li key={n.id}>
                <button type="button" className={`card notification ${n.lida ? '' : 'notification--unread'}`} onClick={() => open(n)}>
                  <span className={`notification__icon tone--${look(n).tone}`}><Icon name={look(n).icon} /></span>
                  <span className="notification__text">
                    <strong>{n.titulo}</strong>
                    <span>{n.mensagem}</span>
                  </span>
                  <span className="muted small">{formatDateTime(n.criado_em)}</span>
                  {!n.lida && <span className="notification__new"><span className="sr-only">Por ler</span></span>}
                </button>
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={setPage} />
        </>
      ) : (
        <Empty icon="bell" title="Não tem notificações." />
      )}
    </>
  );
}
