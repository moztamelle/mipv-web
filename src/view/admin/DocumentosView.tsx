import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import { BASE_URL } from '@/api/setup';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import { Field, Select, TextArea } from '@/components/Field';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import Tabs from '@/components/Tabs';
import { useAsync } from '@/hooks/use-async';
import type { Paginated } from '@/model/church';
import { ACCAO, type AccaoDocumento, accoesDe, ACEITES, type Documento, FORMATO, type FormatoDocumento, formatSize, podeEditar, situacaoDe, TAMANHO_MAX, type TipoDocumento, VER } from '@/model/documento';
import { formatDateTime, formatDay, todayInput } from '@/utils/format';
import { useAppInfo } from '@/zustand/app-info';
import { confirmAction } from '@/zustand/confirm';
import { Formik } from 'formik';
import { useEffect, useState } from 'react';
import * as yup from 'yup';

type Aviso = { kind: 'success' | 'error'; text: string } | null;

/** Documentos do ministério: administradores e quem serve vêem e submetem. Só os administradores gerem os tipos, aceitam e descartam. Nada se apaga. */
export default function DocumentosView() {
  const admin = useAppInfo((s) => s.user?.papel === 'ADMIN');
  const [ver, setVer] = useState<'documentos' | 'tipos'>('documentos');
  const [novo, setNovo] = useState(false);
  const tipos = useAsync(() => api.get<TipoDocumento[]>('/api/documentos/tipos'), []);
  const semTipos = !!tipos.data && !tipos.data.length;

  return (
    <>
      <PageHeader
        title="Documentos"
        subtitle="Documentos do ministério, visíveis para os administradores e para quem serve."
        back={admin ? undefined : '/perfil'}
        actions={
          <Button disabled={ver === 'documentos' && !tipos.data?.length} onClick={() => setNovo(true)}>
            <Icon name="plus" size={18} /> {ver === 'tipos' ? 'Novo tipo' : 'Submeter documento'}
          </Button>
        }
      />
      {admin && (
        <Tabs label="Documentos" value={ver} onChange={(v) => { setVer(v); setNovo(false); }} items={[{ value: 'documentos', label: 'Documentos' }, { value: 'tipos', label: 'Tipos de documento' }]} />
      )}
      {tipos.error && <ErrorState message={tipos.errorText} onRetry={tipos.reload} />}
      {ver === 'tipos' ? (
        <Tipos tipos={tipos.data} novo={novo} onClose={() => setNovo(false)} reload={() => void tipos.reload()} />
      ) : (
        <>
          {semTipos && (
            <Alert kind="info">
              {admin ? 'Para submeter documentos, crie primeiro um tipo em “Tipos de documento”.' : 'Ainda não há tipos de documento. Peça a um administrador que os crie para poder submeter.'}
            </Alert>
          )}
          <Lista admin={admin} tipos={tipos.data ?? []} novo={novo} onClose={() => setNovo(false)} onMudou={() => void tipos.reload()} />
        </>
      )}
    </>
  );
}

