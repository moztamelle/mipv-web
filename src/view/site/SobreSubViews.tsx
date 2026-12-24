import api from '@/api';
import Icon from '@/components/Icon';
import { useAsync } from '@/hooks/use-async';
import { SITE } from '@/utils/site-content';
import { Convite, Lideres, PageHero, Titulo } from './partes';

interface DepartamentoSite { id: number; nome: string; descricao: string | null; servos: number }

const CORES = ['violet', 'teal', 'coral', 'sky', 'rose', 'gold', 'green'];

/** Sobre Nós → Departamentos: os departamentos activos, registados na administração. */
export function DepartamentosSiteView() {
  const q = useAsync(() => api.get<DepartamentoSite[]>('/api/departamentos'), []);
  const lista = q.data ?? [];
  return (
    <>
      <PageHero eyebrow="Sobre Nós" titulo="Departamentos" texto="As áreas onde servimos a Deus e uns aos outros no Ministério Internacional Palavra de Vida." />
      <section className="site__section">
        <div className="site__wrap">
          <Titulo titulo="Os Nossos Departamentos" centro />
          {q.loading && <p className="muted centro">A carregar…</p>}
          {q.error && <p className="muted centro">Não foi possível carregar os departamentos.</p>}
          {!q.loading && !q.error && !lista.length && <p className="muted centro">Ainda não há departamentos.</p>}
          <div className="departamentos-site">
            {lista.map((d, i) => (
              <article key={d.id} className={`cor--${CORES[i % CORES.length]}`}>
                <span className="departamentos-site__icone"><Icon name="users" size={22} /></span>
                <h3>{d.nome}</h3>
                {d.descricao && <p>{d.descricao}</p>}
              </article>
            ))}
          </div>
        </div>
      </section>
      <Convite />
    </>
  );
}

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

/** Página do submenu ainda sem conteúdo: aguarda o texto da igreja. */
function EmBreve({ titulo }: { titulo: string }) {
  return (
    <>
      <PageHero eyebrow="Sobre Nós" titulo={titulo} texto="Ministério Internacional Palavra de Vida." />
      <section className="site__section">
        <div className="site__wrap em-breve-site">
          <span><Icon name="clock" size={28} /></span>
          <h2>Em breve</h2>
          <p className="muted">Estamos a preparar esta página.</p>
        </div>
      </section>
      <Convite />
    </>
  );
}

export const OrgaosSiteView = () => <EmBreve titulo="Órgãos" />;
export const MinisteriosSiteView = () => <EmBreve titulo="Ministérios" />;
