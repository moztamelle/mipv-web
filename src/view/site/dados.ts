import { fonteAudio } from '@/components/MediaPlayer';
import api from '@/api';
import { fileUrl } from '@/api/setup';
import { useAsync } from '@/hooks/use-async';
import type { Filial, Paginated } from '@/model/church';
import type { Evento } from '@/model/evento';
import type { Multimedia } from '@/model/multimedia';
import { CAPAS, SITE } from '@/utils/site-content';

/** Evento como o site o mostra. */
export interface EventoSite { id: string; titulo: string; inicio: string; local: string; imagem: string; texto: string; evento: Evento }
export interface PregacaoSite { id: string; titulo: string; pregador: string | null; data: string; serie: string | null; tipo: 'AUDIO' | 'VIDEO'; imagem: string; passagem: string | null; url: string | null; embed: string | null; audio: string | null; descricao: string | null }
export interface FilialSite { id: string; nome: string; morada: string | null; contacto: string | null; fundacao: string | null; sede: boolean; horario: string | null }

/** Sem cartaz nem capa, uma imagem neutra (varia para os cartões não ficarem iguais). */
const capa = (lista: string[], i: number) => lista[i % lista.length];

export const eventoReal = (e: Evento, i = 0): EventoSite => ({
  id: String(e.id), titulo: e.titulo, inicio: e.inicio, local: [e.local, e.filial].filter(Boolean).join(' · '),
  imagem: fileUrl(e.imagem) ?? capa(CAPAS.evento, i), texto: e.descricao, evento: e,
});
/** Próximos eventos. */
export function useEventos(limit: number) {
  const q = useAsync(() => api.get<Paginated<Evento>>('/api/eventos', { limit }), [limit]);
  return { loading: q.loading, error: q.error, lista: (q.data?.data ?? []).map(eventoReal) };
}

const pregacaoReal = (m: Multimedia, i: number): PregacaoSite => ({
  id: String(m.id), titulo: m.titulo, pregador: m.pregador_nome ?? m.pregador, data: m.data_culto, serie: m.serie, tipo: m.tipo,
  imagem: fileUrl(m.capa) ?? m.miniatura_url ?? capa(CAPAS.pregacao, i), passagem: m.passagem, url: m.url, embed: m.embed_url, audio: fonteAudio(m), descricao: m.descricao,
});
export function usePregacoes(params: { limit: number; page?: number; tipo?: string; q?: string }) {
  const q = useAsync(() => api.get<Paginated<Multimedia>>('/api/multimedia', { ...params, tipo: params.tipo || undefined, q: params.q || undefined }), [params.limit, params.page, params.tipo, params.q]);
  return { loading: q.loading, error: q.error, lista: (q.data?.data ?? []).map(pregacaoReal), totalPages: q.data?.pagination.totalPages ?? 1 };
}

export function useFiliais() {
  const q = useAsync(() => api.get<Filial[]>('/api/filiais'), []);
  const reais: FilialSite[] = (q.data ?? []).map((f) => ({
    id: String(f.id), nome: f.nome, morada: [f.morada, f.cidade].filter(Boolean).join(', ') || (f.e_sede ? SITE.contactos.morada : null),
    contacto: f.contacto ?? (f.e_sede ? SITE.contactos.telefone : null), fundacao: f.data_fundacao, sede: f.e_sede, horario: f.e_sede ? `${SITE.cultos[0].dia}s, ${SITE.cultos[0].hora}` : null,
  }));
  return { loading: q.loading, lista: q.loading ? [] : reais };
}