function Lista({ admin, tipos, novo, onClose, onMudou }: { admin: boolean; tipos: TipoDocumento[]; novo: boolean; onClose: () => void; onMudou: () => void }) {
  const eu = useAppInfo((s) => s.user);
  const [texto, setTexto] = useState('');
  const [q, setQ] = useState('');
  const [tipo, setTipo] = useState('');
  const [formato, setFormato] = useState('');
  const [ver, setVer] = useState('');
  const [page, setPage] = useState(1);
  const [aberto, setAberto] = useState<Documento | null>(null);
  const [editar, setEditar] = useState<Documento | null>(null);
  const [aviso, setAviso] = useState<Aviso>(null);
  const list = useAsync(() => api.get<Paginated<Documento>>('/api/documentos', { q: q || undefined, tipo_id: tipo || undefined, formato: formato || undefined, ver: ver || undefined, page }), [q, tipo, formato, ver, page]);
  useEffect(() => {
    const timer = setTimeout(() => { setQ(texto.trim()); setPage(1); }, 350);
    return () => clearTimeout(timer);
  }, [texto]);

  const abrir = async (d: Documento, baixar = false) => {
    setAviso(null);
    // O separador abre já no clique: depois da resposta, o navegador bloqueava-o
    const janela = !baixar ? window.open('', '_blank') : null;
    if (janela) janela.opener = null;
    const r = await api.get<{ url: string; ver: string }>(`/api/documentos/${d.id}/ligacao`);
    if (!r.ok) {
      janela?.close();
      return setAviso({ kind: 'error', text: errorMessage(r.error) });
    }
    // O navegador já mostra PDF e imagens; o Word e o Excel passam pela página que os mostra
    const caminho = d.formato === 'PDF' || d.formato === 'IMAGEM' ? r.data.url : r.data.ver;
    if (janela) janela.location.href = `${BASE_URL}${caminho}`;
    else window.location.assign(`${BASE_URL}${r.data.url}&baixar=1`);
  };

  const mudar = async (d: Documento, accao: AccaoDocumento) => {
    const a = ACCAO[accao];
    if (!(await confirmAction({ title: a.pergunta, message: <><strong>{d.nome}</strong>. {a.texto}</>, confirmLabel: a.label, danger: accao === 'DESCARTAR' }))) return;
    const r = await api.patch<Documento>(`/api/documentos/${d.id}/estado`, { accao });
    setAviso(r.ok ? { kind: 'success', text: `${a.feito}.` } : { kind: 'error', text: errorMessage(r.error) });
    if (r.ok) setAberto(r.data);
    // Pode ter sido o último desta página: recua uma (a mudança de página já recarrega a lista)
    if (r.ok && list.data?.data.length === 1 && page > 1) setPage(page - 1);
    else void list.reload();
  };

  const filtrado = !!(q || tipo || formato || ver);
  return (
    <>
      <div className="card filters">
        <input type="search" className="filters__search" aria-label="Pesquisar documentos" placeholder="Nome, descrição, notas ou quem submeteu" value={texto} onChange={(e) => setTexto(e.target.value)} />
        <select aria-label="Tipo de documento" value={tipo} onChange={(e) => { setTipo(e.target.value); setPage(1); }}>
          <option value="">Todos os tipos</option>
          {tipos.map((t) => <option key={t.id} value={t.id}>{t.nome} ({t.total})</option>)}
        </select>
        <select aria-label="Estado" value={ver} onChange={(e) => { setVer(e.target.value); setPage(1); }}>
          {VER.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <select aria-label="Formato" value={formato} onChange={(e) => { setFormato(e.target.value); setPage(1); }}>
          <option value="">Todos os formatos</option>
          {(Object.keys(FORMATO) as FormatoDocumento[]).map((f) => <option key={f} value={f}>{FORMATO[f].label}</option>)}
        </select>
      </div>
      {aviso && !aberto && <Alert kind={aviso.kind}>{aviso.text}</Alert>}
      {list.loading && !list.data ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : list.data?.data.length ? (
        <>
          <ul className="docs">
            {list.data.data.map((d) => (
              <Cartao key={d.id} doc={d} onDetalhes={() => { setAviso(null); setAberto(d); }} onVer={() => void abrir(d)} />
            ))}
          </ul>
          <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={setPage} />
        </>
      ) : (
        <Empty icon="file" title={filtrado ? 'Nenhum documento corresponde à pesquisa.' : 'Ainda não há documentos.'} />
      )}
      {aberto && (
        <Detalhe
          doc={aberto}
          aviso={aviso}
          meu={aberto.submetido_por === eu?.id && !admin}
          accoes={admin ? accoesDe(aberto) : []}
          onClose={() => setAberto(null)}
          onAbrir={(baixar) => void abrir(aberto, baixar)}
          onEditar={podeEditar(aberto, eu) ? () => { setEditar(aberto); setAberto(null); setAviso(null); } : undefined}
          onMudar={(a) => void mudar(aberto, a)}
        />
      )}
      {(novo || editar) && (
        <Formulario
          doc={editar}
          tipos={tipos}
          onClose={() => { setEditar(null); onClose(); }}
          onSaved={() => {
            setAviso({ kind: 'success', text: editar ? 'As alterações foram guardadas.' : 'Documento submetido. Fica pendente até um administrador o aceitar.' });
            setEditar(null);
            onClose();
            if (!editar && page !== 1) setPage(1);
            else void list.reload();
            onMudou();
          }}
        />
      )}
    </>
  );
}

/** Folha com o canto dobrado, na cor do formato. */
const Folha = ({ formato }: { formato: FormatoDocumento }) => (
  <span className={`doc-folha tone--${FORMATO[formato].tone}`}>
    <Icon name={formato === 'IMAGEM' ? 'image' : 'file'} size={22} />
    {FORMATO[formato].label}
  </span>
);

const Quem = ({ doc: d, size }: { doc: Documento; size: number }) => {
  const nome = d.submetido_por_nome ?? 'Pessoa eliminada';
  return <span className="doc-quem"><Avatar name={nome} photo={d.submetido_por_foto} size={size} /> <span>{nome}</span></span>;
};

function Cartao({ doc: d, onDetalhes, onVer }: { doc: Documento; onDetalhes: () => void; onVer: () => void }) {
  const s = situacaoDe(d);
  return (
    <li className="doc-card">
      <div className="doc-card__topo">
        <Folha formato={d.formato} />
        <div className="doc-card__texto">
          <h2 title={d.nome}>{d.nome}</h2>
          <span className="muted small">{d.tipo}</span>
          <Badge tone={s.tone}>{s.label}</Badge>
        </div>
      </div>
      <dl className="doc-card__datas">
        <div><dt>Expediente</dt><dd>{formatDay(d.data_expediente)}</dd></div>
        <div><dt>Submetido</dt><dd>{formatDay(d.submetido_em)}</dd></div>
        <div><dt>Tamanho</dt><dd>{formatSize(d.tamanho)}</dd></div>
      </dl>
      <Quem doc={d} size={28} />
      <div className="doc-card__botoes">
        <Button variant="ghost" onClick={onDetalhes} aria-label={`Detalhes de ${d.nome}`}>Detalhes</Button>
        <Button variant="light" onClick={onVer} aria-label={`Ver documento ${d.nome}`}><Icon name="eye" size={18} /> Ver documento</Button>
      </div>
    </li>
  );
}

function Detalhe({ doc: d, aviso, meu, accoes, onClose, onAbrir, onEditar, onMudar }: {
  doc: Documento;
  aviso: Aviso;
  meu: boolean;
  accoes: AccaoDocumento[];
  onClose: () => void;
  onAbrir: (baixar: boolean) => void;
  onEditar?: () => void;
  onMudar: (accao: AccaoDocumento) => void;
}) {
  const s = situacaoDe(d);
  return (
    <Dialog
      open
      className="dialog--doc"
      title="Detalhes do documento"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={() => onAbrir(true)}><Icon name="download" size={18} /> Descarregar</Button>
          <Button onClick={() => onAbrir(false)}><Icon name="eye" size={18} /> Ver documento</Button>
        </>
      }
    >
      {aviso && <Alert kind={aviso.kind}>{aviso.text}</Alert>}
      <div className={`doc-capa tone--${FORMATO[d.formato].tone}`}>
        <Folha formato={d.formato} />
        <div className="doc-capa__texto">
          <h3>{d.nome}</h3>
          <span className="small">{d.tipo}</span>
          <Badge tone={s.tone}>{s.label}</Badge>
        </div>
      </div>
      {meu && d.estado === 'ATIVO' && d.situacao === 'ACEITE' && <Alert kind="info">Este documento já foi aceite. Para o alterar, fale com a administração, que o pode deixar pendente.</Alert>}
      <section className="doc-bloco"><h4>Descrição</h4><p className="pre">{d.descricao}</p></section>
      <dl className="doc-factos">
        <div><dt>Data do expediente</dt><dd>{formatDay(d.data_expediente)}</dd></div>
        <div><dt>Data de submissão</dt><dd>{formatDateTime(d.submetido_em)}</dd></div>
        <div><dt>Submetido por</dt><dd><Quem doc={d} size={26} /></dd></div>
        <div><dt>Ficheiro</dt><dd>{d.ficheiro_nome} <span className="muted small">({formatSize(d.tamanho)})</span></dd></div>
      </dl>
      {d.notas && <section className="doc-bloco doc-bloco--notas"><h4>Notas</h4><p className="pre">{d.notas}</p></section>}
      {(onEditar || accoes.length > 0) && (
        <div className="doc-gestao">
          <h4>{accoes.length ? 'Gerir documento' : 'O seu documento'}</h4>
          <div>
            {accoes.map((a) => (
              <Button key={a} variant={a === 'ACEITAR' ? 'success' : 'ghost'} className={a === 'DESCARTAR' ? 'btn--text-danger' : ''} onClick={() => onMudar(a)}>{ACCAO[a].label}</Button>
            ))}
            {onEditar && <Button variant="ghost" onClick={onEditar}>Editar</Button>}
          </div>
        </div>
      )}
    </Dialog>
  );
}

