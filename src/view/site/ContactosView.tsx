import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import Icon from '@/components/Icon';
import { SITE } from '@/utils/site-content';
import { type FormEvent, useState } from 'react';
import { PageHero, Titulo } from './partes';

export default function ContactosView() {
  const c = SITE.contactos;
  return (
    <>
      <PageHero eyebrow="Contactos" titulo="Fale connosco" texto="Estamos aqui para ajudar, orar consigo e recebê-lo(a) na nossa família." topo={SITE.topos.contactos} />
      <section className="site__section">
        <div className="site__wrap">
          <div className="contactos__cards contactos__cards--grelha">
            <a className="contacto cor--violet" href={`tel:${c.telefone.replace(/\s/g, '')}`}><Icon name="phone" size={24} /><span><strong>Telefone</strong>{c.telefone}</span></a>
            <a className="contacto cor--green" href={`https://wa.me/${c.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"><Icon name="message" size={24} /><span><strong>WhatsApp</strong>{c.whatsapp}</span></a>
            <a className="contacto cor--coral" href={`mailto:${c.email}`}><Icon name="mail" size={24} /><span><strong>Email</strong>{c.email}</span></a>
            <a className="contacto cor--teal" href={c.localizacao.link} target="_blank" rel="noreferrer"><Icon name="pin" size={24} /><span><strong>Morada</strong>{c.morada}</span></a>
          </div>
          <div className="localizacao">
            <iframe src={c.localizacao.mapa} title="Mapa com a localização da sede" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            <div className="localizacao__info">
              <span className="localizacao__icone"><Icon name="pin" size={22} /></span>
              <div>
                <strong>Sede</strong>
                <p>{c.morada}</p>
              </div>
              <a className="btn btn--accent" href={c.localizacao.link} target="_blank" rel="noreferrer">Abrir no Google Maps</a>
            </div>
          </div>
        </div>
      </section>
      <section className="site__section site__section--soft">
        <div className="site__wrap">
          <Titulo eyebrow="Escreva-nos" titulo="Envie-nos uma mensagem" texto="Não precisa de conta. A mensagem chega à administração do ministério." centro />
          <FormularioContacto />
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

const VAZIO = { nome: '', assunto: '', mensagem: '', site: '' };

/** Formulário de contacto para quem não tem conta: vai para as mensagens da administração. */
function FormularioContacto() {
  const [v, setV] = useState(VAZIO);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erro, setErro] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [aEnviar, setAEnviar] = useState(false);
  const campo = (k: keyof typeof VAZIO) => ({
    id: `contacto-${k}`,
    value: v[k],
    'aria-invalid': !!erros[k],
    'aria-describedby': erros[k] ? `contacto-${k}-erro` : undefined,
    onChange: (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value }),
  });
  const Erro = ({ k }: { k: string }) => (erros[k] ? <span id={`contacto-${k}-erro`} className="form-site__erro">{erros[k]}</span> : null);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const novos: Record<string, string> = {};
    if (!v.nome.trim()) novos.nome = 'Indique o seu nome.';
    if (!v.assunto.trim()) novos.assunto = 'Indique o assunto.';
    if (!v.mensagem.trim()) novos.mensagem = 'Escreva a mensagem.';
    setErros(novos);
    setErro('');
    if (Object.keys(novos).length) return;
    setAEnviar(true);
    const r = await api.post('/api/mensagens/site', v);
    setAEnviar(false);
    if (r.ok) {
      setEnviado(true);
      setV(VAZIO);
      return;
    }
    const d = r.error.details;
    if (d && typeof d === 'object') setErros(d as Record<string, string>);
    else setErro(errorMessage(r.error));
  };

  if (enviado) {
    return (
      <div className="form-site form-site--feito" role="status">
        <span className="form-site__ok"><Icon name="check" size={28} /></span>
        <h3>Mensagem enviada</h3>
        <p>Obrigado por nos escrever. A administração do ministério vai ler a sua mensagem.</p>
        <button type="button" className="btn btn--ghost" onClick={() => setEnviado(false)}>Enviar outra mensagem</button>
      </div>
    );
  }
  return (
    <form className="form-site" onSubmit={(e) => void enviar(e)} noValidate>
      {erro && <p className="form-site__falha" role="alert">{erro}</p>}
      <div className="form-site__linha">
        <label htmlFor="contacto-nome">Nome<input {...campo('nome')} maxLength={100} autoComplete="name" /><Erro k="nome" /></label>
        <label htmlFor="contacto-assunto">Assunto<input {...campo('assunto')} maxLength={150} /><Erro k="assunto" /></label>
      </div>
      <label htmlFor="contacto-mensagem">Mensagem<textarea {...campo('mensagem')} rows={6} maxLength={2000} /><Erro k="mensagem" /></label>
      {/* Escondido das pessoas: só um robô o preenche */}
      <div className="form-site__isco" aria-hidden="true">
        <label htmlFor="contacto-site">Não preencha<input {...campo('site')} tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div className="form-site__fim">
        <span className="muted small">{v.mensagem.length}/2000</span>
        <button type="submit" className="btn btn--primary" disabled={aEnviar}><Icon name="send" size={18} /> {aEnviar ? 'A enviar…' : 'Enviar mensagem'}</button>
      </div>
    </form>
  );
}
