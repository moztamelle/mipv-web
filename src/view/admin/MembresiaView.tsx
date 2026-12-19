import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Tabs from '@/components/Tabs';
import { useAsync } from '@/hooks/use-async';
import type { Paginated } from '@/model/church';
import type { Pessoa } from '@/model/user';
import { formatDateTime, formatDay } from '@/utils/format';
import { confirmAction } from '@/zustand/confirm';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

interface Resumo {
  pedido_em: string | null;
  prazo: string | null;
  aberto: boolean;
  pedido_por: string | null;
  membros: number;
  membros_confirmados: number;
  tutelados: number;
  tutelados_confirmados: number;
}
type Linha = Pessoa & { tem_conta: boolean; responsaveis: string | null };

export default function MembresiaView() {
  const [params, setParams] = useSearchParams();
  const tipo = params.get('tipo') === 'DEPENDENTE' ? 'DEPENDENTE' : 'MEMBRO';
  const q = params.get('q') ?? '';
  const page = Number(params.get('page')) || 1;
  const resumo = useAsync(() => api.get<Resumo>('/api/membresia/resumo'), []);
  const list = useAsync(() => api.get<Paginated<Linha>>('/api/membros', { membresia: 0, tipo, q, page }), [tipo, q, page]);
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const refresh = () => { void resumo.reload(); void list.reload(); };
  const go = (next: { tipo?: string; q?: string; page?: number }) => {
    const p = new URLSearchParams();
    const t = next.tipo ?? tipo;
    if (t === 'DEPENDENTE') p.set('tipo', t);
    if (next.q ?? q) p.set('q', next.q ?? q);
    if (next.page && next.page > 1) p.set('page', String(next.page));
    setParams(p, { replace: true });
  };

  const r = resumo.data;
  if (!r) return <><PageHeader title="Prova de Membresia" />{resumo.loading ? <Loading /> : <ErrorState message={resumo.errorText} onRetry={resumo.reload} />}</>;

  const solicitar = async () => {
    const confirmados = r.membros_confirmados + r.tutelados_confirmados;
    const ok = await confirmAction({
      title: 'Solicitar a Prova de Membresia',
      message: r.aberto
        ? `Já há um pedido aberto até ${formatDay(r.prazo)}. Se pedir outra vez, ${confirmados === 1 ? 'a pessoa que já confirmou tem' : `as ${confirmados} pessoas que já confirmaram têm`} de confirmar de novo e o prazo recomeça.`
        : 'Todos os membros e tutelados ficam por confirmar. Quem tem conta recebe um aviso e a app pede a confirmação durante 1 mês. As contas continuam a funcionar normalmente.',
      confirmLabel: 'Solicitar a todos',
      danger: r.aberto,
    });
    if (!ok) return;
    setBusy(true);
    const res = await api.post<{ prazo: string; avisados: number }>('/api/membresia/solicitar');
    setBusy(false);
    setMessage(res.ok
      ? { kind: 'success', text: `Pedido feito. ${res.data.avisados === 1 ? '1 conta foi avisada' : `${res.data.avisados} contas foram avisadas`} e o prazo é ${formatDay(res.data.prazo)}.` }
      : { kind: 'error', text: errorMessage(res.error) });
    refresh();
  };

  const confirmar = async (m: Linha) => {
    const ok = await confirmAction({ title: 'Confirmar membresia', message: <>Confirma que <strong>{m.nome}</strong> continua no ministério?</>, confirmLabel: 'Confirmar membresia' });
    if (!ok) return;
    const res = await api.post(`/api/membresia/${m.id}/confirmar`);
    setMessage(res.ok ? { kind: 'success', text: `A membresia de ${m.nome} está confirmada.` } : { kind: 'error', text: errorMessage(res.error) });
    if (res.ok && list.data?.data.length === 1 && page > 1) { void resumo.reload(); go({ page: page - 1 }); }
    else refresh();
  };

  return (
    <>
      <PageHeader
        title="Prova de Membresia"
        subtitle="Confirmação anual de quem continua no ministério."
        actions={<Button loading={busy} onClick={() => void solicitar()}><Icon name="send" size={18} /> Solicitar membresia</Button>}
      />
      {message && <Alert kind={message.kind}>{message.text}</Alert>}
      <UltimaSolicitacao r={r} />
      <div className="grid grid--2">
        <Progresso titulo="Membros" feitos={r.membros_confirmados} total={r.membros} />
        <Progresso titulo="Tutelados" feitos={r.tutelados_confirmados} total={r.tutelados} />
      </div>
      <h2 className="membresia__title">Quem ainda não confirmou</h2>
      <div className="membresia__bar">
        <Tabs
          label="Tipo"
          value={tipo}
          onChange={(v) => go({ tipo: v })}
          items={[
            { value: 'MEMBRO', label: `Membros (${r.membros - r.membros_confirmados})` },
            { value: 'DEPENDENTE', label: `Tutelados (${r.tutelados - r.tutelados_confirmados})` },
          ]}
        />
        <form
          key={q}
          className="membresia__search"
          role="search"
          onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); go({ q: String(new FormData(e.currentTarget).get('q') ?? '').trim() }); }}
        >
          <input type="search" name="q" defaultValue={q} placeholder="Pesquisar pelo nome" aria-label="Pesquisar pelo nome" />
          <Button type="submit" variant="light">Pesquisar</Button>
          {q && <Button variant="ghost" onClick={() => go({ q: '' })}>Limpar</Button>}
        </form>
      </div>
      {list.loading && !list.data ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : list.data?.data.length ? (
        <>
          <div className="table-wrap card">
            <table className="table">
              <thead><tr><th>Nome</th><th>Filial</th><th>{tipo === 'MEMBRO' ? 'Contacto' : 'Responsável'}</th>{tipo === 'MEMBRO' && <th>Conta</th>}<th /></tr></thead>
              <tbody>
                {list.data.data.map((m) => (
                  <tr key={m.id}>
                    <td><Link to={`/membros/${m.id}`} className="person"><Avatar name={m.nome} photo={m.foto} size={36} /> {m.nome}</Link></td>
                    <td>{m.filial ?? '—'}</td>
                    <td>{(tipo === 'MEMBRO' ? m.telemovel ?? m.email : m.responsaveis) ?? '—'}</td>
                    {tipo === 'MEMBRO' && <td>{m.tem_conta ? <Badge tone="success">Com conta</Badge> : <Badge>Sem conta</Badge>}</td>}
                    <td className="row-actions"><Button variant="ghost" className="btn--text-success" onClick={() => void confirmar(m)} aria-label={`Confirmar ${m.nome}`}><Icon name="check" size={18} /> Confirmar</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={(p) => go({ page: p })} />
        </>
      ) : (
        <section className="card"><Empty icon="check" title={q ? `Ninguém por confirmar com o nome “${q}”.` : tipo === 'MEMBRO' ? 'Todos os membros já confirmaram.' : 'Todos os tutelados já foram confirmados.'} /></section>
      )}
    </>
  );
}

/** Sempre visível: o estado da última solicitação, a decorrer ou já terminada. */
function UltimaSolicitacao({ r }: { r: Resumo }) {
  const total = r.membros + r.tutelados;
  const feitos = r.membros_confirmados + r.tutelados_confirmados;
  const completa = !!r.pedido_em && feitos === total;
  const tone = !r.pedido_em ? 'neutral' : completa ? 'success' : r.aberto ? 'warning' : 'neutral';
  const dias = r.prazo ? Math.ceil((new Date(r.prazo).getTime() - Date.now()) / 86_400_000) : 0;
  return (
    <section className={`card ultima tone--${tone}`}>
      <span className="catalog__icon"><Icon name={completa ? 'check' : 'history'} size={22} /></span>
      <div className="ultima__main">
        <div className="ultima__head">
          <h2>Última solicitação</h2>
          <Badge tone={tone}>{!r.pedido_em ? 'Nunca solicitada' : completa ? 'Todos confirmaram' : r.aberto ? 'A decorrer' : 'Prazo terminado'}</Badge>
        </div>
        <dl className="facts">
          <div><dt>Solicitada em</dt><dd>{r.pedido_em ? formatDateTime(r.pedido_em) : '—'}</dd></div>
          <div><dt>Solicitada por</dt><dd>{r.pedido_por ?? '—'}</dd></div>
          <div><dt>Prazo na app</dt><dd>{r.prazo ? `${formatDay(r.prazo)}${r.aberto ? ` (${dias === 1 ? 'falta 1 dia' : `faltam ${dias} dias`})` : ''}` : '—'}</dd></div>
          <div><dt>Confirmados</dt><dd>{r.pedido_em ? `${feitos} de ${total}` : '—'}</dd></div>
        </dl>
      </div>
    </section>
  );
}

function Progresso({ titulo, feitos, total }: { titulo: string; feitos: number; total: number }) {
  const pct = total ? Math.floor((feitos / total) * 100) : 0;
  return (
    <section className="card">
      <h2>{titulo}</h2>
      <p className="chart__headline"><strong>{feitos}</strong> de {total} {feitos === 1 ? 'confirmado' : 'confirmados'}<span className="muted"> · {total - feitos} por confirmar</span></p>
      <div className="bars__track membresia__track" role="img" aria-label={`${pct}% confirmados`}><span style={{ width: `${pct}%` }} /></div>
      <p className="muted small membresia__pct">{pct}%</p>
    </section>
  );
}
