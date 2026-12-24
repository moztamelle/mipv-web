import api from '@/api';
import Icon, { type IconName } from '@/components/Icon';
import { useAsync } from '@/hooks/use-async';
import type { TipoEstrutura } from '@/model/church';
import { initials } from '@/utils/format';
import { SITE } from '@/utils/site-content';
import { Convite, Lideres, PageHero, Titulo } from './partes';

interface EstruturaSite {
  id: number;
  nome: string;
  descricao: string | null;
  tipo: TipoEstrutura;
  coordenador: string | null;
  auxiliar: string | null;
  assistente: string | null;
}

const CORES = ['violet', 'teal', 'coral', 'sky', 'rose', 'gold', 'green'];
/** Um só ícone por tipo: equipa (departamentos), coração (ministérios), edifício (órgãos). */
const ICONE: Record<TipoEstrutura, IconName> = { DEPARTAMENTO: 'users', MINISTERIO: 'heart', ORGAO: 'building' };
const CARGOS_SITE = [
  { campo: 'coordenador', nome: 'Coordenador' },
  { campo: 'auxiliar', nome: 'Auxiliar' },
  { campo: 'assistente', nome: 'Observador' },
] as const;

/** Departamentos, ministérios ou órgãos activos, registados na administração. */
function useEstruturas(tipo: TipoEstrutura) {
  const q = useAsync(() => api.get<EstruturaSite[]>('/api/departamentos', { tipo }), [tipo]);
  return { ...q, lista: q.data ?? [] };
}

/** Estados comuns: a carregar, erro, ou ainda sem nada registado. */
function Estado({ q, vazio }: { q: { loading: boolean; error: unknown; lista: unknown[] }; vazio: string }) {
  if (q.loading) return <p className="muted centro">A carregar…</p>;
  if (q.error) return <p className="muted centro">Não foi possível carregar. Tente mais tarde.</p>;
  if (!q.lista.length) return (
    <div className="em-breve-site">
      <span><Icon name="clock" size={28} /></span>
      <h3>Em breve</h3>
      <p className="muted">{vazio}</p>
    </div>
  );
  return null;
}

/** Um cartão por linha, a toda a largura: nome, descrição (ou função) e, por baixo, os líderes. */
function ListaEstruturas({ lista, tipo }: { lista: EstruturaSite[]; tipo: TipoEstrutura }) {
  return (
    <div className="estruturas">
      {lista.map((d, i) => {
        const lideres = CARGOS_SITE.filter(({ campo }) => d[campo]);
        return (
          <article key={d.id} className={`cor--${CORES[i % CORES.length]}`}>
            <span className="estruturas__icone"><Icon name={ICONE[tipo]} size={26} /></span>
            <div className="estruturas__corpo">
              <h3>{d.nome}</h3>
              {d.descricao && (tipo === 'ORGAO' ? <p><strong className="estruturas__rotulo">Função</strong> {d.descricao}</p> : <p>{d.descricao}</p>)}
              {lideres.length > 0 && (
                <ul className="estruturas__lideres" aria-label={`Liderança de ${d.nome}`}>
                  {lideres.map(({ campo, nome }) => (
                    <li key={campo}>
                      <span className="estruturas__avatar" aria-hidden="true">{initials(d[campo] ?? '')}</span>
                      <span><strong>{d[campo]}</strong><small>{nome}</small></span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

/** Página de um tipo: topo, título, lista e convite. */
function PaginaEstrutura({ tipo, titulo, heroTexto, eyebrow, tituloLista, texto, vazio }: { tipo: TipoEstrutura; titulo: string; heroTexto: string; eyebrow: string; tituloLista: string; texto: string; vazio: string }) {
  const q = useEstruturas(tipo);
  return (
    <>
      <PageHero eyebrow="Sobre Nós" titulo={titulo} texto={heroTexto} />
      <section className="site__section sobre-sub">
        <div className="site__wrap">
          <Titulo eyebrow={eyebrow} titulo={tituloLista} texto={texto} centro />
          <Estado q={q} vazio={vazio} />
          <ListaEstruturas lista={q.lista} tipo={tipo} />
        </div>
      </section>
      <Convite />
    </>
  );
}

/** Sobre Nós → Departamentos. */
export const DepartamentosSiteView = () => (
  <PaginaEstrutura tipo="DEPARTAMENTO" titulo="Departamentos" heroTexto="As áreas onde servimos a Deus e uns aos outros no Ministério Internacional Palavra de Vida."
    eyebrow="Servir" tituloLista="Os Nossos Departamentos" texto="Cada departamento é uma forma de servir a Deus e à igreja com os dons que Ele nos deu. Há lugar para si." vazio="Estamos a preparar a lista dos departamentos." />
);

/** Sobre Nós → Ministérios. */
export const MinisteriosSiteView = () => (
  <PaginaEstrutura tipo="MINISTERIO" titulo="Ministérios" heroTexto="Os ministérios através dos quais o MIPV leva a Palavra de Deus a cada pessoa."
    eyebrow="Ministérios" tituloLista="Os Nossos Ministérios" texto="Cada ministério cuida de uma parte da obra de Deus no Ministério Internacional Palavra de Vida." vazio="Estamos a preparar a lista dos ministérios." />
);

/** Sobre Nós → Órgãos: a descrição é a função de cada órgão. */
export const OrgaosSiteView = () => (
  <PaginaEstrutura tipo="ORGAO" titulo="Órgãos" heroTexto="Como o Ministério Internacional Palavra de Vida está organizado."
    eyebrow="Organização" tituloLista="Os Nossos Órgãos" texto="Os órgãos que dirigem, acompanham e cuidam do Ministério Internacional Palavra de Vida." vazio="Estamos a preparar a lista dos órgãos." />
);

/** Sobre Nós → Liderança: Direcção Executiva, Direcção Executiva Alargada e pastores, ministros e anciãos. */
export function LiderancaSiteView() {
  const s = SITE.sobre;
  return (
    <>
      <PageHero eyebrow="Sobre Nós" titulo="Liderança" texto="Quem lidera e serve o Ministério Internacional Palavra de Vida." />
      <section className="site__section">
        <div className="site__wrap">
          <Titulo eyebrow="Liderança" titulo="Direcção Executiva" centro />
          <Lideres lista={s.direccao} />
        </div>
      </section>
      <section className="site__section site__section--soft">
        <div className="site__wrap">
          <Titulo eyebrow="Liderança" titulo="Direcção Executiva Alargada" centro />
          <Lideres lista={s.direccaoAlargada} />
        </div>
      </section>
      {s.pastores.length > 0 && (
        <section className="site__section">
          <div className="site__wrap">
            <Titulo eyebrow="Liderança" titulo="Pastores, Ministros e Anciãos" centro />
            <Lideres lista={s.pastores} />
          </div>
        </section>
      )}
      <Convite />
    </>
  );
}
