import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import Tabs from '@/components/Tabs';
import { useAsync } from '@/hooks/use-async';
import { useReferenceData } from '@/hooks/use-reference-data';
import type { Serie, TipoCulto } from '@/model/multimedia';
import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';

const publicadas = (total: number) =>
  total === 0 ? 'Sem mensagens publicadas' : total === 1 ? '1 mensagem publicada' : `${total} mensagens publicadas`;

export default function ConfiguracoesView() {
  const [params, setParams] = useSearchParams();
  const ver = params.get('ver') === 'series' ? 'series' : 'tipos';
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader
        title="Configurações"
        subtitle="Opções usadas para organizar a multimédia."
        actions={<Button onClick={() => setCreating(true)}><Icon name="plus" size={18} /> {ver === 'tipos' ? 'Novo tipo de culto' : 'Nova série'}</Button>}
      />
      <Tabs
        label="Configurações"
        value={ver}
        onChange={(v) => setParams(v === 'series' ? { ver: v } : {}, { replace: true })}
        items={[{ value: 'tipos', label: 'Tipos de culto' }, { value: 'series', label: 'Séries de mensagens' }]}
      />
      {ver === 'tipos' ? (
        <TiposCulto creating={creating} onCreated={() => setCreating(false)} />
      ) : (
        <Series creating={creating} onCreated={() => setCreating(false)} />
      )}
    </>
  );
}

interface SectionProps {
  creating: boolean;
  onCreated: () => void;
}

function TiposCulto({ creating, onCreated }: SectionProps) {
  const list = useAsync(() => api.get<TipoCulto[]>('/api/multimedia/tipos-culto', { todos: 1 }), []);
  const reloadRef = useReferenceData((s) => s.load);
  const [editing, setEditing] = useState<TipoCulto | null>(null);
  const [message, setMessage] = useState('');
  const refresh = () => { void list.reload(); void reloadRef(true); };
  const close = () => { setEditing(null); onCreated(); };

  const toggle = async (t: TipoCulto) => {
    const r = await api.put(`/api/multimedia/tipos-culto/${t.id}`, { nome: t.nome, estado: t.estado === 'ATIVO' ? 'INATIVO' : 'ATIVO' });
    setMessage(r.ok ? '' : errorMessage(r.error));
    refresh();
  };

  return (
    <>
      <p className="muted">Dizem em que culto a mensagem foi pregada. Um tipo inactivo deixa de aparecer nas escolhas, mas mantém-se nas mensagens que já o usam.</p>
      <Alert>{message}</Alert>
      {list.loading && !list.data ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : list.data?.length ? (
        <ul className="card catalog">
          {list.data.map((t) => (
            <li key={t.id} className={`catalog__item tone--${t.estado === 'ATIVO' ? 'info' : 'neutral is-off'}`}>
              <span className="catalog__icon"><Icon name="calendar" size={21} /></span>
              <div className="catalog__main">
                <span className="catalog__name"><strong>{t.nome}</strong>{t.estado === 'INATIVO' && <Badge>Inactivo</Badge>}</span>
                <span className="muted small">{publicadas(t.total)}</span>
              </div>
              <div className="row-actions">
                <Button variant="light" onClick={() => setEditing(t)} aria-label={`Editar ${t.nome}`}>Editar</Button>
                <Button variant="ghost" onClick={() => toggle(t)} aria-label={`${t.estado === 'ATIVO' ? 'Desactivar' : 'Activar'} ${t.nome}`}>{t.estado === 'ATIVO' ? 'Desactivar' : 'Activar'}</Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty icon="calendar" title="Ainda não há tipos de culto." />
      )}
      {(creating || editing) && (
        <ItemDialog
          title={editing ? 'Editar tipo de culto' : 'Novo tipo de culto'}
          placeholder="Ex.: Culto de domingo"
          maxLength={100}
          nome={editing?.nome}
          onClose={close}
          onSave={({ nome }) => editing
            ? api.put(`/api/multimedia/tipos-culto/${editing.id}`, { nome, estado: editing.estado })
            : api.post('/api/multimedia/tipos-culto', { nome })}
          onSaved={() => { close(); setMessage(''); refresh(); }}
        />
      )}
    </>
  );
}

function Series({ creating, onCreated }: SectionProps) {
  const list = useAsync(() => api.get<Serie[]>('/api/multimedia/series'), []);
  const [editing, setEditing] = useState<Serie | null>(null);
  const close = () => { setEditing(null); onCreated(); };

  return (
    <>
      <p className="muted">Juntam mensagens do mesmo tema, pregadas em vários cultos. A série escolhe-se ao publicar a mensagem, em Multimédia.</p>
      {list.loading && !list.data ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : list.data?.length ? (
        <ul className="card catalog">
          {list.data.map((s) => (
            <li key={s.id} className="catalog__item tone--violet">
              <span className="catalog__icon"><Icon name="grid" size={21} /></span>
              <div className="catalog__main">
                <span className="catalog__name"><strong>{s.nome}</strong></span>
                {s.descricao && <span>{s.descricao}</span>}
                <span className="muted small">{publicadas(s.total)}</span>
              </div>
              <div className="row-actions">
                <Button variant="light" onClick={() => setEditing(s)} aria-label={`Editar ${s.nome}`}>Editar</Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty icon="grid" title="Ainda não há séries de mensagens." />
      )}
      {(creating || editing) && (
        <ItemDialog
          title={editing ? 'Editar série' : 'Nova série'}
          placeholder="Ex.: Fé que move montanhas"
          maxLength={150}
          nome={editing?.nome}
          descricao={editing?.descricao ?? ''}
          onClose={close}
          onSave={(values) => {
            const body = { ...values, imagem: editing?.imagem ?? null };
            return editing ? api.put(`/api/multimedia/series/${editing.id}`, body) : api.post('/api/multimedia/series', body);
          }}
          onSaved={() => { close(); void list.reload(); }}
        />
      )}
    </>
  );
}

interface ItemDialogProps {
  title: string;
  placeholder: string;
  maxLength: number;
  nome?: string;
  /** Sem valor, o formulário só pede o nome. */
  descricao?: string;
  onClose: () => void;
  onSave: (values: { nome: string; descricao: string }) => ReturnType<typeof api.post>;
  onSaved: () => void;
}

function ItemDialog({ title, placeholder, maxLength, onClose, onSave, onSaved, ...initial }: ItemDialogProps) {
  const [nome, setNome] = useState(initial.nome ?? '');
  const [descricao, setDescricao] = useState(initial.descricao ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return setError('Indique o nome.');
    setBusy(true);
    const r = await onSave({ nome: nome.trim(), descricao: descricao.trim() });
    setBusy(false);
    if (r.ok) onSaved();
    else setError(errorMessage(r.error));
  };

  return (
    <Dialog
      open
      title={title}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form="item-form" loading={busy}>Guardar</Button>
        </>
      }
    >
      <Alert>{error}</Alert>
      <form id="item-form" className="form" noValidate onSubmit={submit}>
        <div className="field"><label htmlFor="i-nome">Nome</label><input id="i-nome" autoFocus maxLength={maxLength} placeholder={placeholder} value={nome} onChange={(e) => setNome(e.target.value)} /></div>
        {initial.descricao !== undefined && (
          <div className="field"><label htmlFor="i-desc">Descrição (opcional)</label><textarea id="i-desc" rows={3} value={descricao} onChange={(e) => setDescricao(e.target.value)} /></div>
        )}
      </form>
    </Dialog>
  );
}
