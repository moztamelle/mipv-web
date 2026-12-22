import type { IconName } from '@/components/Icon';
import type { Tone } from '@/components/Feedback';

/** SITE: formulário de contactos do site, de quem não tem conta. */
export type MensagemTipo = 'ASSISTENCIA' | 'SUGESTAO' | 'OCORRENCIA' | 'SITE';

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
  /** Mensagens do site: o nome e o assunto que a pessoa escreveu. */
  contacto_nome: string | null;
  assunto: string | null;
}

/** Cor de cada tipo; âmbar e verde ficam para os estados (nova, tratada). */
export const MENSAGEM_TIPO: Record<MensagemTipo, { label: string; tone: Tone; icon: IconName }> = {
  ASSISTENCIA: { label: 'Pedido de assistência', tone: 'violet', icon: 'heart' },
  SUGESTAO: { label: 'Sugestão', tone: 'info', icon: 'bulb' },
  OCORRENCIA: { label: 'Ocorrência', tone: 'danger', icon: 'warning' },
  SITE: { label: 'Mensagem do site', tone: 'neutral', icon: 'mail' },
};

/** O que um fiel pode escolher ao escrever (as do site chegam só pelo formulário de contactos). */
export const TIPOS_FIEL: MensagemTipo[] = ['ASSISTENCIA', 'SUGESTAO', 'OCORRENCIA'];

/** Quem enviou, como a administração o vê. */
export const remetente = (m: Mensagem) => (m.tipo === 'SITE' ? m.contacto_nome ?? 'Visitante do site' : m.anonima ? 'Mensagem anónima' : m.autor ?? 'Pessoa eliminada');
