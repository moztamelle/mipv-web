import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Button from '@/components/Button';
import { Alert, Badge, Empty, ErrorState, Loading } from '@/components/Feedback';
import PageHeader from '@/components/PageHeader';
import Pagination from '@/components/Pagination';
import { useAsync } from '@/hooks/use-async';
import type { Paginated } from '@/model/church';
import { type Mensagem, MENSAGEM_TIPO, type MensagemTipo } from '@/model/mensagem';
import { formatDateTime } from '@/utils/format';
import { useState } from 'react';

/** O fiel escreve à administração (pode fazê-lo de forma anónima) e vê o que já enviou. */
export default function MensagensFielView() {
  const [page, setPage] = useState(1);
  const list = useAsync(() => api.get<Paginated<Mensagem>>('/api/mensagens/minhas', { page }), [page]);
  const [tipo, setTipo] = useState<MensagemTipo | ''>('');
  const [texto, setTexto] = useState('');
  const [anonima, setAnonima] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feito, setFeito] = useState('');
  const [error, setError] = useState('');

  const enviar = async () => {
    setError('');
    setFeito('');
    if (!tipo) return setError('Escolha o tipo de mensagem.');
    if (!texto.trim()) return setError('Escreva a mensagem.');
    setBusy(true);
    const r = await api.post('/api/mensagens', { tipo, texto, anonima });
    setBusy(false);
    if (!r.ok) return setError(errorMessage(r.error));
    setTexto('');
    setTipo('');
    setAnonima(false);
    setFeito(anonima ? 'Mensagem anónima enviada. A administração não vê quem a enviou.' : 'Mensagem enviada. A administração vai lê-la.');
    setPage(1);
    void list.reload();
  };

  return (
    <>
      <PageHeader title="Mensagens à administração" subtitle="Peça assistência, deixe uma sugestão ou reporte uma ocorrência." />
      <div className="mensagens-fiel">
        <section className="card form" aria-labelledby="nova-mensagem">
          <h2 id="nova-mensagem">Nova mensagem</h2>
          <Alert>{error}</Alert>
          <Alert kind="success">{feito}</Alert>
          <fieldset className="tipo-mensagem">
            <legend>Tipo de mensagem</legend>
            {(Object.keys(MENSAGEM_TIPO) as MensagemTipo[]).map((t) => (
              <label key={t} className={`tipo-mensagem__opcao tone--${MENSAGEM_TIPO[t].tone} ${tipo === t ? 'is-active' : ''}`}>
                <input type="radio" name="tipo" value={t} checked={tipo === t} onChange={() => setTipo(t)} /> {MENSAGEM_TIPO[t].label}
              </label>
            ))}
          </fieldset>
          <div className="field">
            <label htmlFor="m-texto">Mensagem</label>
            <textarea id="m-texto" rows={5} maxLength={2000} value={texto} onChange={(e) => setTexto(e.target.value)} />
            <span className="muted small">{texto.length}/2000</span>
          </div>
          <label className="check">
            <input type="checkbox" checked={anonima} onChange={(e) => setAnonima(e.target.checked)} />
            <span><strong>Enviar de forma anónima</strong><br /><span className="muted small">A administração não vê o seu nome nem o seu contacto, por isso não lhe pode responder. Só o(a) senhor(a) vê esta mensagem na sua lista.</span></span>
          </label>
          <Button loading={busy} onClick={() => void enviar()}>Enviar mensagem</Button>
        </section>
        <section aria-labelledby="minhas">
          <h2 id="minhas">As minhas mensagens</h2>
          {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : !list.data?.data.length ? (
            <div className="card"><Empty title="Ainda não enviou nenhuma mensagem." icon="message" /></div>
          ) : (
            <>
              <ul className="lista-mensagens">
                {list.data.data.map((m) => (
                  <li key={m.id} className="card">
                    <div className="lista-mensagens__topo">
                      <Badge tag tone={MENSAGEM_TIPO[m.tipo].tone}>{MENSAGEM_TIPO[m.tipo].label}</Badge>
                      {m.anonima && <Badge tag>Anónima</Badge>}
                      <Badge tone={m.estado === 'TRATADA' ? 'success' : 'warning'}>{m.estado === 'TRATADA' ? 'Tratada' : 'Enviada'}</Badge>
                    </div>
                    <p className="pre">{m.texto}</p>
                    <span className="muted small">{formatDateTime(m.criado_em)}{m.tratada_em ? ` · tratada em ${formatDateTime(m.tratada_em)}` : ''}</span>
                  </li>
                ))}
              </ul>
              <Pagination page={page} totalPages={list.data.pagination.totalPages} onChange={setPage} />
            </>
          )}
        </section>
      </div>
    </>
  );
}
