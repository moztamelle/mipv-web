import { useGoBack } from '@/hooks/use-go-back';
import type { ReactNode } from 'react';
import Icon from './Icon';

interface Props {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
  /** Mostra "Voltar". O valor é a lista para onde ir quando não há página anterior. */
  back?: string;
}

export default function PageHeader({ title, subtitle, actions, back }: Props) {
  return (
    <>
      {back && <BackButton fallback={back} />}
      <header className="page-header">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="muted">{subtitle}</p>}
        </div>
        {actions && <div className="page-header__actions">{actions}</div>}
      </header>
    </>
  );
}

function BackButton({ fallback }: { fallback: string }) {
  const goBack = useGoBack(fallback);
  return (
    <button type="button" className="back-button" onClick={goBack}>
      <Icon name="arrowLeft" /> Voltar
    </button>
  );
}
