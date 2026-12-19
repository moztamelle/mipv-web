import Icon from '@/components/Icon';
import { Link } from 'react-router-dom';

export default function BackToLogin() {
  return (
    <p className="auth__switch">
      <Link to="/entrar"><Icon name="arrowLeft" size={17} /> Voltar a entrar</Link>
    </p>
  );
}
