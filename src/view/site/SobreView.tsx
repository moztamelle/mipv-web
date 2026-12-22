import { initials } from '@/utils/format';
import { SITE } from '@/utils/site-content';
import { Convite, PageHero, Titulo, Versiculo } from './partes';

export default function SobreView() {
  const s = SITE.sobre;
  return (
    <>
      <PageHero eyebrow="Sobre nós" titulo="Uma família unida pela Palavra" texto="Conheça a nossa história, aquilo em que cremos e quem nos lidera." topo={SITE.topos.sobre} />
      <section className="site__section">
        <div className="site__wrap duplo">
          <div>
            <p className="site__eyebrow">A nossa história</p>
            <h2>De uma pequena sala a uma família em várias cidades</h2>
            {s.historia.texto.map((t) => <p key={t} className="lead">{t}</p>)}
          </div>
          <ol className="timeline">
            {s.marcos.map((m) => <li key={m.ano}><strong>{m.ano}</strong><span>{m.texto}</span></li>)}
          </ol>
        </div>
      </section>
      <section className="site__section site__section--soft">
        <div className="site__wrap">
          <Titulo eyebrow="Identidade" titulo="Missão, visão e valores" centro />
          <div className="grid-3">
            {s.pilares.map((p) => <article key={p.titulo} className={`pilar cor--${p.cor}`}><h3>{p.titulo}</h3><p>{p.texto}</p></article>)}
          </div>
        </div>
      </section>
      <section className="site__section">
        <div className="site__wrap">
          <Titulo eyebrow="Declaração de fé" titulo="Aquilo em que cremos" />
          <div className="crencas">
            {s.crencas.map((c, i) => <article key={c.titulo}><span>{String(i + 1).padStart(2, '0')}</span><h3>{c.titulo}</h3><p>{c.texto}</p></article>)}
          </div>
        </div>
      </section>
      <Versiculo />
      <section className="site__section">
        <div className="site__wrap">
          <Titulo eyebrow="Liderança" titulo="Liderança do Ministério" centro />
          <div className="lideres">
            {s.lideranca.map((l) => (
              <article key={l.nome} className={`cor--${l.cor}`}>
                <span className="lideres__foto">{initials(l.nome.replace(/^(Pr|Pra|Ev)\.\s*/, ''))}</span>
                <h3>{l.nome}</h3>
                <span className="lideres__cargo">{l.cargo}</span>
                <p>{l.texto}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <Convite />
    </>
  );
}
