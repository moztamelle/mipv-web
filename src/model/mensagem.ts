import type { IconName } from '@/components/Icon';
import type { Tone } from '@/components/Feedback';

export type MensagemTipo = 'ASSISTENCIA' | 'SUGESTAO' | 'OCORRENCIA';

export interface Mensagem {
  id: number;
  tipo: MensagemTipo;
  texto: string;
  estado: 'NOVA' | 'TRATADA';
  /** A administração não vê quem a enviou. */
  anonima: boolean;
  criado_em: string;
  tratada_em: string | null;
  autor_id: number | null;
  autor: string | null;
  autor_foto: string | null;
  autor_telemovel: string | null;
  autor_email: string | null;
  filial: string | null;
  tratada_por_nome: string | null;
}

/** Cor de cada tipo; âmbar e verde ficam para os estados (nova, tratada). */
export const MENSAGEM_TIPO: Record<MensagemTipo, { label: string; tone: Tone; icon: IconName }> = {
  ASSISTENCIA: { label: 'Pedido de assistência', tone: 'violet', icon: 'heart' },
  SUGESTAO: { label: 'Sugestão', tone: 'info', icon: 'bulb' },
  OCORRENCIA: { label: 'Ocorrência', tone: 'danger', icon: 'warning' },
};
