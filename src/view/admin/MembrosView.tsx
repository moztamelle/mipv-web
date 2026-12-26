import api from '@/api';
import OpcoesEstrutura from '@/components/OpcoesEstrutura';
import Avatar from '@/components/Avatar';
import { Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import { useAsync } from '@/hooks/use-async';
import { useReferenceData } from '@/hooks/use-reference-data';
import type { Paginated } from '@/model/church';
import type { Pessoa } from '@/model/user';
import { useEffect, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

type Membro = Pessoa & { login: string | null; papel: string | null; tem_conta: boolean; conta_status: string | null; serve: boolean };
const FILTERS = ['q', 'filial_id', 'departamento_id', 'serve', 'sexo', 'idade_min', 'idade_max', 'bairro', 'conta', 'estado', 'tipo'] as const;

/** Filtros menos usados, recolhidos; abrem sozinhos quando algum está activo. */
const MAIS = ['serve', 'sexo', 'idade_min', 'idade_max', 'bairro', 'conta', 'tipo', 'estado'];

export default function MembrosView() {
  const [params, setParams] = useSearchParams();
  const { filiais, departamentos, load } = useReferenceData();
  useEffect(() => void load(), [load]);
  const page = Number(params.get('page')) || 1;
  const query = Object.fromEntries(FILTERS.map((k) => [k, params.get(k) ?? '']).filter(([, v]) => v));
  const activos = Object.keys(query).length;
  const list = useAsync(() => api.get<Paginated<Membro>>('/api/membros', { ...query, page }), [params.toString()]);
  // Contas por confirmar (registo a meio): não contam como membros e só aparecem na sua própria lista
  const pendentes = params.get('conta') === 'pendente';
  const nPendentes = useAsync(() => api.get<Paginated<Membro>>('/api/membros', { conta: 'pendente', limit: 1 }), [params.toString()]);
  const totalPendentes = nPendentes.data?.pagination.total ?? 0;

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next = new URLSearchParams();
    FILTERS.forEach((k) => {
      const v = String(data.get(k) ?? '').trim();
      if (v) next.set(k, v);
    });
    setParams(next);
  };

  return (
    <>
      <PageHeader
        title={pendentes ? 'Contas pendentes' : 'Membros'}
        back={pendentes ? '/membros' : undefined}
        subtitle={
          pendentes
            ? 'Pessoas que começaram a criar conta e ainda não confirmaram o código. Não contam como membros.'
            : list.data ? `${list.data.pagination.total} resultado(s)` : undefined
        }
        actions={
          pendentes ? undefined : (
            <>
              <Link to="/membros?conta=pendente" className="btn btn--light">Contas pendentes{totalPendentes ? ` (${totalPendentes})` : ''}</Link>
              <Link to="/membros/novo" className="btn btn--primary">Registar membro</Link>
            </>
          )
        }
      />
      <form className="filters card" onSubmit={onSubmit} key={params.toString()}>
        <input name="q" defaultValue={params.get('q') ?? ''} placeholder="Nome, telemóvel ou email" aria-label="Pesquisar" className="filters__search" />
        <select name="filial_id" defaultValue={params.get('filial_id') ?? ''} aria-label="Filial">
          <option value="">Todas as filiais</option>
          {filiais.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
        </select>
        {/* Contas pendentes: só a pesquisa e a filial */}
        {pendentes && <input type="hidden" name="conta" value="pendente" />}
        {!pendentes && <select name="departamento_id" defaultValue={params.get('departamento_id') ?? ''} aria-label="Departamento, ministério ou órgão">
          <option value="">Departamento, ministério ou órgão</option>
          <OpcoesEstrutura lista={departamentos} />
        </select>}
        <button type="submit" className="btn btn--primary">Filtrar</button>
        {activos > (pendentes ? 1 : 0) && <Link to={pendentes ? '/membros?conta=pendente' : '/membros'} className="filters__clear">Limpar filtros</Link>}
        {!pendentes && <details className="filters__more" open={MAIS.some((k) => params.get(k))}>
          <summary>Mais filtros</summary>
          <div className="filters__grid">
            <select name="serve" defaultValue={params.get('serve') ?? ''} aria-label="Serve">
              <option value="">Serve e não serve</option><option value="1">Serve</option><option value="0">Não serve</option>
            </select>
            <select name="sexo" defaultValue={params.get('sexo') ?? ''} aria-label="Sexo">
              <option value="">Ambos os sexos</option><option value="F">Feminino</option><option value="M">Masculino</option>
            </select>
            <input name="idade_min" type="number" min={0} defaultValue={params.get('idade_min') ?? ''} placeholder="Idade mín." aria-label="Idade mínima" />
            <input name="idade_max" type="number" min={0} defaultValue={params.get('idade_max') ?? ''} placeholder="Idade máx." aria-label="Idade máxima" />
            <input name="bairro" defaultValue={params.get('bairro') ?? ''} placeholder="Bairro" aria-label="Bairro" />
            <select name="conta" defaultValue={params.get('conta') ?? ''} aria-label="Conta">
              <option value="">Com e sem conta</option><option value="com">Com conta</option><option value="sem">Sem conta</option>
            </select>
            <select name="tipo" defaultValue={params.get('tipo') ?? ''} aria-label="Tipo">
              <option value="">Membros</option><option value="DEPENDENTE">Tutelados</option>
            </select>
            <select name="estado" defaultValue={params.get('estado') ?? ''} aria-label="Estado">
              <option value="">Activos</option><option value="INATIVO">Inactivos</option>
            </select>
          </div>
        </details>}
      </form>
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : list.data?.data.length ? (
        <>
          <div className="table-wrap card">
            <table className="table">
              <thead><tr><th>Nome</th><th>Filial</th><th>Contacto</th><th>Idade</th><th>Conta</th></tr></thead>
              <tbody>
                {list.data.data.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <Link to={`/membros/${m.id}`} className="person">
                        <Avatar name={m.nome} photo={m.foto} size={36} /> {m.nome}
                      </Link>{' '}
                      {m.papel === 'ADMIN' && <Badge tag tone="violet">Admin</Badge>} {m.serve && <Badge tag tone="info">Serve</Badge>}
                    </td>
                    <td>{m.filial}</td>
                    <td>{m.telemovel ?? m.email ?? '—'}</td>
                    <td>{m.idade ?? '—'}</td>
                    <td>{m.conta_status === 'PENDENTE' ? <Badge tone="warning">Por confirmar</Badge> : m.tem_conta ? <Badge tone="success">Com conta</Badge> : <Badge>Sem conta</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={(p) => { const n = new URLSearchParams(params); n.set('page', String(p)); setParams(n); }} />
        </>
      ) : (
        <Empty icon="users" title={pendentes ? "Nenhuma conta pendente." : "Nenhum membro encontrado."} />
      )}
      {!pendentes && <p className="muted"><Link to="/membros?conta=sem">Membros sem conta</Link> não recebem notificações: avise-os pessoalmente.</p>}
    </>
  );
}
