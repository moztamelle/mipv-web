import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Tabs from '@/components/Tabs';
import { useAsync } from '@/hooks/use-async';
import type { Paginated } from '@/model/church';
import type { Evento, Inscrito } from '@/model/evento';
import { formatDateTime } from '@/utils/format';
import { useEnrollWithoutAccount } from '@/viewmodel/enroll';
import { confirmAction } from '@/zustand/confirm';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

export default function InscritosView() {
  const { id } = useParams();
  const [estado, setEstado] = useState<'PARTICIPA' | 'INTERESSADO'>('PARTICIPA');
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState('');
  const [enrollOpen, setEnrollOpen] = useState(false);
  const data = useAsync(() => api.get<{ evento: Evento; inscritos: Inscrito[]; pessoas: number; pagination: Paginated<Inscrito>['pagination'] }>(`/api/eventos/${id}/inscritos`, { estado, page }), [id, estado, page]);

  if (data.loading && !data.data) return <Loading />;
  if (!data.data) return <ErrorState message={data.errorText} onRetry={data.reload} />;
  const { evento, inscritos, pessoas, pagination } = data.data;

  return (
    <>
      <PageHeader
        back="/eventos"
        title={`Inscritos: ${evento.titulo}`}
        subtitle={`${formatDateTime(evento.inicio)} · ${evento.vagas == null ? `${evento.ocupadas} pessoa(s), sem limite` : `${evento.ocupadas} de ${evento.vagas} vagas ocupadas`}${evento.lotado ? ' · Lotado' : ''}`}
        actions={
          <>
            {evento.inscricoes_abertas && <Button variant="light" onClick={() => setEnrollOpen(true)}>Inscrever membro sem conta</Button>}
            <Link to={`/eventos/${evento.id}`} className="btn btn--ghost">Editar evento</Link>
          </>
        }
      />
      <div className="card event-team">
        <div><span className="muted small">Departamento</span><strong>{evento.departamento ?? 'Por escolher'}</strong></div>
        <div>
          <span className="muted small">Responsáveis</span>
          {evento.responsaveis.length ? (
            <ul className="chips">
              {evento.responsaveis.map((p) => (
                <li key={p.id}><Link to={`/membros/${p.id}`} className="person"><Avatar name={p.nome} photo={p.foto} size={26} /> {p.nome}</Link></li>
              ))}
            </ul>
          ) : <strong>Sem responsáveis</strong>}
        </div>
      </div>
      <Tabs label="Inscrições" value={estado} onChange={(v) => { setEstado(v); setPage(1); }} items={[{ value: 'PARTICIPA', label: 'Participam', tone: 'success' }, { value: 'INTERESSADO', label: `Interessados (${evento.interessados})`, tone: 'info' }]} />
      <Alert>{message}</Alert>
      {inscritos.length ? (
        <>
          <p className="muted">{pagination.total} inscrição(ões), {pessoas} pessoa(s) contando os tutelados.</p>
          <div className="table-wrap card">
            <table className="table">
              <thead><tr><th>Nome</th><th>Filial</th><th>Tutelados</th><th>Inscrito por</th><th>Avisos</th><th /></tr></thead>
              <tbody>
                {inscritos.map((i) => (
                  <tr key={i.id}>
                    <td>{i.pessoa_id ? <><Link to={`/membros/${i.pessoa_id}`} className="person"><Avatar name={i.nome ?? ''} photo={i.foto} size={28} /> {i.nome}</Link>{!i.titular_participa && <span className="muted small"> · não vai, só os tutelados</span>}</> : <span className="muted">{i.titular_participa ? 'Pessoa eliminada' : 'Responsável eliminado: só vão os tutelados'}</span>}{i.telemovel && <div className="muted small">{i.telemovel}</div>}</td>
                    <td>{i.filial ?? '—'}</td>
                    <td>
                      {i.tutelados.length ? i.tutelados.map((t, n) => (
                        <div key={t.id ?? `eliminado-${n}`}>{t.nome ?? <span className="muted">Tutelado eliminado</span>}{t.idade != null ? ` (${t.idade})` : ''}{t.observacoes && <span className="muted small"> · {t.observacoes}</span>}</div>
                      )) : '—'}
                    </td>
                    <td>{!i.pessoa_id ? (i.inscrito_por_nome ?? '—') : i.inscrito_por_outro ? i.inscrito_por_nome : 'O próprio'}</td>
                    <td>{!i.pessoa_id ? '—' : i.recebe_push ? <Badge tone="success">Recebe</Badge> : <Badge tone="warning">{i.tem_conta ? 'Sem aparelho' : 'Sem conta'}</Badge>}</td>
                    <td className="row-actions">
                      {(i.pessoa_id || !i.titular_participa) && <Button
                        variant="ghost"
                        onClick={async () => {
                          const ok = await confirmAction({
                            title: 'Retirar inscrição',
                            message: !i.pessoa_id ? 'Retirar a inscrição destes tutelados?' : `Retirar a inscrição de ${i.nome}${i.tutelados.length ? ' e dos tutelados inscritos com esta pessoa' : ''}?`,
                            confirmLabel: 'Retirar inscrição',
                            danger: true,
                          });
                          if (!ok) return;
                          const r = await api.delete(`/api/eventos/${evento.id}/inscricoes/${i.id}`);
                          setMessage(r.ok ? '' : errorMessage(r.error));
                          // Era a última desta página: recua uma
                          if (r.ok && inscritos.length === 1 && page > 1) setPage(page - 1);
                          else void data.reload();
                        }}
                      >
                        Retirar
                      </Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={pagination.totalPages} onChange={setPage} />
          <p className="muted">Quem tem “Sem conta” ou “Sem aparelho” não recebe notificações: avise-o pessoalmente de mudanças.</p>
        </>
      ) : (
        <Empty title={estado === 'PARTICIPA' ? 'Ainda não há inscritos.' : 'Ninguém marcou interesse.'} />
      )}
      {enrollOpen && (
        <EnrollDialog
          eventoId={evento.id}
          lotado={evento.lotado}
          permiteTutelados={evento.permite_tutelados}
          onClose={() => setEnrollOpen(false)}
          onDone={() => {
            setEnrollOpen(false);
            setEstado('PARTICIPA');
            setPage(1);
            void data.reload();
          }}
        />
      )}
    </>
  );
}

function EnrollDialog({ eventoId, lotado, permiteTutelados, onClose, onDone }: { eventoId: number; lotado: boolean; permiteTutelados: boolean; onClose: () => void; onDone: () => void }) {
  const vm = useEnrollWithoutAccount(eventoId, onDone);
  return (
    <Dialog
      open
      onClose={onClose}
      title="Inscrever membro sem conta"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Fechar</Button>
          <Button onClick={vm.submit} disabled={!vm.chosen || lotado} loading={vm.busy}>Inscrever</Button>
        </>
      }
    >
      {lotado && <Alert kind="warning">Evento lotado: já não há vagas.</Alert>}
      <Alert>{vm.message}</Alert>
      {vm.chosen ? (
        <>
          <p>
            <strong>{vm.chosen.nome}</strong> {vm.chosen.filial && <span className="muted">({vm.chosen.filial})</span>}{' '}
            <button type="button" className="link-button" onClick={() => vm.setChosen(null)}>trocar</button>
          </p>
          {permiteTutelados && vm.chosen.tutelados?.length ? (
            <fieldset className="checklist">
              <legend>Incluir tutelados (cada um ocupa uma vaga)</legend>
              {vm.chosen.tutelados.map((t) => (
                <label key={t.id}>
                  <input type="checkbox" checked={vm.tutelados.includes(t.id)} onChange={() => vm.toggleTutelado(t.id)} /> {t.nome}
                </label>
              ))}
            </fieldset>
          ) : null}
        </>
      ) : (
        <>
          <div className="field">
            <label htmlFor="pesquisa-sem-conta">Nome do membro</label>
            <input id="pesquisa-sem-conta" value={vm.query} onChange={(ev) => vm.setQuery(ev.target.value)} placeholder="Escreva pelo menos 2 letras" autoFocus />
          </div>
          <ul className="pick-list">
            {vm.results.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => vm.setChosen(r)}>
                  {r.nome} <span className="muted">{r.filial}</span>
                </button>
              </li>
            ))}
            {vm.query.length >= 2 && vm.results.length === 0 && <li className="muted">Nenhum membro sem conta com este nome.</li>}
          </ul>
        </>
      )}
    </Dialog>
  );
}
