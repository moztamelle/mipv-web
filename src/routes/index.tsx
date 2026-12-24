import PostagemFormView from '@/view/admin/PostagemFormView';
import PostagensView from '@/view/admin/PostagensView';
import { PostagemSiteView, PostagensSiteView } from '@/view/site/PostagensView';
import LeitorFlutuante from '@/components/LeitorFlutuante';
import { setPasswordChangeHandler, setUnauthorizedHandler } from '@/api/setup';
import AuthLayout from '@/view/auth/AuthLayout';
import CodeConfirmationView from '@/view/auth/CodeConfirmationView';
import ForgotPasswordView from '@/view/auth/ForgotPasswordView';
import LoginView from '@/view/auth/LoginView';
import RegistoView from '@/view/auth/RegistoView';
import NewPasswordView from '@/view/auth/NewPasswordView';
import AdministradoresView from '@/view/admin/AdministradoresView';
import AuditoriaView from '@/view/admin/AuditoriaView';
import ChangePasswordView from '@/view/admin/ChangePasswordView';
import ConfiguracoesView from '@/view/admin/ConfiguracoesView';
import DepartamentosView from '@/view/admin/DepartamentosView';
import DocumentosView from '@/view/admin/DocumentosView';
import EventoFormView from '@/view/admin/EventoFormView';
import EventosAdminView from '@/view/admin/EventosAdminView';
import FiliaisView from '@/view/admin/FiliaisView';
import InscritosView from '@/view/admin/InscritosView';
import MembroDetailView from '@/view/admin/MembroDetailView';
import MembroFormView from '@/view/admin/MembroFormView';
import MembrosView from '@/view/admin/MembrosView';
import MensagensView from '@/view/admin/MensagensView';
import MultimediaAdminView from '@/view/admin/MultimediaAdminView';
import MultimediaFormView from '@/view/admin/MultimediaFormView';
import NotificacoesView from '@/view/admin/NotificacoesView';
import PerfilView from '@/view/admin/PerfilView';
import EditarPerfilView from '@/view/fiel/EditarPerfilView';
import PainelView from '@/view/admin/PainelView';
import PedidosEliminacaoView from '@/view/admin/PedidosEliminacaoView';
import EstatisticasView from '@/view/admin/EstatisticasView';
import MembresiaView from '@/view/admin/MembresiaView';
import PedidosServicoView from '@/view/admin/PedidosServicoView';
import { useAppInfo } from '@/zustand/app-info';
import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { ContaLayout, ParaAgenda, PorPapel, PublicOnly, RequireAdmin, RequireLogin, RequireServo } from './guards';
import SiteLayout from '@/view/site/SiteLayout';
import InicioView from '@/view/site/InicioView';
import SobreView from '@/view/site/SobreView';
import { DepartamentosSiteView, LiderancaSiteView, MinisteriosSiteView, OrgaosSiteView } from '@/view/site/SobreSubViews';
import AgendaView, { AgendaDetalheView } from '@/view/site/AgendaView';
import PregacoesView from '@/view/site/PregacoesView';
import ContactosView from '@/view/site/ContactosView';
import MensagensFielView from '@/view/fiel/MensagensFielView';

/** Liga os avisos da API (sessão expirada, palavra-passe temporária) à navegação. */
function SessionWatcher() {
  const navigate = useNavigate();
  const logout = useAppInfo((s) => s.logout);
  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
      navigate('/entrar', { replace: true });
    });
    setPasswordChangeHandler(() => navigate('/trocar-palavra-passe', { replace: true }));
    return () => {
      setUnauthorizedHandler(undefined);
      setPasswordChangeHandler(undefined);
    };
  }, [navigate, logout]);
  return null;
}

/**
 * Site público da igreja (sem sessão), administração e área dos fiéis. Qualquer pessoa cria conta no site ou na app. Quem não é administrador vê, dentro do
 * site, o seu perfil, as suas mensagens e (quem serve) os documentos; os eventos e a multimédia estão na agenda e nas pregações.
 */
