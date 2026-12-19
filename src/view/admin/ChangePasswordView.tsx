import { minhaArea } from '@/routes/area';
import PageHeader from '@/components/PageHeader';
import PasswordForm from '@/components/PasswordForm';
import { useAppInfo } from '@/zustand/app-info';
import { Navigate, useNavigate } from 'react-router-dom';

/** Passo obrigatório de quem entra com palavra-passe temporária; os outros trocam-na no perfil. */
export default function ChangePasswordView() {
  const navigate = useNavigate();
  const mustChange = useAppInfo((s) => s.user?.deve_trocar_senha);
  if (!mustChange) return <Navigate to="/perfil" replace />;
  return (
    <div className="narrow">
      <PageHeader title="Trocar palavra-passe" subtitle="Está a usar uma palavra-passe temporária. Defina a sua palavra-passe para continuar." />
      <section className="card">
        <PasswordForm temporary onDone={() => navigate(minhaArea(useAppInfo.getState().user?.papel), { replace: true })} />
      </section>
    </div>
  );
}
