import api from '@/api';
import OpcoesEstrutura from '@/components/OpcoesEstrutura';
import { errorMessage, fieldErrors } from '@/api/api-response-status';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import { Field, Select } from '@/components/Field';
import PageHeader from '@/components/PageHeader';
import PhotoPicker from '@/components/PhotoPicker';
import { useAsync } from '@/hooks/use-async';
import { useReferenceData } from '@/hooks/use-reference-data';
import { ESTADO_CIVIL_LABEL, NIVEL_ACADEMICO_LABEL, OCUPACAO_LABEL, SEXO_LABEL, type Pessoa, type Servico, type Sexo, batizadoTexto } from '@/model/user';
import { SERVICO_ESTADO } from '@/model/user';
import { ageText, formatDateTime, formatDay, todayInput } from '@/utils/format';
import { tutelado } from '@/utils/schemas';
import { Form, Formik } from 'formik';
import { confirmAction } from '@/zustand/confirm';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

interface Detalhe extends Pessoa {
  login: string | null;
  papel: 'FIEL' | 'ADMIN' | null;
  tem_conta: boolean;
  ultimo_acesso: string | null;
  criado_por_nome: string | null;
  criado_em: string;
  tutelados: { id: number; nome: string; foto: string | null; sexo: Sexo | null; data_nascimento: string | null; observacoes: string | null; estado: string; confirmada: boolean; outros_responsaveis: string | null }[];
  responsaveis: { id: number; nome: string; foto: string | null; telemovel: string | null; confirmada: boolean }[];
  servicos: Servico[];
}