const schema = yup.object({
  nome: yup.string().trim().required('Indique o nome do documento.').max(200, 'O nome pode ter no máximo 200 caracteres.'),
  tipo_id: yup.string().required('Escolha o tipo de documento.'),
  descricao: yup.string().trim().required('Indique a descrição.').max(2000, 'A descrição pode ter no máximo 2000 caracteres.'),
  data_expediente: yup.string().required('Indique a data do expediente.').test('passado', 'A data do expediente não pode ser no futuro.', (v) => !v || !/^\d{4}-/.test(v) || v <= todayInput()),
  notas: yup.string().max(2000, 'As notas podem ter no máximo 2000 caracteres.'),
});

function Formulario({ doc, tipos, onClose, onSaved }: { doc: Documento | null; tipos: TipoDocumento[]; onClose: () => void; onSaved: () => void }) {
  const [ficheiro, setFicheiro] = useState<File | null>(null);
  const [erroFicheiro, setErroFicheiro] = useState('');
  const [error, setError] = useState('');
  const escolher = (f: File | null) => {
    // As imagens não têm limite aqui: são reduzidas a 500 KB no envio
    const erro = !f ? '' : !f.type.startsWith('image/') && f.size > TAMANHO_MAX ? 'O ficheiro pode ter no máximo 20 MB.' : !ACEITES.split(',').some((e) => f.name.toLowerCase().endsWith(e)) ? 'O ficheiro tem de ser uma imagem, PDF, Word ou Excel.' : '';
    setErroFicheiro(erro);
    setFicheiro(erro ? null : f);
  };
  return (
    <Formik
      initialValues={{ nome: doc?.nome ?? '', tipo_id: doc ? String(doc.tipo_id) : '', descricao: doc?.descricao ?? '', data_expediente: doc?.data_expediente ?? '', notas: doc?.notas ?? '' }}
      validationSchema={schema}
      onSubmit={async (values, { setErrors }) => {
        setError('');
        if (!doc && !ficheiro) return setErroFicheiro('Escolha o ficheiro.');
        const r = await api.form(doc ? 'put' : 'post', doc ? `/api/documentos/${doc.id}` : '/api/documentos', values, ficheiro);
        if (r.ok) return onSaved();
        const detalhes = (r.error as { details?: unknown }).details;
        if (detalhes && typeof detalhes === 'object') {
          setErrors(detalhes as Record<string, string>);
          setErroFicheiro((detalhes as Record<string, string>).ficheiro ?? '');
        } else setError(errorMessage(r.error));
      }}
    >
      {({ submitForm, isSubmitting }) => (
        <Dialog
          open
          title={doc ? 'Editar documento' : 'Submeter documento'}
          onClose={onClose}
          footer={
            <>
              <Button variant="ghost" onClick={onClose}>Cancelar</Button>
              <Button loading={isSubmitting} onClick={() => { if (!doc && !ficheiro && !erroFicheiro) setErroFicheiro('Escolha o ficheiro.'); void submitForm(); }}>{doc ? 'Guardar' : 'Submeter'}</Button>
            </>
          }
        >
          <Alert>{error}</Alert>
          <div className="form">
            <div className={`field ${erroFicheiro ? 'field--error' : ''}`}>
              <label htmlFor="doc-ficheiro">{doc ? 'Trocar o ficheiro (opcional)' : 'Ficheiro'}</label>
              <input id="doc-ficheiro" type="file" accept={ACEITES} aria-invalid={!!erroFicheiro} onChange={(e) => escolher(e.target.files?.[0] ?? null)} />
              {erroFicheiro ? <span className="field__error" role="alert">{erroFicheiro}</span> : <span className="field__hint">{doc && !ficheiro ? `Actual: ${doc.ficheiro_nome}. ` : ''}Imagem, PDF, Word ou Excel. PDF, Word e Excel até 20 MB.</span>}
            </div>
            <Field name="nome" label="Nome" maxLength={200} />
            <div className="form__row">
              <Select name="tipo_id" label="Tipo de documento" placeholder="Escolher…" options={tipos.map((t) => ({ value: t.id, label: t.nome }))} />
              <Field name="data_expediente" label="Data do expediente" type="date" max={todayInput()} />
            </div>
            <TextArea name="descricao" label="Descrição" rows={3} maxLength={2000} />
            <TextArea name="notas" label="Notas (opcional)" rows={2} maxLength={2000} />
            {!doc && <p className="muted small">A data de submissão e o seu nome ficam registados automaticamente.</p>}
          </div>
        </Dialog>
      )}
    </Formik>
  );
}

