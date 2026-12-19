import api from '@/api';
import Icon from '@/components/Icon';
import { useAsync } from '@/hooks/use-async';
import type { Evento } from '@/model/evento';
import { formatDateTime } from '@/utils/format';
import { MOSTRAR_EXEMPLOS, SITE } from '@/utils/site-content';
import { Link, useParams } from 'react-router-dom';
import { eventoReal, eventosExemplo, useEventos } from './dados';
import { Convite, Cultos, EventoCard, PageHero, Titulo } from './partes';

export default function AgendaView() {
  const eventos = useEventos(12, 6);
  return (
    <>
      <PageHero eyebrow="Agenda" titulo="O que vem aí" texto="Conferências, retiros, vigílias e encontros para toda a família." imagem={SITE.eventos[0].imagem} />
      <section className="site__section">
        <div className="site__wrap">
          <Titulo titulo="Próximos eventos" texto="Para se inscrever, use a aplicação MIPV ou entre na sua conta." />
          {eventos.loading ? <p className="muted">A carregar…</p> : <div className="grid-3">{eventos.lista.map((e) => <EventoCard key={e.id} e={e} />)}</div>}
        </div>
      </section>
      <section className="site__section site__section--soft">
        <div className="site__wrap">
          <Titulo eyebrow="Todas as semanas" titulo="Cultos regulares" centro />
          <Cultos />
        </div>
      </section>
      <Convite />
    </>
  );
}

export function AgendaDetalheView() {
  const { id = '' } = useParams();
  const exemplo = id.startsWith('exemplo-') && MOSTRAR_EXEMPLOS ? eventosExemplo().find((e) => e.id === id) : undefined;
  const q = useAsync(() => (exemplo || id.startsWith('exemplo-') ? Promise.resolve({ ok: true as const, data: null }) : api.get<Evento>(`/api/eventos/${id}`)), [id]);
  const e = exemplo ?? (q.data ? eventoReal(q.data) : null);
  if (q.loading) return <div className="site__wrap site__section site__section--topo"><p className="muted">A carregar…</p></div>;
  if (!e) return <div className="site__wrap site__section site__section--topo"><h1>Evento não encontrado</h1><Link to="/agenda" className="btn btn--primary">Voltar à agenda</Link></div>;
  const ev = e.evento;
  return (
    <>
      <section className="site__section site__section--topo">
        <div className="site__wrap evento-pub__topo">
          <Link to="/agenda" className="evento-pub__voltar"><Icon name="arrowLeft" size={17} /> Agenda</Link>
          <h1 className="evento-pub__titulo">{e.titulo}</h1>
          <p className="evento-pub__data"><Icon name="calendar" size={18} /> {formatDateTime(e.inicio)}</p>
        </div>
        <div className="site__wrap evento-pub">
          <div>
            <img className="evento-pub__img" src={e.imagem} alt="" />
            <h2>Sobre o evento</h2>
            <p className="lead pre">{e.texto}</p>
          </div>
          <aside className="evento-pub__info">
            <ul>
              <li><Icon name="calendar" size={20} /><span><strong>Data</strong>{formatDateTime(e.inicio)}{ev?.fim ? ` até ${formatDateTime(ev.fim)}` : ''}</span></li>
              <li><Icon name="pin" size={20} /><span><strong>Local</strong>{e.local}</span></li>
              {ev?.departamento && <li><Icon name="grid" size={20} /><span><strong>Organização</strong>{ev.departamento}</span></li>}
              {ev?.vagas != null && <li><Icon name="users" size={20} /><span><strong>Vagas</strong>{ev.lotado ? 'Lotado' : `Restam ${ev.vagas_restantes} de ${ev.vagas}`}</span></li>}
              {ev?.responsavel_contacto && <li><Icon name="phone" size={20} /><span><strong>Contacto</strong>{ev.responsavel_contacto}</span></li>}
            </ul>
            <p className="muted small">Inscreva-se na aplicação MIPV ou entre na sua conta.</p>
            <Link to={ev ? `/eventos/${ev.id}` : '/entrar'} className="btn btn--accent btn--block">Quero participar</Link>
            <Link to="/agenda" className="btn btn--ghost btn--block">Voltar à agenda</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
