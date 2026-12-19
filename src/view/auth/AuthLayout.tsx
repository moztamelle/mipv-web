import Icon from '@/components/Icon';
import { Link, Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="auth">
      <main className="auth__panel">
        <div className="auth__card">
          <Link to="/" className="auth__back"><Icon name="arrowLeft" size={18} /> Voltar ao início</Link>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