export default function MembroDetailView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { departamentos, load } = useReferenceData();
  useEffect(() => void load(), [load]);
  const m = useAsync(() => api.get<Detalhe>(`/api/membros/${id}`), [id]);
  const [message, setMessage] = useState<{ kind: 'error' | 'success' | 'info'; text: string } | null>(null);
  const [dialog, setDialog] = useState<'activate' | 'delete' | 'tutelado' | null>(null);
  const [depId, setDepId] = useState('');

  if (m.loading && !m.data) return <Loading />;
  const p = m.data;
  if (!p) return <ErrorState message={m.errorText} onRetry={m.reload} />;

  const run = async (fn: () => Promise<{ ok: boolean; data?: unknown; error?: unknown }>, success?: (data: any) => string) => {
    setMessage(null);
    const r: any = await fn();
    if (r.ok) {
      if (success) setMessage({ kind: 'success', text: success(r.data) });
      void m.reload();
    } else setMessage({ kind: 'error', text: errorMessage(r.error) });
  };

  const removeTutelado = async (t: Detalhe['tutelados'][number]) => {
    const ok = await confirmAction({
      title: 'Eliminar tutelado',
      message: `Eliminar definitivamente ${t.nome}? Não pode ser desfeito. Sai dos próximos eventos; nos já realizados, a participação continua contada, mas sem o nome.${t.outros_responsaveis ? ` Atenção: também é tutelado de ${t.outros_responsaveis}.` : ''}`,
      confirmLabel: 'Eliminar tutelado',
      danger: true,
    });
    if (ok) void run(() => api.delete(`/api/membros/${t.id}`, { confirmacao: t.nome }), () => `${t.nome} foi eliminado.`);
  };

  // Registos antigos podem não ter sexo ou data de nascimento, que agora são obrigatórios
  const emFalta = <Link to={`/membros/${p.id}/editar`} className="missing-link">Em falta: completar</Link>;

  return (
    <>
      <PageHeader
        back="/membros"
        title={p.nome}
        subtitle={<><Badge tone={p.estado === 'ATIVO' ? 'success' : 'neutral'}>{p.estado === 'ATIVO' ? 'Activo' : 'Inactivo'}</Badge> {p.papel === 'ADMIN' && <Badge tag tone="violet">Administrador</Badge>} {p.tipo === 'MEMBRO' && !p.tem_conta && <Badge tag>Sem conta</Badge>} {p.tipo === 'DEPENDENTE' ? 'Tutelado' : 'Membro'} · {p.filial ?? 'Sem filial'} · registado em {formatDay(p.criado_em)}{p.criado_por_nome ? ` por ${p.criado_por_nome}` : ''}</>}
        actions={
          <>
            {p.tipo === 'MEMBRO' && !p.tem_conta && <Button onClick={() => setDialog('activate')}>Activar conta</Button>}
            {p.tipo === 'DEPENDENTE' && (p.idade ?? 0) >= 18 && (
              <Button onClick={() => run(() => api.post(`/api/membros/${p.id}/converter`), () => 'Passou a membro. Pode agora activar-lhe uma conta.')}>Converter em membro (18+)</Button>
            )}
            <Link className="btn btn--light" to={`/membros/${p.id}/editar`}>Editar</Link>
            <Button variant="ghost" onClick={() => run(() => api.patch(`/api/membros/${p.id}/estado`, { estado: p.estado === 'ATIVO' ? 'INATIVO' : 'ATIVO' }), () => 'Estado actualizado.')}>
              {p.estado === 'ATIVO' ? 'Desactivar' : 'Activar'}
            </Button>
          </>
        }
      />
      {message && <Alert kind={message.kind}>{message.text}</Alert>}
      {p.estado === 'INATIVO' && <Alert kind="warning">Este registo está desactivado.</Alert>}
      {p.estado === 'ATIVO' && !p.membresia && (
        <Alert kind="warning">
          Ainda não confirmou a Prova de Membresia.{' '}
          <button type="button" className="link-button" onClick={() => void run(() => api.post(`/api/membresia/${p.id}/confirmar`), () => 'Membresia confirmada.')}>Confirmar agora</button>
        </Alert>
      )}

      <section className="card">
        <PhotoPicker
          name={p.nome}
          photo={p.foto}
          onUpload={async (file) => {
            const r = await api.upload(`/api/membros/${p.id}/foto`, 'foto', file);
            void m.reload();
            return r.ok ? null : errorMessage(r.error);
          }}
          onRemove={async () => 'Para remover, edite a foto na app do membro.'}
        />
        <dl className="facts">
          <div><dt>Telemóvel</dt><dd>{p.telemovel ?? '—'}</dd></div>
          <div><dt>Email</dt><dd>{p.email ?? '—'}</dd></div>
          <div><dt>Sexo</dt><dd>{p.sexo ? SEXO_LABEL[p.sexo] : emFalta}</dd></div>
          <div><dt>Nascimento</dt><dd>{p.data_nascimento ? `${formatDay(p.data_nascimento)} (${ageText(p.data_nascimento)})` : emFalta}</dd></div>
          <div><dt>Morada</dt><dd>{p.morada ?? '—'}</dd></div>
          <div><dt>Estado civil</dt><dd>{p.estado_civil ? ESTADO_CIVIL_LABEL[p.estado_civil] : '—'}</dd></div>
          <div><dt>Batizado(a)</dt><dd>{batizadoTexto(p.batizado) ?? '—'}</dd></div>
          {p.tipo === 'MEMBRO' && (
            <>
              <div><dt>Nível académico</dt><dd>{p.nivel_academico ? NIVEL_ACADEMICO_LABEL[p.nivel_academico] : '—'}</dd></div>
              <div><dt>Ocupação</dt><dd>{p.ocupacao ? OCUPACAO_LABEL[p.ocupacao] : '—'}</dd></div>
              <div><dt>Área de actuação</dt><dd>{p.area_atuacao ?? '—'}</dd></div>
            </>
          )}
          {p.tem_conta && <div><dt>Entra com</dt><dd>{p.login}</dd></div>}
          {p.tem_conta && <div><dt>Último acesso</dt><dd>{p.ultimo_acesso ? formatDateTime(p.ultimo_acesso) : 'Nunca'}</dd></div>}
          {p.observacoes && <div><dt>Observações</dt><dd>{p.observacoes}</dd></div>}
        </dl>
      </section>

      <section className="card section">
        <div className="section__header">
          <h2>{p.tipo === 'DEPENDENTE' ? 'Responsáveis' : 'Tutelados'}</h2>
          {p.tipo === 'MEMBRO' && <Button variant="light" onClick={() => setDialog('tutelado')}>Adicionar tutelado</Button>}
        </div>
        {p.tipo === 'DEPENDENTE' ? (
          p.responsaveis.length ? (
            <ul className="people-cards">
              {p.responsaveis.map((r) => (
                <PersonCard key={r.id} id={r.id} nome={r.nome} foto={r.foto} acoes={!r.confirmada && <Badge tone="warning">Convite pendente</Badge>}>
                  <span>{r.telemovel ?? 'Sem telemóvel'}</span>
                </PersonCard>
              ))}
            </ul>
          ) : <Empty icon="users" title="Sem responsável." />
        ) : p.tutelados.length ? (
          <ul className="people-cards">
            {p.tutelados.map((t) => (
              <PersonCard
                key={t.id}
                id={t.id}
                nome={t.nome}
                foto={t.foto}
                acoes={
                  <>
                    {!t.confirmada && <Badge tone="warning">Pendente</Badge>}
                    {t.estado === 'INATIVO' && <Badge>Inactivo</Badge>}
                    <Button variant="ghost" className="btn--text-danger" onClick={() => void removeTutelado(t)} aria-label={`Eliminar ${t.nome}`}>Eliminar</Button>
                  </>
                }
              >
                {(t.data_nascimento || t.sexo) && (
                  <div className="person-card__facts">
                    {t.data_nascimento && <span>{formatDay(t.data_nascimento)} · <strong>{ageText(t.data_nascimento)}</strong></span>}
                    {t.sexo && <Badge tag tone={t.sexo === 'F' ? 'violet' : 'info'}>{SEXO_LABEL[t.sexo]}</Badge>}
                  </div>
                )}
                {t.observacoes && <span>{t.observacoes}</span>}
                {(!t.data_nascimento || !t.sexo) && (
                  <Link to={`/membros/${t.id}/editar`} className="person-card__missing">
                    Falta {[!t.data_nascimento && 'a data de nascimento', !t.sexo && 'o sexo'].filter(Boolean).join(' e ')}: completar
                  </Link>
                )}
              </PersonCard>
            ))}
          </ul>
        ) : <Empty icon="users" title="Sem tutelados." />}
      </section>

      {p.tipo === 'MEMBRO' && (
        <section className="card section">
          <h2>Serviço na casa do Senhor</h2>
          <ul className="list">
            {p.servicos.map((s) => (
              <li key={s.id} className="list__item">
                <div className="list__main"><strong>{s.departamento}</strong><span className="muted">desde {formatDay(s.decidido_em ?? s.pedido_em)}{s.nota ? ` · ${s.nota}` : ''}</span></div>
                <Badge tone={SERVICO_ESTADO[s.estado].tone}>{SERVICO_ESTADO[s.estado].label}</Badge>
                {s.estado === 'VALIDADO' && <Button variant="ghost" onClick={() => run(() => api.patch(`/api/servicos/${s.id}/terminar`), () => 'Serviço terminado.')}>Terminar</Button>}
                {s.estado === 'PENDENTE' && (
                  <>
                    <Button variant="success" onClick={() => run(() => api.patch(`/api/servicos/${s.id}/decidir`, { estado: 'VALIDADO' }), () => 'Validado.')}>Validar</Button>
                    <Button variant="ghost" className="btn--text-danger" onClick={() => run(() => api.patch(`/api/servicos/${s.id}/decidir`, { estado: 'REJEITADO' }), () => 'Rejeitado.')}>Rejeitar</Button>
                  </>
                )}
              </li>
            ))}
            {!p.servicos.length && <li className="muted">Ainda não serve em nenhum departamento, ministério ou órgão.</li>}
          </ul>
          <div className="inline-form">
            <select value={depId} onChange={(e) => setDepId(e.target.value)} aria-label="Departamento">
              <option value="">Atribuir a um departamento, ministério ou órgão…</option>
              <OpcoesEstrutura lista={departamentos} />
            </select>
            <Button disabled={!depId} onClick={() => run(() => api.post('/api/servicos/atribuir', { pessoa_id: p.id, departamento_id: Number(depId) }), () => 'Serviço atribuído (validado).')}>Atribuir</Button>
          </div>
        </section>
      )}

      <section className="card danger-zone">
        <div>
          <h2>{p.tem_conta ? 'Eliminar conta' : 'Eliminar registo'}</h2>
          <p className="muted">Apaga os dados de {p.nome} para sempre. Se for só por algum tempo, use “Desactivar”.</p>
        </div>
        <Button variant="danger" onClick={() => setDialog('delete')}>Eliminar definitivamente</Button>
      </section>

      {dialog === 'activate' && <ActivateDialog id={p.id} onClose={() => setDialog(null)} onDone={(text) => { setDialog(null); setMessage({ kind: 'success', text }); void m.reload(); }} />}
      {dialog === 'tutelado' && <TuteladoDialog id={p.id} onClose={() => setDialog(null)} onDone={() => { setDialog(null); void m.reload(); }} />}
      {dialog === 'delete' && <DeleteDialog pessoa={p} onClose={() => setDialog(null)} onDone={() => navigate('/membros', { replace: true })} />}
    </>
  );
}

