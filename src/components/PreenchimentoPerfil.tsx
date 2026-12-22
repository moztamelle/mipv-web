import type { Tone } from '@/components/Feedback';
import type { User } from '@/model/user';
import { preenchimento } from '@/utils/preenchimento';
import { Link } from 'react-router-dom';

/** Nível de preenchimento do perfil: percentagem e barra, como na app. */
export default function PreenchimentoPerfil({ user, to }: { user: User; to: string }) {
  const percent = preenchimento(user);
  const tone: Tone = percent === 100 ? 'success' : percent >= 70 ? 'info' : percent >= 40 ? 'warning' : 'danger';
  return (
    <Link to={to} className={`card preenchimento tone--${tone}`} aria-label={`Perfil preenchido a ${percent}%. Completar os meus dados`}>
      <span className="preenchimento__topo">
        <strong>Perfil</strong>
        <strong className="preenchimento__valor">{percent}%</strong>
      </span>
      <span className="preenchimento__barra" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${percent}%` }} />
      </span>
      {percent < 100 && <span className="muted small">Complete os seus dados para a igreja o conhecer melhor.</span>}
    </Link>
  );
}
