import Icon from '@/components/Icon';
import { SITE } from '@/utils/site-content';
import { useAppInfo } from '@/zustand/app-info';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { type PregacaoSite, useEventos, usePostagens, usePregacoes } from './dados';
import { AppBanner, Convite, Cultos, EventoCard, PostagemCard, PregacaoCard, PregacaoDialog, Titulo, Versiculo } from './partes';

export default function InicioView() {
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % SITE.slides.length), 6500);
    return () => clearInterval(t);
  }, []);
  const isLogged = useAppInfo((s) => s.isLogged);
  // A agenda só aparece a quem tem sessão
  const eventos = useEventos(3, isLogged);
  const pregacoes = usePregacoes({ limit: 3 });
  const postagens = usePostagens(3);
  const [aberta, setAberta] = useState<PregacaoSite | null>(null);

  return (
    <>
      <section className="hero" aria-roledescription="carrossel">
        {SITE.slides.map((s, i) => (
          <div key={s.imagem} className={`hero__slide ${i === slide ? 'is-active' : ''}`} style={{ backgroundImage: `url(${s.imagem})`, backgroundPosition: s.posicao }} aria-hidden={i !== slide} />
        ))}
        <div className="hero__veu" />
        <div className="site__wrap hero__inner">
          <p className="site__eyebrow">Ministério Internacional Palavra de Vida</p>
          <h1 key={slide} className="hero__titulo">{SITE.slides[slide].titulo}</h1>
          <p className="hero__texto">{SITE.slides[slide].texto}</p>
          <div className="hero__cta">
            <Link to="/contactos" className="btn btn--accent">Planeie a sua visita</Link>
            <Link to="/pregacoes" className="btn btn--on-dark"><Icon name="play" size={18} /> Ver pregações</Link>
          </div>
          <div className="hero__dots" role="tablist" aria-label="Destaques">
            {SITE.slides.map((s, i) => <button key={s.imagem} type="button" role="tab" aria-selected={i === slide} aria-label={s.titulo} onClick={() => setSlide(i)} />)}
          </div>
        </div>
      </section>

      <div className="site__wrap">
        <ul className="info-bar">
          <li className="cor--violet"><Icon name="clock" size={22} /><span><strong>Domingo, {SITE.cultos[0].hora}</strong>{SITE.cultos[0].nome}</span></li>
          <li className="cor--teal"><Icon name="pin" size={22} /><span><strong>Onde estamos</strong>{SITE.contactos.morada}</span></li>
          <li className="cor--coral"><Icon name="phone" size={22} /><span><strong>Fale connosco</strong>{SITE.contactos.telefone}</span></li>
        </ul>
      </div>

      <section className="site__section">
        <div className="site__wrap">
          <div className="boas-vindas">
            <h2>{SITE.boasVindas.titulo}</h2>
            {SITE.boasVindas.texto.map((t) => <p key={t} className="lead">{t}</p>)}
            <p className="assinatura">— {SITE.boasVindas.assinatura}</p>
            <Link to="/sobre" className="btn btn--primary">Conheça o ministério</Link>
          </div>
        </div>
      </section>

      {postagens.lista.length > 0 && (
        <section className="site__section site__section--colada">
          <div className="site__wrap">
            <Titulo eyebrow="Postagens" titulo="A vida da igreja" accao={<Link to="/postagens" className="link-seta">Ver todas <Icon name="arrowRight" size={16} /></Link>} />
            <div className="grid-3">{postagens.lista.map((p, i) => <PostagemCard key={p.id} p={p} i={i} />)}</div>
          </div>
        </section>
      )}

      <section className="site__section site__section--soft">
        <div className="site__wrap">
          <Titulo eyebrow="Todas as semanas" titulo="Os nossos cultos" texto="Todos são bem-vindos. Venha como está." centro />
          <Cultos />
        </div>
      </section>

      {isLogged && <section className="site__section">
        <div className="site__wrap">
          <Titulo eyebrow="Agenda" titulo="Próximos eventos" accao={<Link to="/agenda" className="link-seta">Ver a agenda <Icon name="arrowRight" size={16} /></Link>} />
          {eventos.loading ? <p className="muted">A carregar…</p> : !eventos.lista.length ? <p className="muted">Não há eventos marcados de momento.</p> : <div className="grid-3">{eventos.lista.map((e) => <EventoCard key={e.id} e={e} />)}</div>}
        </div>
      </section>}

      <Versiculo />

      <section className="site__section">
        <div className="site__wrap">
          <Titulo eyebrow="Pregações" titulo="Mensagens recentes" accao={<Link to="/pregacoes" className="link-seta">Ver todas <Icon name="arrowRight" size={16} /></Link>} />
          {pregacoes.loading ? <p className="muted">A carregar…</p> : !pregacoes.lista.length ? <p className="muted">Ainda não há pregações publicadas.</p> : <div className="grid-3">{pregacoes.lista.map((p) => <PregacaoCard key={p.id} p={p} onOpen={setAberta} />)}</div>}
        </div>
      </section>

      <AppBanner />
      <Convite />
      {aberta && <PregacaoDialog p={aberta} onClose={() => setAberta(null)} />}
    </>
  );
}
