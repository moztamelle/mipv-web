import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Tabs, { type TabItem } from '@/components/Tabs';
import { useAsync } from '@/hooks/use-async';
import type { Paginated } from '@/model/church';
import { MENSAGEM_TIPO, type Mensagem } from '@/model/mensagem';
import { formatDateTime } from '@/utils/format';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

const ESTADOS: TabItem<Mensagem['estado'] | ''>[] = [
  { value: '', label: 'Todas' },
  { value: 'NOVA', label: 'Novas', tone: 'warning' },
  { value: 'TRATADA', label: 'Tratadas', tone: 'success' },
];

export default function MensagensView() {
  const [params, setParams] = useSearchParams();
  const estado = ESTADOS.find((e) => e.value === params.get('estado'))?.value ?? '';
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const list = useAsync(() => api.get<Paginated<Mensagem>>('/api/mensagens', { estado: estado || undefined, page }), [estado, page]);

  const change = async (m: Mensagem) => {
    const r = await api.patch(`/api/mensagens/${m.id}/estado`, { estado: m.estado === 'NOVA' ? 'TRATADA' : 'NOVA' });
    setMessage(r.ok ? '' : errorMessage(r.error));
    // Com filtro de estado, sai desta lista: se era a última da página, recua uma
    if (estado && r.ok && list.data?.data.length === 1 && page > 1) setPage(page - 1);
    else void list.reload();
  };

  return (
    <>
      <PageHeader title="Mensagens" subtitle="Pedidos de assistência, sugestões e ocorrências dos fiéis, e mensagens enviadas pelo site. Só os administradores as vêem." />
      <div className="toolbar">
        <Tabs label="Estado" value={estado} onChange={(v) => { setParams(v ? { estado: v } : {}, { replace: true }); setPage(1); }} items={ESTADOS} />
      </div>
      <Alert>{message}</Alert>
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : list.data?.data.length ? (
        <>
          <ul className="list">
            {list.data.data.map((m) => (
              <li key={m.id} className={`card mensagem tone--${MENSAGEM_TIPO[m.tipo].tone} ${m.estado === 'TRATADA' ? 'is-done' : ''}`}>
                <span className="mensagem__icon"><Icon name={MENSAGEM_TIPO[m.tipo].icon} size={22} /></span>
                <div className="mensagem__body">
                  <div className="mensagem__top">
                    <strong className="mensagem__tipo">{MENSAGEM_TIPO[m.tipo].label}</strong>
                    {!estado && <Badge tone={m.estado === 'NOVA' ? 'warning' : 'success'}>{m.estado === 'NOVA' ? 'Nova' : 'Tratada'}</Badge>}
                    <time className="muted small" dateTime={m.criado_em}>{formatDateTime(m.criado_em)}</time>
                  </div>
                  {m.assunto && <p className="mensagem__assunto">{m.assunto}</p>}
                  <p className="mensagem__text">{m.texto}</p>
                  <div className="mensagem__foot">
                    <Avatar name={m.tipo === 'SITE' ? m.contacto_nome ?? '?' : m.anonima ? '?' : m.autor ?? '?'} photo={m.anonima ? null : m.autor_foto} size={36} />
                    <div className="list__main">
                      {m.tipo === 'SITE' ? <strong>{m.contacto_nome}</strong> : m.anonima ? <strong>Anónima</strong> : m.autor_id ? <Link to={`/membros/${m.autor_id}`} className="person">{m.autor}</Link> : <strong>Pessoa eliminada</strong>}
                      <span className="muted small">{m.tipo === 'SITE' ? 'Enviada pelo formulário do site, sem conta.' : m.anonima ? 'Quem enviou pediu para não ser identificado.' : [m.autor_telemovel ?? m.autor_email, m.filial].filter(Boolean).join(' · ')}</span>
                    </div>
                    <div className="mensagem__action">
                      {m.estado === 'TRATADA' && <span className="muted small">Tratada{m.tratada_por_nome ? ` por ${m.tratada_por_nome}` : ''}<br />{formatDateTime(m.tratada_em)}</span>}
                      <Button variant="ghost" className={m.estado === 'NOVA' ? 'btn--text-success' : ''} onClick={() => change(m)}>
                        {m.estado === 'NOVA' ? <><Icon name="check" size={18} /> Marcar como tratada</> : 'Reabrir'}
                      </Button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={setPage} />
        </>
      ) : (
        <Empty icon="message" title={estado === 'NOVA' ? 'Não há mensagens novas.' : estado ? 'Ainda não há mensagens tratadas.' : 'Ainda não há mensagens.'} />
      )}
    </>
  );
}
