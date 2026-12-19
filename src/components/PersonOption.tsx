import type { Pessoa } from '@/model/user';
import Avatar from './Avatar';

/** Telemóvel e email, os que houver. */
export const contactText = (p: Pick<Pessoa, 'telemovel' | 'email'>) => [p.telemovel, p.email].filter(Boolean).join(' · ') || 'Sem contacto';

/** Um resultado da pesquisa de pessoas: o contacto distingue quem tem o mesmo nome. */
export default function PersonOption({ pessoa, onClick }: { pessoa: Pessoa; onClick: () => void }) {
  return (
    <li>
      <button type="button" className="person-option" onClick={onClick}>
        <Avatar name={pessoa.nome} photo={pessoa.foto} size={36} />
        <span className="person-option__text">
          <strong>{pessoa.nome}</strong>
          <span className="muted small">{contactText(pessoa)}</span>
        </span>
        {pessoa.filial && <span className="muted small">{pessoa.filial}</span>}
      </button>
    </li>
  );
}
