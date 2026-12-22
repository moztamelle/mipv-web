import api from '@/api';
import { fileUrl } from '@/api/setup';
import { Alert, ErrorState, Loading } from '@/components/Feedback';
import Icon, { type IconName } from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import { useAsync } from '@/hooks/use-async';
import type { Evento } from '@/model/evento';
import { formatDateTime } from '@/utils/format';
import type { ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { estadoEvento } from './EventosFielView';

type Detalhe = Evento & { minha_inscricao: { estado: string; titular_participa: boolean; tutelados: { id: number; nome: string }[] } | null };

const Facto = ({ icon, children }: { icon: IconName; children: ReactNode }) => (
  <li><Icon name={icon} size={18} /> <span>{children}</span></li>
);

export default function EventoFielView() {
  const { id } = useParams();
  const query = useAsync(() => api.get<Detalhe>(`/api/eventos/${id}`), [id]);
  const e = query.data;
  if (query.loading) return <Loading />;
  if (!e) return <><PageHeader title="Evento" back="/eventos" /><ErrorState message={query.errorText} onRetry={query.reload} /></>;
  const m = e.minha_inscricao;
  const nomes = m?.tutelados.map((t) => t.nome).join(', ');

  return (
    <>
      <PageHeader title={e.titulo} subtitle={estadoEvento(e)} back="/eventos" />
      <div className="evento-fiel">
        {e.imagem && <img className="evento-fiel__cartaz" src={fileUrl(e.imagem)} alt={`Cartaz de ${e.titulo}`} />}
        <div className="card evento-fiel__info">
          {m?.estado === 'PARTICIPA' && (
            <Alert kind="success">
              {!m.titular_participa ? `Inscreveu os seus tutelados: ${nomes}.` : nomes ? `Está inscrito(a), com: ${nomes}.` : 'Está inscrito(a) neste evento.'}
            </Alert>
          )}
          {m?.estado === 'INTERESSADO' && <Alert kind="info">Marcou interesse neste evento.</Alert>}
          <ul className="factos">
            <Facto icon="calendar">{formatDateTime(e.inicio)}{e.fim ? ` até ${formatDateTime(e.fim)}` : ''}</Facto>
            <Facto icon="pin">{[e.local, e.filial].filter(Boolean).join(' · ')}</Facto>
            {e.departamento && <Facto icon="grid">Organizado por: {e.departamento}</Facto>}
            {e.vagas !== null && <Facto icon="users">{e.lotado ? `Lotado (${e.vagas} ${e.vagas === 1 ? "vaga" : "vagas"})` : `Restam ${e.vagas_restantes} de ${e.vagas} vagas`}</Facto>}
            {e.prazo_inscricao && <Facto icon="clock">Inscrições até {formatDateTime(e.prazo_inscricao)}</Facto>}
            {e.responsaveis.length > 0 && <Facto icon="user">Responsáveis: {e.responsaveis.map((r) => r.nome).join(', ')}</Facto>}
            {e.responsavel_contacto && <Facto icon="message">Contacto: {e.responsavel_contacto}</Facto>}
          </ul>
          {e.descricao && <p className="pre">{e.descricao}</p>}
          {e.link_online && <a className="btn btn--light" href={e.link_online} target="_blank" rel="noreferrer">Abrir link online</a>}
          {e.estado === 'PUBLICADO' && e.prazo_inscricao && new Date(e.prazo_inscricao) <= new Date() ? (
            <Alert kind="warning">As manifestações de interesse para este evento já encerraram.</Alert>
          ) : (
            <p className="muted small">Para participar, marcar interesse ou inscrever os seus tutelados, use a aplicação MIPV no telemóvel.</p>
          )}
        </div>
      </div>
    </>
  );
}
