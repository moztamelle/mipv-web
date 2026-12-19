import api from '@/api';
import { errorMessage } from '@/api/api-response-status';
import type { TuteladoRef } from '@/model/evento';
import { useEffect, useState } from 'react';

export interface SemConta {
  id: number;
  nome: string;
  filial: string | null;
  tutelados: TuteladoRef[] | null;
}

/** Inscrever num evento um membro sem conta (pesquisa por nome, com os seus tutelados). */
export function useEnrollWithoutAccount(eventoId: string | number | undefined, onDone: () => void) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SemConta[]>([]);
  const [chosen, setChosen] = useState<SemConta | null>(null);
  const [tutelados, setTutelados] = useState<number[]>([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      const r = await api.get<SemConta[]>('/api/membros/sem-conta', { q: query });
      if (r.ok) setResults(r.data);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const reset = () => {
    setChosen(null);
    setTutelados([]);
    setQuery('');
    setMessage('');
  };

  const submit = async () => {
    if (!chosen) return;
    setBusy(true);
    setMessage('');
    const r = await api.post(`/api/eventos/${eventoId}/inscrever`, { pessoa_id: chosen.id, tutelados });
    setBusy(false);
    if (r.ok) {
      reset();
      onDone();
    } else {
      setMessage(errorMessage(r.error));
    }
  };

  const toggleTutelado = (id: number) => setTutelados((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  return { query, setQuery, results, chosen, setChosen, tutelados, toggleTutelado, message, busy, submit, reset };
}