function ActivateDialog({ id, onClose, onDone }: { id: number; onClose: () => void; onDone: (text: string) => void }) {
  const [login, setLogin] = useState('');
  const [error, setError] = useState('');
  return (
    <Dialog
      open
      title="Activar conta"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button
            onClick={async () => {
              const r = await api.post<{ login: string; password_temporaria: string }>(`/api/membros/${id}/ativar-conta`, { email_whatsapp: login });
              if (r.ok) onDone(`Conta activada. Entra com ${r.data.login} e a palavra-passe temporária ${r.data.password_temporaria} (entregue-a pessoalmente; o membro troca-a no primeiro acesso).`);
              else setError(errorMessage(r.error));
            }}
          >
            Activar
          </Button>
        </>
      }
    >
      <Alert>{error}</Alert>
      <p className="muted">O membro passou a ter telemóvel ou email? Indique-o para criar a conta, sem registo duplicado.</p>
      <div className="field">
        <label htmlFor="login">Telemóvel ou email</label>
        <input id="login" value={login} onChange={(e) => setLogin(e.target.value)} />
      </div>
    </Dialog>
  );
}

/** Cartão de um tutelado ou responsável: todo o cartão abre a página da pessoa, menos as acções à direita. */
function PersonCard({ id, nome, foto, acoes, children }: { id: number; nome: string; foto: string | null; acoes?: ReactNode; children: ReactNode }) {
  return (
    <li className="person-card">
      <Avatar name={nome} photo={foto} size={52} />
      <div className="person-card__main">
        <Link to={`/membros/${id}`} className="person-card__name">{nome}</Link>
        {children}
      </div>
      <div className="person-card__actions">{acoes}</div>
    </li>
  );
}

