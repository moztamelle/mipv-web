import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import { Alert, Badge } from '@/components/Feedback';
import Icon from '@/components/Icon';
import PageHeader from '@/components/PageHeader';
import PasswordForm from '@/components/PasswordForm';
import PhotoPicker from '@/components/PhotoPicker';
import PreenchimentoPerfil from '@/components/PreenchimentoPerfil';
import { ESTADO_CIVIL_LABEL, NIVEL_ACADEMICO_LABEL, OCUPACAO_LABEL, SERVICO_ESTADO, SEXO_LABEL } from '@/model/user';
import { formatDay } from '@/utils/format';
import { useAppInfo } from '@/zustand/app-info';
import { useEffect, useState, type ReactNode } from 'react';
import { useAuthFlow } from '@/zustand/auth-flow';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt>{label}</dt>
    <dd>{children || <span className="facts__empty">Não especificado</span>}</dd>
  </div>
);

/** Dados de quem tem a sessão iniciada e troca da palavra-passe. */
export default function PerfilView() {
  const { user, refreshProfile, logout } = useAppInfo();
  const navigate = useNavigate();
  const bemVindo = useSearchParams()[0].has('bem-vindo');
  // Fim do registo: o fluxo do código (palavra-passe em memória, destino) já não faz falta
  useEffect(() => useAuthFlow.getState().reset(), []);
  // Cada troca com sucesso recria o formulário, vazio
  const [changes, setChanges] = useState(0);

  // Os dados guardados na sessão podem estar desactualizados (ex.: acabados de editar)
  useEffect(() => void refreshProfile(), [refreshProfile]);

  if (!user) return null;
  // O administrador edita na ficha de membro; os outros, nos seus dados
  const admin = user.papel === 'ADMIN';
  const editar = admin ? `/membros/${user.id}/editar` : '/perfil/editar';
  const sair = () => {
    logout();
    navigate('/', { replace: true });
  };
  return (
    <>
      <PageHeader
        title="O meu perfil"
        subtitle={admin ? 'As suas informações e a palavra-passe de acesso.' : `Olá, ${user.nome.split(' ')[0]}. As suas informações, mensagens e palavra-passe.`}
        actions={
          <>
            <Link to={editar} className="btn btn--ghost"><Icon name="pencil" size={18} /> Editar dados</Link>
            {!admin && <button type="button" className="btn btn--ghost" onClick={sair}><Icon name="logout" size={18} /> Sair</button>}
          </>
        }
      />
      {bemVindo && <Alert kind="success">Conta criada. Bem-vindo(a)! Complete os seus dados quando puder.</Alert>}
      <PreenchimentoPerfil user={user} to={editar} />
      {!admin && (
        <nav className="atalhos" aria-label="Atalhos">
          <Link to="/mensagens" className="card atalho"><Icon name="message" /><div><strong>As minhas mensagens</strong><span>Peça assistência ou deixe uma sugestão</span></div></Link>
          {user.e_servo && <Link to="/documentos" className="card atalho"><Icon name="file" /><div><strong>Documentos</strong><span>Documentos do ministério</span></div></Link>}
          <Link to="/agenda" className="card atalho"><Icon name="calendar" /><div><strong>Agenda</strong><span>Próximos eventos da igreja</span></div></Link>
          <Link to="/pregacoes" className="card atalho"><Icon name="play" /><div><strong>Pregações</strong><span>Vídeos e áudios dos cultos</span></div></Link>
        </nav>
      )}
      <div className="profile">
        <section className="card profile__info">
          <h2>Informações do perfil</h2>
          <PhotoPicker
            name={user.nome}
            photo={user.foto}
            onUpload={async (file) => {
              const r = await api.upload('/api/user/foto', 'foto', file);
              await refreshProfile();
              return r.ok ? null : errorMessage(r.error);
            }}
            onRemove={async () => {
              const r = await api.delete('/api/user/foto');
              await refreshProfile();
              return r.ok ? null : errorMessage(r.error);
            }}
          />
          <h3>Dados da conta</h3>
          <dl className="facts facts--3">
            <Fact label="Nome">{user.nome}</Fact>
            <Fact label="Papel">{user.papel === 'ADMIN' ? <Badge tag tone="violet">Administrador</Badge> : user.e_servo ? <Badge tag tone="success">Serve na igreja</Badge> : <Badge tag>Membro</Badge>}</Fact>
            <Fact label="Filial">{user.filial}</Fact>
            <Fact label="Entra com">{user.login}</Fact>
          </dl>
          <h3>Informações pessoais</h3>
          <dl className="facts facts--3">
            <Fact label="Telemóvel">{user.telemovel}</Fact>
            <Fact label="Email">{user.email}</Fact>
            <Fact label="Morada">{user.morada}</Fact>
            <Fact label="Sexo">{user.sexo && SEXO_LABEL[user.sexo]}</Fact>
            <Fact label="Data de nascimento">{user.data_nascimento && `${formatDay(user.data_nascimento)} (${user.idade} anos)`}</Fact>
            <Fact label="Estado civil">{user.estado_civil && ESTADO_CIVIL_LABEL[user.estado_civil]}</Fact>
            <Fact label="Nível académico">{user.nivel_academico && NIVEL_ACADEMICO_LABEL[user.nivel_academico]}</Fact>
            <Fact label="Ocupação">{user.ocupacao && OCUPACAO_LABEL[user.ocupacao]}</Fact>
            <Fact label="Área de actuação">{user.area_atuacao}</Fact>
            <Fact label="Batismo">{user.data_batismo && formatDay(user.data_batismo)}</Fact>
          </dl>
          {user.servicos.length > 0 && (
            <>
              <h3>Serviço na casa do Senhor</h3>
              <ul className="plain">
                {user.servicos.map((s) => (
                  <li key={s.id}>{s.departamento} <Badge tone={SERVICO_ESTADO[s.estado].tone}>{SERVICO_ESTADO[s.estado].label}</Badge></li>
                ))}
              </ul>
            </>
          )}
        </section>
        <section className="card section">
          <h2>Trocar palavra-passe</h2>
          <Alert kind="success">{changes > 0 && 'Palavra-passe alterada.'}</Alert>
          <PasswordForm key={changes} onDone={() => setChanges(changes + 1)} />
        </section>
      </div>
    </>
  );
}
