import { SITE } from '@/utils/site-content';
import { Convite, Galeria, PageHero, Titulo } from './partes';

export default function GaleriaView() {
  return (
    <>
      <PageHero eyebrow="Galeria" titulo="Momentos da nossa família" texto="Cultos, conferências, acções sociais e encontros que marcaram a nossa caminhada." topo={SITE.topos.galeria} />
      <section className="site__section">
        <div className="site__wrap">
          <Titulo titulo="Fotografias" texto="Toque numa imagem para a ver maior." />
          <Galeria />
        </div>
      </section>
      <Convite />
    </>
  );
}
