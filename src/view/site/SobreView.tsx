import { initials } from '@/utils/format';
import { SITE } from '@/utils/site-content';
import { Convite, PageHero, Titulo, Versiculo } from './partes';

export default function SobreView() {
  const s = SITE.sobre;
  return (
    <>
      <PageHero eyebrow="Sobre nós" titulo="Transformar vidas através da Palavra de Deus" texto="Conheça a visão, a missão, os valores e a liderança do Ministério Internacional Palavra de Vida." />
      <section className="site__section">
        <div className="site__wrap">
          <Titulo eyebrow="Identidade" titulo="Visão e missão" centro />
          <div className="identidade">
            <article className="pilar cor--violet">
              <h3>A nossa visão</h3>
              <ul>{s.visao.map((v) => <li key={v}>{v}</li>)}</ul>
            </article>
            <article className="pilar cor--teal">
              <h3>A nossa missão</h3>
              <p>{s.missao}</p>
            </article>
          </div>
        </div>
      </section>
      <section className="site__section site__section--soft">
        <div className="site__wrap">
          <Titulo eyebrow="Valores" titulo="Aquilo que vivemos" texto={s.valoresIntro} centro />
          <div className="crencas">
            {s.valores.map((v, i) => (
              <article key={v.nome}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <h3>{v.nome}</h3>
                {v.texto && <p>{v.texto}</p>}
                <cite className="valor__ref">{v.ref}</cite>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="site__section">
        <div className="site__wrap">
          <Titulo eyebrow="Princípios" titulo="Os nossos princípios" centro />
          <ol className="principios">{s.principios.map((p) => <li key={p}>{p}</li>)}</ol>
        </div>
      </section>
      <Versiculo />
      <section className="site__section">
        <div className="site__wrap">
          <Titulo eyebrow="Liderança" titulo="Liderança Pastoral do MIPV" centro />
          <div className="lideres">
            {s.lideranca.map((l) => (
              <article key={l.nome} className={`cor--${l.cor}`}>
                {l.foto
                  ? <img className="lideres__foto" src={l.foto} alt={`Fotografia de ${l.nome}`} loading="lazy" width={132} height={132} />
                  : <span className="lideres__foto">{initials(l.nome.replace(/^(Ap|Pr|Pra|Ev)\.\s*/, '').replace(/,.*$/, ''))}</span>}
                <h3>{l.nome}</h3>
                <span className="lideres__cargo">{l.cargo}</span>
              </article>
            ))}
          </div>
        </div>
      </section>
      <Convite />
    </>
  );
}
