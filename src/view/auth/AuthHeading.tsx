import { type IconName } from '@/components/Icon';
import { CHURCH_SHORT, LOGO_URL } from '@/utils/brand';
import type { ReactNode } from 'react';

/** Topo do cartão nas telas de entrada, com o logótipo do MIPV. `icon` já não é mostrado. */
/** hideTitle: o título fica só para leitores de ecrã (a página de entrada mostra apenas o logótipo). */
export default function AuthHeading({ title, hideTitle, children }: { icon?: IconName; title: string; hideTitle?: boolean; children: ReactNode }) {
  return (
    <div className="auth__heading">
      <span className="auth__marca">
        <img src={LOGO_URL} alt="" />
        <span>{CHURCH_SHORT}</span>
      </span>
      <h1 className={hideTitle ? 'sr-only' : undefined}>{title}</h1>
      <p className="muted">{children}</p>
    </div>
  );
}
