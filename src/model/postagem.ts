import type { Tone } from '@/components/Feedback';

export interface FotoPostagem {
  id: number;
  imagem: string;
  descricao: string | null;
}

/** Postagem: título, texto, foto de capa e galeria (substituiu os anúncios). */
export interface Postagem {
  id: number;
  titulo: string;
  descricao: string;
  capa: string | null;
  estado: 'RASCUNHO' | 'PUBLICADO';
  /** Primeira publicação. */
  publicado_em: string | null;
  criado_em: string;
  /** Os membros já foram avisados (só na primeira publicação). */
  avisado: boolean;
  total_fotos: number;
  /** Só no detalhe. */
  fotos?: FotoPostagem[];
}

export const ESTADO_POSTAGEM: Record<Postagem['estado'], { label: string; tone: Tone }> = {
  PUBLICADO: { label: 'Publicada', tone: 'success' },
  RASCUNHO: { label: 'Rascunho', tone: 'warning' },
};

export const MAX_FOTOS = 40;
