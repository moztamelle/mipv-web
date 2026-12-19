import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Avatar from '@/components/Avatar';
import Button from '@/components/Button';
import { Alert, Badge, ErrorState, Loading } from '@/components/Feedback';
import PageHeader from '@/components/PageHeader';
import PersonOption, { contactText } from '@/components/PersonOption';
import { useAsync } from '@/hooks/use-async';
import type { Paginated } from '@/model/church';
import type { Pessoa } from '@/model/user';
import { formatDateTime } from '@/utils/format';
import { useAppInfo } from '@/zustand/app-info';
import { confirmAction } from '@/zustand/confirm';
import { useEffect, useState } from 'react';

interface Admin { id: number; nome: string; foto: string | null; login: string; ultimo_acesso: string | null; notificar_inscricoes: boolean; /** Não pode ser retirado. */ unico: boolean }

export default function AdministradoresView() {
  const me = useAppInfo((s) => s.user);
  const list = useAsync(() => api.get<Admin[]>('/api/admin/administradores'), []);
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [q, setQ] = useState('');
  const [results, setResults] = useState<Pessoa[]>([]);

  useEffect(() => {
    if (q.trim().length < 2) return setResults([]);
    const t = setTimeout(async () => {
      const r = await api.get<Paginated<Pessoa>>('/api/membros', { q, conta: 'com', limit: 8 });
      if (r.ok) setResults(r.data.data);
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const add = async (p: Pessoa) => {
    const ok = await confirmAction({
      title: 'Adicionar administrador',
      message: (
        <>
          Tornar <strong>{p.nome}</strong> ({contactText(p)}) administrador? Passa a poder gerir tudo neste site: membros, eventos, conteúdos e outros administradores.
        </>
      ),
      confirmLabel: 'Adicionar administrador',
    });
    if (!ok) return;
    const r = await api.post('/api/admin/administradores', { pessoa_id: p.id });
    setMessage(r.ok ? { kind: 'success', text: `${p.nome} é agora administrador.` } : { kind: 'error', text: errorMessage(r.error) });
    setQ('');
    void list.reload();
  };

  const mine = list.data?.find((a) => a.id === me?.id);

  return (
    <>
      <PageHeader title="Administradores" subtitle="Todos os administradores têm as mesmas permissões. Tem de existir sempre pelo menos um: o único não pode ser retirado." />
      {message && <Alert kind={message.kind}>{message.text}</Alert>}
      {list.loading ? <Loading /> : list.error ? <ErrorState message={list.errorText} onRetry={list.reload} /> : (
        <ul className="list">
          {list.data?.map((a) => (
            <li key={a.id} className="card list__item">
              <Avatar name={a.nome} photo={a.foto} size={40} />
              <div className="list__main">
                <strong>{a.nome}{a.id === me?.id ? ' (eu)' : ''}</strong>
                <span className="muted">{a.login} · último acesso {a.ultimo_acesso ? formatDateTime(a.ultimo_acesso) : 'nunca'}</span>
              </div>
              {a.unico ? (
                <Badge tag>Único administrador</Badge>
              ) : (
                <Button
                  variant="ghost"
                  onClick={async () => {
                    const ok = await confirmAction({
                      title: 'Retirar administrador',
                      message: a.id === me?.id ? 'Deixa de ser administrador e perde o acesso a este site.' : `${a.nome} deixa de ser administrador e perde o acesso a este site. A conta de fiel mantém-se.`,
                      confirmLabel: 'Retirar',
                      danger: true,
                    });
                    if (!ok) return;
                    const r = await api.delete(`/api/admin/administradores/${a.id}`);
                    setMessage(r.ok ? null : { kind: 'error', text: errorMessage(r.error) });
                    void list.reload();
                  }}
                >
                  Retirar
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}

      {mine && (
        <section className="card section">
          <h2>As minhas preferências</h2>
          <label className="field--check">
            <input
              type="checkbox"
              checked={mine.notificar_inscricoes}
              onChange={async (e) => {
                await api.patch('/api/admin/preferencias', { notificar_inscricoes: e.target.checked });
                void list.reload();
              }}
            />{' '}
            Receber uma notificação a cada nova inscrição nos eventos
          </label>
        </section>
      )}

      <section className="card section">
        <h2>Adicionar administrador</h2>
        <p className="muted">Só membros com conta activa.</p>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Procurar membro com conta" aria-label="Procurar membro" />
        <ul className="pick-list">
          {results.filter((p) => !list.data?.some((a) => a.id === p.id)).map((p) => (
            <PersonOption key={p.id} pessoa={p} onClick={() => void add(p)} />
          ))}
        </ul>
      </section>
    </>
  );
}
