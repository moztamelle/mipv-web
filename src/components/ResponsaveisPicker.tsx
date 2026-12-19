import api from '@/api';
import { useAsync } from '@/hooks/use-async';
import type { Paginated } from '@/model/church';
import type { Responsavel } from '@/model/evento';
import type { Pessoa } from '@/model/user';
import { useEffect, useState } from 'react';
import Avatar from './Avatar';
import Icon from './Icon';
import PersonOption from './PersonOption';

/** Só se pesquisa a partir daqui, para não mostrar a lista toda. */
const MIN = 3;

interface Props {
  value: Responsavel[];
  onChange: (value: Responsavel[]) => void;
  error?: string;
  /** Uma só pessoa (departamento): a pesquisa some-se depois de escolhida. */
  single?: boolean;
}

/** Responsáveis de um evento ou departamento, escolhidos entre as pessoas que servem (em qualquer departamento). */
export default function ResponsaveisPicker({ value, onChange, error, single }: Props) {
  const [text, setText] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setQ(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const searching = q.length >= MIN;
  const list = useAsync(
    () =>
      searching
        ? api.get<Paginated<Pessoa>>('/api/membros', { serve: 1, limit: 8 + value.length, q })
        : Promise.resolve({ ok: true as const, data: null }),
    [q, value.length]
  );
  // Enquanto se escreve, os resultados da pesquisa anterior não ficam no ecrã
  const ready = searching && q === text.trim() && !list.loading;
  const options = (ready ? list.data?.data ?? [] : []).filter((p) => !value.some((v) => v.id === p.id)).slice(0, 8);

  const full = single && value.length > 0;

  return (
    <div className={`field ${error ? 'field--error' : ''}`}>
      <label htmlFor="responsaveis">{single ? 'Responsável' : 'Responsáveis'} (opcional)</label>
      {value.length > 0 && (
        <ul className="chips">
          {value.map((p) => (
            <li key={p.id}>
              <Avatar name={p.nome} photo={p.foto} size={26} /> {p.nome}
              <button type="button" aria-label={`Retirar ${p.nome}`} onClick={() => onChange(value.filter((v) => v.id !== p.id))}><Icon name="x" size={15} /></button>
            </li>
          ))}
        </ul>
      )}
      {!full && <input
        id="responsaveis"
        type="search"
        autoComplete="off"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        placeholder="Pesquisar pelo nome"
      />}
      {error ? <span className="field__error" role="alert">{error}</span> : list.error ? <span className="field__error" role="alert">{list.errorText}</span> : null}
      {options.length > 0 ? (
        <ul className="pick-list">
          {options.map((p) => (
            <PersonOption key={p.id} pessoa={p} onClick={() => { onChange([...value, { id: p.id, nome: p.nome, foto: p.foto }]); setText(''); }} />
          ))}
        </ul>
      ) : (
        !full && !error && !list.error && (
          <span className="field__hint">
            {ready ? 'Ninguém que sirva com este nome.' : `Escreva pelo menos ${MIN} letras do nome. Só aparecem pessoas que servem.`}
          </span>
        )
      )}
    </div>
  );
}