export default function AppRoutes() {
  return (
    <BrowserRouter>
      <SessionWatcher />
      <LeitorFlutuante />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<InicioView />} />
          <Route path="sobre" element={<SobreView />} />
          <Route path="sobre/lideranca" element={<LiderancaSiteView />} />
          <Route path="sobre/departamentos" element={<DepartamentosSiteView />} />
          <Route path="sobre/orgaos" element={<OrgaosSiteView />} />
          <Route path="sobre/ministerios" element={<MinisteriosSiteView />} />
          {/* A agenda só com sessão */}
          <Route element={<RequireLogin />}>
            <Route path="agenda" element={<AgendaView />} />
            <Route path="agenda/:id" element={<AgendaDetalheView />} />
          </Route>
          <Route path="pregacoes" element={<PregacoesView />} />
          <Route path="postagens" element={<PostagensSiteView />} />
          <Route path="postagens/:id" element={<PostagemSiteView />} />
          <Route path="contactos" element={<ContactosView />} />
        </Route>
        <Route element={<PublicOnly />}>
          <Route element={<AuthLayout />}>
            <Route path="/entrar" element={<LoginView />} />
            <Route path="/registo" element={<RegistoView />} />
            <Route path="/recuperar" element={<ForgotPasswordView />} />
            <Route path="/confirmar-codigo" element={<CodeConfirmationView />} />
            <Route path="/nova-palavra-passe" element={<NewPasswordView />} />
          </Route>
        </Route>

        <Route element={<RequireLogin />}>
          <Route element={<ContaLayout />}>
            <Route path="eventos" element={<PorPapel admin={<EventosAdminView />} fiel={<ParaAgenda />} />} />
            <Route path="eventos/:id" element={<PorPapel admin={<EventoFormView />} fiel={<ParaAgenda />} />} />
            <Route path="multimedia" element={<PorPapel admin={<MultimediaAdminView />} fiel={<Navigate to="/pregacoes" replace />} />} />
            <Route path="mensagens" element={<PorPapel admin={<MensagensView />} fiel={<MensagensFielView />} />} />
            <Route path="perfil" element={<PerfilView />} />
            <Route path="perfil/editar" element={<EditarPerfilView />} />
            <Route path="trocar-palavra-passe" element={<ChangePasswordView />} />

            <Route element={<RequireServo />}>
              <Route path="documentos" element={<DocumentosView />} />
            </Route>

            <Route element={<RequireAdmin />}>
              <Route path="painel" element={<PainelView />} />
              <Route path="membros" element={<MembrosView />} />
              <Route path="membros/novo" element={<MembroFormView />} />
              <Route path="membros/:id" element={<MembroDetailView />} />
              <Route path="membros/:id/editar" element={<MembroFormView />} />
              <Route path="servico" element={<PedidosServicoView />} />
              <Route path="departamentos" element={<DepartamentosView />} />
              <Route path="filiais" element={<FiliaisView />} />
              <Route path="multimedia/novo" element={<MultimediaFormView />} />
              <Route path="multimedia/:id" element={<MultimediaFormView />} />
              <Route path="eventos/novo" element={<EventoFormView />} />
              <Route path="eventos/:id/inscritos" element={<InscritosView />} />
              <Route path="gerir-postagens" element={<PostagensView />} />
              <Route path="gerir-postagens/nova" element={<PostagemFormView />} />
              <Route path="gerir-postagens/:id" element={<PostagemFormView />} />
              <Route path="administradores" element={<AdministradoresView />} />
              <Route path="eliminacoes" element={<PedidosEliminacaoView />} />
              <Route path="membresia" element={<MembresiaView />} />
              <Route path="estatisticas" element={<EstatisticasView />} />
              <Route path="configuracoes" element={<ConfiguracoesView />} />
              <Route path="auditoria" element={<AuditoriaView />} />
              <Route path="notificacoes" element={<NotificacoesView />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
