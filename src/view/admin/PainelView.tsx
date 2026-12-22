import api from '@/api';
import ActivityList from '@/components/ActivityList';
import Avatar from '@/components/Avatar';
import DateTile from '@/components/DateTile';
import { Badge, Empty, ErrorState, Loading, type Tone } from '@/components/Feedback';
import Icon, { type IconName } from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import Vagas from '@/components/Vagas';
import { useAsync } from '@/hooks/use-async';
import type { Postagem } from '@/model/postagem';
import type { Registo } from '@/model/auditoria';
import type { Paginated } from '@/model/church';
import { MENSAGEM_TIPO, type Mensagem, remetente } from '@/model/mensagem';
import type { Evento } from '@/model/evento';
import { formatDateTime, formatDay, formatTime } from '@/utils/format';
import { useAppInfo } from '@/zustand/app-info';
import { Link } from 'react-router-dom';

interface Painel {
  totais: { membros: number; com_conta: number; pedidos_servico: number; pedidos_eliminacao: number; mensagens_novas: number; multimedia: number };
  proximos_eventos: Evento[];
}

/** pending: total que pede trabalho; âmbar quando há algo por tratar, verde quando está em dia. */
function Stat({ to, icon, tone = 'info', pending, value, label }: { to: string; icon: IconName; tone?: Tone; pending?: boolean; value: number; label: string }) {
  return (
    <Link to={to} className={`stat tone--${pending ? (value ? 'warning' : 'success') : tone} ${pending && value ? 'stat--alert' : ''}`}>
      <span className="stat__top">
        <span className="stat__icon"><Icon name={icon} /></span>
        {pending && <span className="stat__note">{value ? 'Por tratar' : 'Em dia'}</span>}
      </span>
      <span className="stat__value">{value}</span>
      <span className="stat__label">{label}</span>
    </Link>
  );
}

export default function PainelView() {
  const user = useAppInfo((s) => s.user);
  const { data, loading, errorText, reload } = useAsync(() => api.get<Painel>('/api/admin/painel'), []);
  const mensagens = useAsync(() => api.get<Paginated<Mensagem>>('/api/mensagens', { estado: 'NOVA', limit: 7 }), []);
  const postagens = useAsync(() => api.get<Paginated<Postagem>>('/api/postagens', { limit: 5 }), []);
  const actividades = useAsync(() => api.get<Paginated<Registo>>('/api/admin/auditoria', { limit: 10 }), []);
  if (loading && !data) return <Loading />;
  if (!data) return <ErrorState message={errorText} onRetry={reload} />;
  const t = data.totais;
  const hoje = new Date().toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return (
    <>
      <PageHeader title={`Olá, ${user?.nome.split(' ')[0] ?? ''}`} subtitle={`${hoje[0].toUpperCase()}${hoje.slice(1)}`} />
      <div className="stats">
        <Stat to="/membros" icon="users" tone="info" value={t.membros} label="Membros activos" />
        <Stat to="/membros?conta=com" icon="user" tone="violet" value={t.com_conta} label="Com conta" />
        <Stat to="/multimedia" icon="play" tone="success" value={t.multimedia} label="Conteúdos publicados" />
        <Stat to="/servico?estado=PENDENTE" icon="heart" pending value={t.pedidos_servico} label="Pedidos de serviço" />
        <Stat to="/mensagens?estado=NOVA" icon="message" pending value={t.mensagens_novas} label="Mensagens novas" />
        <Stat to="/eliminacoes" icon="userX" pending value={t.pedidos_eliminacao} label="Pedidos de eliminação" />
      </div>
      <div className="grid grid--2">
        <section className="card">
          <div className="section__header">
            <h2>Próximos eventos</h2>
            <Link to="/eventos">Ver todos</Link>
          </div>
          {data.proximos_eventos.length ? (
            <ul className="activity">
              {data.proximos_eventos.map((e) => (
                <li key={e.id}>
                  <DateTile value={e.inicio} />
                  <div className="activity__text">
                    <Link to={`/eventos/${e.id}/inscritos`} className="strong-link">{e.titulo}</Link>
                    <div className="muted small">{formatTime(e.inicio)}{e.local ? ` · ${e.local}` : ''}</div>
                  </div>
                  <Vagas ocupadas={e.ocupadas} vagas={e.vagas} />
                </li>
              ))}
            </ul>
          ) : <Empty title="Não há eventos publicados." icon="calendar" />}
        </section>
        <section className="card">
          <div className="section__header">
            <h2>Últimas postagens</h2>
            <Link to="/gerir-postagens">Ver todas</Link>
          </div>
          {postagens.data ? (
            postagens.data.data.length ? (
              <ul className="activity">
                {postagens.data.data.map((a) => (
                  <li key={a.id}>
                    <span className="stat__icon tone--violet"><Icon name="image" /></span>
                    <div className="activity__text">
                      <Link to={`/gerir-postagens/${a.id}`} className="strong-link">{a.titulo}</Link>
                      <div className="muted small">{formatDay(a.publicado_em)}{a.total_fotos ? ` · ${a.total_fotos} foto(s)` : ''}</div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <Empty title="Não há postagens publicadas." icon="image" />
          ) : postagens.error ? <ErrorState message={postagens.errorText} onRetry={postagens.reload} /> : <Loading />}
        </section>
      </div>
      <section className="card">
        <div className="section__header">
          <h2>Mensagens</h2>
          <Link to="/mensagens">Ver todas</Link>
        </div>
        {mensagens.data ? (
          mensagens.data.data.length ? (
            <ul className="activity">
              {mensagens.data.data.map((m) => (
                <li key={m.id}>
                  <Avatar name={m.tipo === 'SITE' ? m.contacto_nome ?? '?' : m.autor ?? '?'} photo={m.autor_foto} size={32} />
                  <div className="activity__text">
                    <strong>{remetente(m)}</strong>{' '}
                    <Badge tag tone={MENSAGEM_TIPO[m.tipo].tone}>{MENSAGEM_TIPO[m.tipo].label}</Badge>
                    <p className="mensagem__preview">{m.assunto ? `${m.assunto}: ${m.texto}` : m.texto}</p>
                  </div>
                  <time dateTime={m.criado_em}>{formatDateTime(m.criado_em)}</time>
                </li>
              ))}
            </ul>
          ) : <Empty title="Não há mensagens novas." icon="message" />
        ) : mensagens.error ? <ErrorState message={mensagens.errorText} onRetry={mensagens.reload} /> : <Loading />}
      </section>
      <section className="card">
        <div className="section__header">
          <h2>Últimas actividades</h2>
          <Link to="/auditoria">Ver todas</Link>
        </div>
        {actividades.data ? (
          actividades.data.data.length ? <ActivityList registos={actividades.data.data} /> : <p className="muted">Ainda não há actividades.</p>
        ) : actividades.error ? <ErrorState message={actividades.errorText} onRetry={actividades.reload} /> : <Loading />}
      </section>
    </>
  );
}