function TuteladoDialog({ id, onClose, onDone }: { id: number; onClose: () => void; onDone: () => void }) {
  const [message, setMessage] = useState('');
  return (
    <Formik
      initialValues={{ name: '', data_nascimento: '', sexo: '', observacoes: '' }}
      validationSchema={tutelado}
      onSubmit={async (values, helpers) => {
        setMessage('');
        const r = await api.post(`/api/membros/${id}/tutelados`, values);
        if (r.ok) return onDone();
        helpers.setErrors(fieldErrors(r.error));
        setMessage(errorMessage(r.error));
      }}
    >
      {({ isSubmitting }) => (
        <Dialog
          open
          title="Adicionar tutelado"
          onClose={onClose}
          footer={
            <>
              <Button variant="ghost" onClick={onClose}>Cancelar</Button>
              <Button type="submit" form="form-tutelado" loading={isSubmitting}>Guardar</Button>
            </>
          }
        >
          <Form id="form-tutelado" noValidate className="form">
            <Alert>{message}</Alert>
            <Field name="name" label="Nome completo" />
            <div className="form__row">
              <Field name="data_nascimento" label="Data de nascimento" type="date" max={todayInput()} />
              <Select name="sexo" label="Sexo" placeholder="Escolher…" options={Object.entries(SEXO_LABEL).map(([value, label]) => ({ value, label }))} />
            </div>
            <Field name="observacoes" label="Observações (opcional)" placeholder="Ex.: alergias" />
          </Form>
        </Dialog>
      )}
    </Formik>
  );
}

function DeleteDialog({ pessoa, onClose, onDone }: { pessoa: Detalhe; onClose: () => void; onDone: () => void }) {
  const [confirmacao, setConfirmacao] = useState('');
  const [tutelados, setTutelados] = useState<'MANTER' | 'ELIMINAR'>('MANTER');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const soloTutelados = pessoa.tutelados.filter((t) => t.confirmada);
  return (
    <Dialog
      open
      title="Eliminar definitivamente"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button
            variant="danger"
            loading={busy}
            disabled={confirmacao.trim().toLowerCase() !== pessoa.nome.trim().toLowerCase()}
            onClick={async () => {
              setBusy(true);
              const r = await api.delete(`/api/membros/${pessoa.id}`, { confirmacao, tutelados });
              setBusy(false);
              if (r.ok) onDone();
              else setError(errorMessage(r.error));
            }}
          >
            Eliminar para sempre
          </Button>
        </>
      }
    >
      <Alert>{error}</Alert>
      <Alert kind="warning">Esta acção não pode ser desfeita. Apaga a pessoa, a conta, os aparelhos, as notificações, as inscrições, os pedidos de serviço e as ligações familiares. Nos eventos já realizados, a participação continua contada, mas sem o nome.</Alert>
      {soloTutelados.length > 0 && (
        <fieldset className="checklist">
          <legend>Tutelados de quem é o único responsável</legend>
          <label><input type="radio" checked={tutelados === 'MANTER'} onChange={() => setTutelados('MANTER')} /> Manter os tutelados (ficam sem responsável, para os ligar a outro)</label>
          <label><input type="radio" checked={tutelados === 'ELIMINAR'} onChange={() => setTutelados('ELIMINAR')} /> Eliminar também os tutelados</label>
        </fieldset>
      )}
      <div className="field">
        <label htmlFor="confirmacao">Para confirmar, escreva o nome: <strong>{pessoa.nome}</strong></label>
        <input id="confirmacao" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} autoComplete="off" />
      </div>
    </Dialog>
  );
}
