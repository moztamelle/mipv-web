import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import { Alert, Badge, ErrorState, Loading } from '@/components/Feedback';
import PageHeader from '@/components/PageHeader';
import Tabs from '@/components/Tabs';
import { useAsync } from '@/hooks/use-async';
import { useReferenceData } from '@/hooks/use-reference-data';
import { type Cargo, CARGOS, type Departamento, nomeTipo, TIPOS_ESTRUTURA, type TipoEstrutura } from '@/model/church';
import { useState } from 'react';
import { Link } from 'react-router-dom';

/** Departamentos, ministérios e órgãos: a mesma gestão, separada por tipo. */
export default function DepartamentosView() {
  const list = useAsync(() => api.get<Departamento[]>('/api/departamentos', { todos: 1 }), []);
  const [tipo, setTipo] = useState<TipoEstrutura | 'TODOS'>('TODOS');
  const lista = (list.data ?? []).filter((d) => tipo === 'TODOS' || d.tipo === tipo);
  const conta = (t: TipoEstrutura) => (list.data ?? []).filter((d) => d.tipo === t).length;
  const reloadRef = useReferenceData((s) => s.load);
  const [editing, setEditing] = useState<Departamento | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Departamento | null>(null);
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const refresh = () => { void list.reload(); void reloadRef(true); };

  return (
    <>
      <PageHeader
        title="Estrutura"
        subtitle="Departamentos, ministérios e órgãos. Em todos se pode servir, ter cargos e organizar eventos."
        actions={<Button onClick={() => setEditing('new')}>{tipo === 'TODOS' ? 'Novo' : `Novo ${nomeTipo(tipo).toLowerCase()}`}</Button>}
      />
      {message && <Alert kind={message.kind}>{message.text}</Alert>}
      <Tabs
        label="Tipo"
        value={tipo}
        onChange={setTipo}
        items={[{ value: 'TODOS' as const, label: `Todos (${list.data?.length ?? 0})` }, ...TIPOS_ESTRUTURA.map((t) => ({ value: t.value, label: `${t.varios} (${conta(t.value)})` }))]}
      />
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : (
        <div className="table-wrap card">
          <table className="table">
            <thead><tr><th>Nome</th><th>Tipo</th><th>Cargos</th><th className="num">Servos</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {!lista.length && <tr><td colSpan={6} className="muted">Ainda não há {tipo === 'TODOS' ? 'nada registado' : TIPOS_ESTRUTURA.find((t) => t.value === tipo)!.varios.toLowerCase()}.</td></tr>}
              {lista.map((d) => (
                <tr key={d.id}>
                  <td><Link to={`/membros?departamento_id=${d.id}`}>{d.nome}</Link>{d.descricao && <div className="muted small">{d.descricao}</div>}</td>
                  <td><Badge tone={d.tipo === 'MINISTERIO' ? 'violet' : d.tipo === 'ORGAO' ? 'info' : undefined}>{nomeTipo(d.tipo)}</Badge></td>
                  <td>
                    {CARGOS.some(({ campo }) => d[`${campo}_id`]) ? (
                      <ul className="cargos">
                        {CARGOS.filter(({ campo }) => d[`${campo}_id`]).map(({ campo, nome }) => (
                          <li key={campo}>
                            <span className="muted small">{nome}</span>
                            <Link to={`/membros/${d[`${campo}_id`]}`} className="person"><Avatar name={d[campo] ?? ''} photo={d[`${campo}_foto`]} size={26} /> {d[campo]}</Link>
                          </li>
                        ))}
                      </ul>
                    ) : '—'}
                  </td>
                  <td className="num">{d.servos}</td>
                  <td>{d.estado === 'ATIVO' ? <Badge tone="success">Activo</Badge> : <Badge>Inactivo</Badge>}</td>
                  <td className="row-actions">
                    <Button variant="light" onClick={() => setEditing(d)}>Editar</Button>
                    <Button
                      variant="ghost"
                      onClick={async () => {
                        const r = await api.patch(`/api/departamentos/${d.id}/estado`, { estado: d.estado === 'ATIVO' ? 'INATIVO' : 'ATIVO' });
                        setMessage(r.ok ? null : { kind: 'error', text: errorMessage(r.error) });
                        refresh();
                      }}
                    >
                      {d.estado === 'ATIVO' ? 'Desactivar' : 'Activar'}
                    </Button>
                    <Button variant="ghost" className="btn--text-danger" onClick={() => setDeleting(d)} aria-label={`Eliminar ${d.nome}`}>Eliminar</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {deleting && (
        <DeleteDialog
          dep={deleting}
          onClose={() => setDeleting(null)}
          onDone={() => { setDeleting(null); setMessage({ kind: 'success', text: `${deleting.nome} foi eliminado.` }); refresh(); }}
        />
      )}
      {editing && <DepartamentoDialog dep={editing === 'new' ? null : editing} tipoInicial={tipo === 'TODOS' ? 'DEPARTAMENTO' : tipo} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />}
    </>
  );
}

/** Só se elimina um departamento, ministério ou órgão sem pessoas nem eventos associados. */
function DeleteDialog({ dep, onClose, onDone }: { dep: Departamento; onClose: () => void; onDone: () => void }) {
  const ligacoes = [
    dep.servos ? `${dep.servos} pessoa(s) a servir` : '',
    dep.pedidos ? `${dep.pedidos} pedido(s) de serviço por validar` : '',
    dep.eventos ? `${dep.eventos} evento(s)` : '',
  ].filter(Boolean);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  return (
    <Dialog
      open
      title={ligacoes.length ? 'Não é possível eliminar' : `Eliminar ${nomeTipo(dep.tipo).toLowerCase()}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Voltar</Button>
          {!ligacoes.length && (
            <Button
              variant="danger"
              loading={busy}
              onClick={async () => {
                setBusy(true);
                const r = await api.delete(`/api/departamentos/${dep.id}`);
                setBusy(false);
                if (r.ok) onDone();
                else setError(errorMessage(r.error));
              }}
            >
              Eliminar
            </Button>
          )}
        </>
      }
    >
      <Alert>{error}</Alert>
      {ligacoes.length ? (
        <>
          <Alert kind="warning"><strong>{dep.nome}</strong> tem associações:
            <ul className="alert__list">{ligacoes.map((l) => <li key={l}>{l}</li>)}</ul>
          </Alert>
          {dep.estado === 'ATIVO' && <p className="muted">Se já não é usado, pode desactivá-lo: deixa de aparecer nas escolhas e mantém os registos.</p>}
        </>
      ) : (
        <p>Eliminar <strong>{dep.nome}</strong>? Esta acção não pode ser desfeita. O histórico de quem já serviu aqui também é apagado.</p>
      )}
    </Dialog>
  );
}

interface Servo { id: number; nome: string; telemovel: string | null; email: string | null }

function DepartamentoDialog({ dep, tipoInicial, onClose, onSaved }: { dep: Departamento | null; tipoInicial: TipoEstrutura; onClose: () => void; onSaved: () => void }) {
  const [nome, setNome] = useState(dep?.nome ?? '');
  const [tipo, setTipo] = useState<TipoEstrutura>(dep?.tipo ?? tipoInicial);
  const este = nomeTipo(tipo).toLowerCase();
  const [descricao, setDescricao] = useState(dep?.descricao ?? '');
  const [cargos, setCargos] = useState<Record<Cargo, string>>({
    coordenador: dep?.coordenador_id ? String(dep.coordenador_id) : '',
    auxiliar: dep?.auxiliar_id ? String(dep.auxiliar_id) : '',
    assistente: dep?.assistente_id ? String(dep.assistente_id) : '',
  });
  // Só quem serve aqui pode ter um cargo
  const servos = useAsync(() => (dep ? api.get<Servo[]>(`/api/departamentos/${dep.id}/servos`) : Promise.resolve({ ok: true as const, data: [] as Servo[] })), [dep?.id]);
  const [error, setError] = useState('');
  const [erros, setErros] = useState<Record<string, string>>({});
  // Quem já tem cargo continua na lista, mesmo que a lista de servos ainda não o traga
  const opcoes = (campo: Cargo): Servo[] => {
    const lista = servos.data ?? [];
    const id = dep?.[`${campo}_id`];
    return id && !lista.some((s) => s.id === id) ? [{ id, nome: dep?.[campo] ?? '', telemovel: null, email: null }, ...lista] : lista;
  };
  return (
    <Dialog
      open
      title={dep ? `Editar ${este}` : 'Novo departamento, ministério ou órgão'}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button
            onClick={async () => {
              const body = {
                nome,
                tipo,
                descricao,
                coordenador_id: Number(cargos.coordenador) || null,
                auxiliar_id: Number(cargos.auxiliar) || null,
                assistente_id: Number(cargos.assistente) || null,
              };
              const r = dep ? await api.put(`/api/departamentos/${dep.id}`, body) : await api.post('/api/departamentos', body);
              if (r.ok) return onSaved();
              const detalhes = (r.error as { details?: unknown }).details;
              if (detalhes && typeof detalhes === 'object') {
                setErros(detalhes as Record<string, string>);
                setError('');
              } else setError(errorMessage(r.error));
            }}
          >
            Guardar
          </Button>
        </>
      }
    >
      <Alert>{error}</Alert>
      <div className="form">
        <div className="field">
          <label htmlFor="d-tipo">Tipo</label>
          <select id="d-tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoEstrutura)}>
            {TIPOS_ESTRUTURA.map((t) => <option key={t.value} value={t.value}>{t.um}</option>)}
          </select>
        </div>
        <div className="field"><label htmlFor="d-nome">Nome</label><input id="d-nome" value={nome} onChange={(e) => setNome(e.target.value)} /></div>
        <div className="field"><label htmlFor="d-desc">{tipo === 'ORGAO' ? 'Função' : 'Descrição'}</label><textarea id="d-desc" rows={3} value={descricao} onChange={(e) => setDescricao(e.target.value)} /></div>
        <fieldset className="fieldset">
          <legend>Cargos (opcionais)</legend>
          {!dep ? (
            <p className="muted small">Os cargos escolhem-se entre quem serve aqui. Crie primeiro o {este} e valide quem lá serve; depois edite-o para escolher os cargos.</p>
          ) : servos.loading ? <Loading /> : servos.error ? <ErrorState message={servos.errorText} onRetry={servos.reload} /> : (
            <>
              {!opcoes('coordenador').length && <p className="muted small">Ainda ninguém serve neste {este}. Os cargos escolhem-se entre quem lá serve.</p>}
              <div className="form__row form__row--3">
                {CARGOS.map(({ campo, nome: label }) => (
                  <div key={campo} className={`field ${erros[`${campo}_id`] ? 'field--error' : ''}`}>
                    <label htmlFor={`d-${campo}`}>{label}</label>
                    <select
                      id={`d-${campo}`}
                      value={cargos[campo]}
                      disabled={!opcoes(campo).length}
                      aria-invalid={!!erros[`${campo}_id`]}
                      onChange={(e) => { setCargos({ ...cargos, [campo]: e.target.value }); setErros({ ...erros, [`${campo}_id`]: '' }); }}
                    >
                      <option value="">Ninguém</option>
                      {opcoes(campo).map((s) => (
                        <option key={s.id} value={s.id} disabled={CARGOS.some((c) => c.campo !== campo && cargos[c.campo] === String(s.id))}>
                          {[s.nome, s.telemovel ?? s.email].filter(Boolean).join(' · ')}
                        </option>
                      ))}
                    </select>
                    {erros[`${campo}_id`] && <span className="field__error">{erros[`${campo}_id`]}</span>}
                  </div>
                ))}
              </div>
            </>
          )}
        </fieldset>
      </div>
    </Dialog>
  );
}
