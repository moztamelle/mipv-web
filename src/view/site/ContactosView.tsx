import Icon from '@/components/Icon';
import { formatDay } from '@/utils/format';
import { SITE } from '@/utils/site-content';
import { useFiliais } from './dados';
import { PageHero, Titulo } from './partes';

export default function ContactosView() {
  const c = SITE.contactos;
  const filiais = useFiliais();
  return (
    <>
      <PageHero eyebrow="Contactos" titulo="Fale connosco" texto="Estamos aqui para ajudar, orar consigo e recebê-lo(a) na nossa família." imagem={SITE.visite.imagem} />
      <section className="site__section">
        <div className="site__wrap contactos">
          <div className="contactos__cards">
            <a className="contacto cor--violet" href={`tel:${c.telefone.replace(/\s/g, '')}`}><Icon name="phone" size={24} /><span><strong>Telefone</strong>{c.telefone}</span></a>
            <a className="contacto cor--green" href={`https://wa.me/${c.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"><Icon name="message" size={24} /><span><strong>WhatsApp</strong>{c.whatsapp}</span></a>
            <a className="contacto cor--coral" href={`mailto:${c.email}`}><Icon name="mail" size={24} /><span><strong>Email</strong>{c.email}</span></a>
            <div className="contacto cor--teal"><Icon name="pin" size={24} /><span><strong>Morada</strong>{c.morada}</span></div>
          </div>
          <div className="contactos__mapa">
            <img src={c.mapa} alt="Mapa com a localização da Sede" />
            <div className="horario">
              <h3>Horário da secretaria</h3>
              <ul>{c.horario.map((h) => <li key={h.dia}><span>{h.dia}</span><strong>{h.hora}</strong></li>)}</ul>
            </div>
          </div>
        </div>
      </section>
      <section className="site__section site__section--soft">
        <div className="site__wrap">
          <Titulo eyebrow="Onde estamos" titulo="As nossas igrejas" />
          <div className="grid-3">
            {filiais.lista.map((f) => (
              <article key={f.id} className="filial">
                <div className="filial__topo"><Icon name="building" size={22} /><h3>{f.nome}</h3>{f.sede && f.nome.trim().toLowerCase() !== 'sede' && <span className="filial__sede">Sede</span>}</div>
                {f.morada && <p><Icon name="pin" size={16} /> {f.morada}</p>}
                {f.contacto && <p><Icon name="phone" size={16} /> {f.contacto}</p>}
                {f.horario && <p><Icon name="clock" size={16} /> Culto: {f.horario}</p>}
                {f.fundacao && <p className="muted small">Fundada em {formatDay(f.fundacao)}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="site__section">
        <div className="site__wrap faq">
          <Titulo eyebrow="Dúvidas" titulo="Perguntas frequentes" />
          {SITE.perguntas.map((p) => <details key={p.p}><summary>{p.p}</summary><p>{p.r}</p></details>)}
        </div>
      </section>
    </>
  );
}
