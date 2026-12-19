import { frase, marca, type Registo } from '@/model/auditoria';
import { formatDateTime } from '@/utils/format';
import Avatar from './Avatar';
import Icon from './Icon';

/** Registos da auditoria em frases: "Ana criou a filial Reserva". A marca no avatar indica o género de acção. */
export default function ActivityList({ registos }: { registos: Registo[] }) {
  return (
    <ul className="activity">
      {registos.map((r) => {
        const m = marca(r.acao);
        return (
          <li key={r.id}>
            <span className="activity__who">
              <Avatar name={r.autor ?? '?'} photo={r.autor_foto} size={38} />
              <span className={`activity__mark tone--${m.tone}`}><Icon name={m.icon} size={11} /></span>
            </span>
            <span className="activity__text">
              <strong>{r.autor ?? (r.detalhes?.anonima ? 'Alguém, de forma anónima,' : 'Pessoa eliminada')}</strong> {frase(r.acao)} {r.alvo && <strong>{r.alvo}</strong>}
            </span>
            <time dateTime={r.data}>{formatDateTime(r.data)}</time>
          </li>
        );
      })}
    </ul>
  );
}
