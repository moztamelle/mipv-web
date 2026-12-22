import { useAppInfo } from '@/zustand/app-info';
import { useAuthFlow } from '@/zustand/auth-flow';
import { minhaArea } from './area';
import type { ReactNode } from 'react';
import AdminLayout from '@/view/layouts/AdminLayout';
import SiteLayout from '@/view/site/SiteLayout';
import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom';

/** Qualquer pessoa com conta entra no site; cada uma vê o que o seu papel permite. */
export function RequireLogin() {
  const { isLogged, user } = useAppInfo();
  const location = useLocation();
  if (!isLogged) return <Navigate to="/entrar" replace state={{ from: location.pathname + location.search }} />;
  if (user?.deve_trocar_senha && location.pathname !== '/trocar-palavra-passe') return <Navigate to="/trocar-palavra-passe" replace />;
  return <Outlet />;
}

/** Páginas só de administração: os outros vão para o seu perfil. */
export function RequireAdmin() {
  const user = useAppInfo((s) => s.user);
  if (user?.papel !== 'ADMIN') return <Navigate to="/perfil" replace />;
  return <Outlet />;
}

/** Páginas de quem serve e dos administradores. */
export function RequireServo() {
  const user = useAppInfo((s) => s.user);
  if (user?.papel !== 'ADMIN' && !user?.e_servo) return <Navigate to="/perfil" replace />;
  return <Outlet />;
}

/** A mesma morada mostra a página de administração ou a dos fiéis. */
export function PorPapel({ admin, fiel }: { admin: ReactNode; fiel: ReactNode }) {
  const papel = useAppInfo((s) => s.user?.papel);
  return <>{papel === 'ADMIN' ? admin : fiel}</>;
}

/** Login e recuperação: quem já tem sessão sai daqui. */
export function PublicOnly() {
  const { isLogged, user } = useAppInfo();
  const destino = useAuthFlow((s) => s.destino);
  const location = useLocation();
  if (isLogged) {
    // Conta acabada de criar: vai ao perfil, para ver o que falta preencher
    const from = destino || ((location.state as { from?: string } | null)?.from ?? minhaArea(user?.papel));
    return <Navigate to={from} replace />;
  }
  return <Outlet />;
}

/** Páginas de quem tem sessão: o administrador vê-as na administração; os outros, dentro do site (sem menu lateral). */
export function ContaLayout() {
  const papel = useAppInfo((s) => s.user?.papel);
  return papel === 'ADMIN' ? <AdminLayout /> : <SiteLayout conta />;
}

/** Os eventos de quem não é administrador estão na agenda do site (participar é na app). */
export function ParaAgenda() {
  const { id } = useParams();
  return <Navigate to={id ? `/agenda/${id}` : '/agenda'} replace />;
}
