export interface Filial {
  id: number;
  nome: string;
  morada: string | null;
  cidade: string | null;
  contacto: string | null;
  responsavel: string | null;
  /** AAAA-MM-DD */
  data_fundacao: string | null;
  e_sede: boolean;
  estado: 'ATIVA' | 'INATIVA';
  membros: number;
  /** Só na lista de administração: tudo o que está ligado à filial (pessoas inclui tutelados e inactivos). */
  pessoas?: number;
  eventos?: number;
  anuncios?: number;
  conteudos?: number;
}

export interface Departamento {
  id: number;
  nome: string;
  descricao: string | null;
  coordenador_id: number | null;
  coordenador: string | null;
  coordenador_foto: string | null;
  auxiliar_id: number | null;
  auxiliar: string | null;
  auxiliar_foto: string | null;
  assistente_id: number | null;
  assistente: string | null;
  assistente_foto: string | null;
  estado: 'ATIVO' | 'INATIVO';
  servos: number;
  /** Só na lista de administração (?todos=1) */
  pedidos?: number;
  eventos?: number;
  anuncios?: number;
}

export interface Paginated<T> {
  data: T[];
  pagination: { currentPage: number; totalPages: number; total: number };
}

export interface Notificacao {
  id: number;
  tipo: string;
  titulo: string;
  mensagem: string;
  dados: Record<string, string> | null;
  lida: boolean;
  criado_em: string;
}

/** Cargos de um departamento, por ordem: cada um é uma pessoa que serve nesse departamento. */
export const CARGOS = [
  { campo: 'coordenador', nome: 'Coordenador' },
  { campo: 'auxiliar', nome: 'Auxiliar' },
  { campo: 'assistente', nome: 'Assistente' },
] as const;
export type Cargo = (typeof CARGOS)[number]['campo'];
