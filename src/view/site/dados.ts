import { fonteAudio } from '@/components/MediaPlayer';
import api from '@/api';
import { fileUrl } from '@/api/setup';
import { useAsync } from '@/hooks/use-async';
import type { Filial, Paginated } from '@/model/church';
import type { Evento } from '@/model/evento';
import type { Multimedia } from '@/model/multimedia';
import { MOSTRAR_EXEMPLOS, SITE } from '@/utils/site-content';

/** Evento como o site o mostra: verdadeiro (da API) ou exemplo (do conteúdo provisório). */
export interface EventoSite { id: string; titulo: string; inicio: string; local: string; imagem: string; texto: string; real: boolean; evento?: Evento }
export interface PregacaoSite { id: string; titulo: string; pregador: string | null; data: string; serie: string | null; tipo: 'AUDIO' | 'VIDEO'; imagem: string; passagem: string | null; url: string | null; embed: string | null; audio: string | null; descricao: string | null }
export interface FilialSite { id: string; nome: string; morada: string | null; contacto: string | null; fundacao: string | null; sede: boolean; horario: string | null }

const exemploImg = (lista: { imagem: string }[], i: number) => lista[i % lista.length].imagem;

export const eventoReal = (e: Evento, i = 0): EventoSite => ({
  id: String(e.id), titulo: e.titulo, inicio: e.inicio, local: [e.local, e.filial].filter(Boolean).join(' · '),
  imagem: fileUrl(e.imagem) ?? exemploImg(SITE.eventos, i), texto: e.descricao, real: true, evento: e,
});
export const eventosExemplo = (): EventoSite[] =>
  SITE.eventos
    .map((e, i) => ({ id: `exemplo-${i}`, titulo: e.titulo, inicio: e.data, local: e.local, imagem: e.imagem, texto: e.texto, real: false }))
    .sort((a, b) => a.inicio.localeCompare(b.inicio));

/** Próximos eventos; com poucos verdadeiros, completa com exemplos até `minimo`. */
export function useEventos(limit: number, minimo = limit) {
  const q = useAsync(() => api.get<Paginated<Evento>>('/api/eventos', { limit }), [limit]);
  const reais = (q.data?.data ?? []).map(eventoReal);
  const falta = MOSTRAR_EXEMPLOS && !q.loading ? Math.max(0, minimo - reais.length) : 0;
  return { loading: q.loading, error: q.error, lista: [...reais, ...eventosExemplo().slice(0, falta)] };
}

const pregacaoReal = (m: Multimedia, i: number): PregacaoSite => ({
  id: String(m.id), titulo: m.titulo, pregador: m.pregador_nome ?? m.pregador, data: m.data_culto, serie: m.serie, tipo: m.tipo,
  imagem: fileUrl(m.capa) ?? m.miniatura_url ?? exemploImg(SITE.pregacoes, i), passagem: m.passagem, url: m.url, embed: m.embed_url, audio: fonteAudio(m), descricao: m.descricao,
});
const pregacoesExemplo = (): PregacaoSite[] =>
  SITE.pregacoes.map((p, i) => ({ id: `exemplo-${i}`, titulo: p.titulo, pregador: p.pregador, data: p.data, serie: p.serie, tipo: p.tipo as 'AUDIO' | 'VIDEO', imagem: p.imagem, passagem: p.passagem, url: null, embed: null, audio: null, descricao: null }));

export function usePregacoes(params: { limit: number; page?: number; tipo?: string; q?: string }, minimo = params.limit) {
  const q = useAsync(() => api.get<Paginated<Multimedia>>('/api/multimedia', { ...params, tipo: params.tipo || undefined, q: params.q || undefined }), [params.limit, params.page, params.tipo, params.q]);
  const reais = (q.data?.data ?? []).map(pregacaoReal);
  const primeira = (params.page ?? 1) === 1 && !params.q;
  const exemplos = pregacoesExemplo().filter((p) => !params.tipo || p.tipo === params.tipo);
  const falta = MOSTRAR_EXEMPLOS && primeira && !q.loading ? Math.max(0, minimo - reais.length) : 0;
  return { loading: q.loading, error: q.error, lista: [...reais, ...exemplos.slice(0, falta)], totalPages: q.data?.pagination.totalPages ?? 1 };
}

export function useFiliais() {
  const q = useAsync(() => api.get<Filial[]>('/api/filiais'), []);
  const reais: FilialSite[] = (q.data ?? []).map((f) => ({
    id: String(f.id), nome: f.nome, morada: [f.morada, f.cidade].filter(Boolean).join(', ') || (f.e_sede ? SITE.contactos.morada : null),
    contacto: f.contacto ?? (f.e_sede ? SITE.contactos.telefone : null), fundacao: f.data_fundacao, sede: f.e_sede, horario: f.e_sede ? `${SITE.cultos[0].dia}s, ${SITE.cultos[0].hora}` : null,
  }));
  const exemplos: FilialSite[] = MOSTRAR_EXEMPLOS && reais.length < 3
    ? SITE.filiais.slice(0, 3 - reais.length).map((f, i) => ({ id: `exemplo-${i}`, nome: f.nome, morada: f.morada, contacto: f.contacto, fundacao: null, sede: false, horario: f.horario }))
    : [];
  return { loading: q.loading, lista: q.loading ? [] : [...reais, ...exemplos] };
}