function Tipos({ tipos, novo, onClose, reload }: { tipos: TipoDocumento[] | null; novo: boolean; onClose: () => void; reload: () => void }) {
  const [editar, setEditar] = useState<TipoDocumento | null>(null);
  return (
    <>
      <p className="muted">Servem para organizar os documentos, por exemplo: Acta, Carta, Relatório.</p>
      {!tipos ? <Loading /> : tipos.length ? (
        <ul className="card catalog">
          {tipos.map((t) => (
            <li key={t.id} className="catalog__item tone--info">
              <span className="catalog__icon"><Icon name="file" size={21} /></span>
              <div className="catalog__main">
                <span className="catalog__name"><strong>{t.nome}</strong></span>
                <span className="muted small">{t.total === 1 ? '1 documento' : `${t.total} documentos`}</span>
              </div>
              <div className="row-actions">
                <Button variant="light" onClick={() => setEditar(t)} aria-label={`Editar ${t.nome}`}>Editar</Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty icon="file" title="Ainda não há tipos de documento." />
      )}
      {(novo || editar) && <TipoDialog tipo={editar} onClose={() => { setEditar(null); onClose(); }} onSaved={() => { setEditar(null); onClose(); reload(); }} />}
    </>
  );
}

function TipoDialog({ tipo, onClose, onSaved }: { tipo: TipoDocumento | null; onClose: () => void; onSaved: () => void }) {
  const [nome, setNome] = useState(tipo?.nome ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const guardar = async () => {
    if (!nome.trim()) return setError('Indique o nome do tipo de documento.');
    setBusy(true);
    const r = tipo ? await api.put(`/api/documentos/tipos/${tipo.id}`, { nome }) : await api.post('/api/documentos/tipos', { nome });
    setBusy(false);
    if (r.ok) onSaved();
    else setError(errorMessage(r.error));
  };
  return (
    <Dialog open title={tipo ? 'Editar tipo de documento' : 'Novo tipo de documento'} onClose={onClose} footer={<><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button loading={busy} onClick={() => void guardar()}>Guardar</Button></>}>
      <Alert>{error}</Alert>
      <div className="field">
        <label htmlFor="td-nome">Nome</label>
        <input id="td-nome" value={nome} maxLength={100} placeholder="Ex.: Acta, Carta, Relatório" onChange={(e) => setNome(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void guardar(); }} />
      </div>
    </Dialog>
  );
}
