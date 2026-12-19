import type { ReactNode } from 'react';
import Button from './Button';
import Icon, { type IconName } from './Icon';

/** Cores de estado, iguais em todo o site: verde activo, âmbar pendente, vermelho recusado, azul informação, cinzento inactivo. */
export type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'violet';

const ALERT_ICON = { error: 'warning', warning: 'warning', success: 'check', info: 'info' } as const;

export function Alert({ kind = 'error', children }: { kind?: 'error' | 'success' | 'info' | 'warning'; children: ReactNode }) {
  if (!children) return null;
  return (
    <div className={`alert alert--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <Icon name={ALERT_ICON[kind]} />
      <div>{children}</div>
    </div>
  );
}

export function Loading({ label = 'A carregar…' }: { label?: string }) {
  return (
    <div className="state" aria-busy="true">
      <span className="spinner" aria-hidden="true" /> {label}
    </div>
  );
}

export function Empty({ title, icon = 'inbox', children }: { title: string; icon?: IconName; children?: ReactNode }) {
  return (
    <div className="state state--empty">
      <span className="state__icon"><Icon name={icon} size={28} /></span>
      <p className="state__title">{title}</p>
      {children}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state state--error" role="alert">
      <p>{message}</p>
      {onRetry && (
        <Button variant="ghost" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
    </div>
  );
}

/** tag: etiqueta que classifica (papel, tipo) em vez de indicar um estado; não leva ponto. */
export function Badge({ tone = 'neutral', tag, children }: { tone?: Tone; tag?: boolean; children: ReactNode }) {
  return (
    <span className={`badge tone--${tone}`}>
      {!tag && <span className="dot" aria-hidden="true" />}
      {children}
    </span>
  );
}
