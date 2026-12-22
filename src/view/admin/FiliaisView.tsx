import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Button from '@/components/Button';
import Dialog from '@/components/Dialog';
import { DataInput, erroData } from '@/components/Field';
import { Alert, Badge, ErrorState, Loading } from '@/components/Feedback';
import PageHeader from '@/components/PageHeader';
import { useAsync } from '@/hooks/use-async';
import { useReferenceData } from '@/hooks/use-reference-data';
import type { Filial } from '@/model/church';
import { type InputHTMLAttributes, useState } from 'react';
import { formatDay, todayInput } from '@/utils/format';
import { Link } from 'react-router-dom';

export default function FiliaisView() {
  const list = useAsync(() => api.get<Filial[]>('/api/filiais', { todas: 1 }), []);
  const reloadRef = useReferenceData((s) => s.load);
  const [editing, setEditing] = useState<Filial | 'new' | null>(null);
  const [transfer, setTransfer] = useState<Filial | null>(null);
  const [deleting, setDeleting] = useState<Filial | null>(null);
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const refresh = () => { void list.reload(); void reloadRef(true); };

  return (
    <>
      <PageHeader title="Filiais" subtitle="A Sede existe sempre e não pode ser desactivada nem eliminada." actions={<Button onClick={() => setEditing('new')}>Nova filial</Button>} />
      {message && <Alert kind={message.kind}>{message.text}</Alert>}
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : (
        <div className="table-wrap card">
          <table className="table">
            <thead><tr><th>Nome</th><th>Cidade</th><th>Fundação</th><th>Responsável</th><th className="num">Membros</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {list.data?.map((f) => (
                <tr key={f.id}>
                  <td>{f.nome} {f.e_sede && <Badge tag tone="violet">Sede</Badge>}</td>
                  <td>{f.cidade ?? '—'}</td>
                  <td>{f.data_fundacao ? formatDay(f.data_fundacao) : '—'}</td>
                  <td>{f.responsavel ?? '—'}{f.contacto ? ` · ${f.contacto}` : ''}</td>
                  <td className="num">{f.membros}</td>
                  <td>{f.estado === 'ATIVA' ? <Badge tone="success">Activa</Badge> : <Badge>Inactiva</Badge>}</td>
                  <td className="row-actions">
                    <Button variant="light" onClick={() => setEditing(f)}>Editar</Button>
                    {(f.pessoas ?? 0) > 0 && <Button variant="ghost" onClick={() => setTransfer(f)}>Transferir membros</Button>}
                    {!f.e_sede && (
                      <Button
                        variant="ghost"
                        onClick={async () => {
                          const r = await api.patch(`/api/filiais/${f.id}/estado`, { estado: f.estado === 'ATIVA' ? 'INATIVA' : 'ATIVA' });
                          setMessage(r.ok ? null : { kind: 'error', text: errorMessage(r.error) });
                          refresh();
                        }}
                      >
                        {f.estado === 'ATIVA' ? 'Desactivar' : 'Activar'}
                      </Button>
                    )}
                    {!f.e_sede && <Button variant="ghost" className="btn--text-danger" onClick={() => setDeleting(f)} aria-label={`Eliminar ${f.nome}`}>Eliminar</Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <FilialDialog filial={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />}
      {deleting && (
        <DeleteDialog
          filial={deleting}
          destinos={(list.data ?? []).filter((f) => f.id !== deleting.id && f.estado === 'ATIVA')}
          onClose={() => setDeleting(null)}
          onDone={(text) => { setDeleting(null); setMessage({ kind: 'success', text }); refresh(); }}
        />
      )}
      {transfer && (
        <TransferDialog
          origem={transfer}
          filiais={(list.data ?? []).filter((f) => f.id !== transfer.id && f.estado === 'ATIVA')}
          onClose={() => setTransfer(null)}
          onDone={(n) => { setTransfer(null); setMessage({ kind: 'success', text: `${n} pessoa(s) transferida(s).` }); refresh(); }}
        />
      )}
    </>
  );
}

function FilialDialog({ filial, onClose, onSaved }: { filial: Filial | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ nome: filial?.nome ?? '', cidade: filial?.cidade ?? '', morada: filial?.morada ?? '', responsavel: filial?.responsavel ?? '', contacto: filial?.contacto ?? '', data_fundacao: filial?.data_fundacao?.slice(0, 10) ?? '' });
  const [error, setError] = useState('');
  const field = (key: keyof typeof form, label: string, extra: InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field"><label htmlFor={`f-${key}`}>{label}</label><input id={`f-${key}`} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...extra} /></div>
  );
  return (
    <Dialog
      open
      title={filial ? 'Editar filial' : 'Nova filial'}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button
            onClick={async () => {
              const erro = erroData(form.data_fundacao, false, undefined, todayInput());
              if (erro) return setError(`Data de fundação: ${erro.charAt(0).toLowerCase()}${erro.slice(1)}`);
              const body = { ...form, data_fundacao: form.data_fundacao || null };
              const r = filial ? await api.put(`/api/filiais/${filial.id}`, body) : await api.post('/api/filiais', body);
              if (r.ok) onSaved();
              else setError(errorMessage(r.error));
            }}
          >
            Guardar
          </Button>
        </>
      }
    >
      <Alert>{error}</Alert>
      <div className="form">
        <div className="form__row">{field('nome', 'Nome')}<div className="field"><label htmlFor="f-data_fundacao">Data de fundação (opcional)</label><DataInput id="f-data_fundacao" value={form.data_fundacao} max={todayInput()} onChange={(v) => setForm({ ...form, data_fundacao: v })} /></div></div>
        <div className="form__row">{field('cidade', 'Cidade')}{field('morada', 'Morada')}</div>
        <div className="form__row">{field('responsavel', 'Responsável')}{field('contacto', 'Contacto')}</div>
      </div>
    </Dialog>
  );
}

function TransferDialog({ origem, filiais, onClose, onDone }: { origem: Filial; filiais: Filial[]; onClose: () => void; onDone: (n: number) => void }) {
  const [destino, setDestino] = useState('');
  const [error, setError] = useState('');
  return (
    <Dialog
      open
      title={`Transferir membros de ${origem.nome}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button
            disabled={!destino}
            onClick={async () => {
              const r = await api.post<{ transferidos: number }>(`/api/filiais/${origem.id}/transferir`, { destino_id: Number(destino) });
              if (r.ok) onDone(r.data.transferidos);
              else setError(errorMessage(r.error));
            }}
          >
            Transferir
          </Button>
        </>
      }
    >
      <Alert>{error}</Alert>
      <p>Todos os membros e tutelados de {origem.nome} ({origem.pessoas}) passam para a filial escolhida.</p>
      <div className="field">
        <label htmlFor="destino">Filial de destino</label>
        <select id="destino" value={destino} onChange={(e) => setDestino(e.target.value)}>
          <option value="">Escolher…</option>
          {filiais.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
        </select>
      </div>
    </Dialog>
  );
}

/** Sem pessoas, elimina logo; com pessoas, primeiro escolhe-se para onde são transferidas. */
function DeleteDialog({ filial, destinos, onClose, onDone }: { filial: Filial; destinos: Filial[]; onClose: () => void; onDone: (text: string) => void }) {
  const sede = destinos.find((f) => f.e_sede);
  const pessoas = filial.pessoas ?? 0;
  const [destino, setDestino] = useState(sede ? String(sede.id) : '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const nomeDestino = (pessoas > 0 ? destinos.find((f) => String(f.id) === destino) : sede)?.nome ?? 'Sede';
  const ligados = [filial.eventos ? `${filial.eventos} evento(s)` : '', filial.anuncios ? `${filial.anuncios} anúncio(s)` : '', filial.conteudos ? `${filial.conteudos} conteúdo(s) de multimédia` : ''].filter(Boolean).join(', ');

  return (
    <Dialog
      open
      title="Eliminar filial"
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Voltar</Button>
          <Button
            variant="danger"
            loading={busy}
            disabled={pessoas > 0 && !destino}
            onClick={async () => {
              setBusy(true);
              const r = await api.delete<{ transferidos: number; destino: string }>(`/api/filiais/${filial.id}`, pessoas > 0 ? { destino_id: Number(destino) } : {});
              setBusy(false);
              if (r.ok) onDone(`${filial.nome} foi eliminada.${r.data.transferidos ? ` ${r.data.transferidos} pessoa(s) transferida(s) para ${r.data.destino}.` : ''}`);
              else setError(errorMessage(r.error));
            }}
          >
            {pessoas > 0 ? 'Transferir e eliminar' : 'Eliminar filial'}
          </Button>
        </>
      }
    >
      <Alert>{error}</Alert>
      <p>Eliminar <strong>{filial.nome}</strong>? Esta acção não pode ser desfeita.</p>
      {pessoas > 0 && (
        <>
          <Alert kind="warning">Esta filial tem {pessoas} pessoa(s), contando tutelados e inactivos. Só pode ser eliminada depois de ficar vazia.</Alert>
          <div className="field">
            <label htmlFor="destino-eliminar">Transferir todas para</label>
            <select id="destino-eliminar" value={destino} onChange={(e) => setDestino(e.target.value)}>
              {destinos.map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}
            </select>
          </div>
          <p className="muted">Se preferir apagar pessoas em vez de as transferir, <Link to={`/membros?filial_id=${filial.id}`}>abra os membros desta filial</Link> e elimine-as uma a uma.</p>
        </>
      )}
      {ligados && <p className="muted">{ligados} desta filial passam para {nomeDestino}.</p>}
    </Dialog>
  );
}
