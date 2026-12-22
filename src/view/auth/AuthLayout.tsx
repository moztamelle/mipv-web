import Icon from '@/components/Icon';
import { Link, Outlet, useLocation } from 'react-router-dom';

export default function AuthLayout() {
  // O registo tem mais campos: cartão mais largo, com campos lado a lado
  const registo = useLocation().pathname === '/registo';
  return (
    <div className="auth">
      <main className="auth__panel">
        <div className={`auth__card ${registo ? 'auth__card--largo' : ''}`}>
          <Link to="/" className="auth__back"><Icon name="arrowLeft" size={18} /> Voltar ao início</Link>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
