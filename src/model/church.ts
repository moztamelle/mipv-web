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
  conteudos?: number;
}

/** Departamentos, ministérios e órgãos vivem na mesma tabela: só muda o tipo. */
export type TipoEstrutura = 'DEPARTAMENTO' | 'MINISTERIO' | 'ORGAO';
export const TIPOS_ESTRUTURA: { value: TipoEstrutura; um: string; varios: string; artigo: 'o' }[] = [
  { value: 'DEPARTAMENTO', um: 'Departamento', varios: 'Departamentos', artigo: 'o' },
  { value: 'MINISTERIO', um: 'Ministério', varios: 'Ministérios', artigo: 'o' },
  { value: 'ORGAO', um: 'Órgão', varios: 'Órgãos', artigo: 'o' },
];
/** "Departamento", "Ministério" ou "Órgão". */
export const nomeTipo = (tipo?: TipoEstrutura) => TIPOS_ESTRUTURA.find((t) => t.value === tipo)?.um ?? 'Departamento';
/** Agrupa por tipo, pela ordem Departamentos, Ministérios, Órgãos (só os grupos com itens). */
export const porTipo = <T extends { tipo?: TipoEstrutura }>(lista: T[]) =>
  TIPOS_ESTRUTURA.map((t) => ({ ...t, itens: lista.filter((d) => (d.tipo ?? 'DEPARTAMENTO') === t.value) })).filter((g) => g.itens.length);

export interface Departamento {
  id: number;
  nome: string;
  tipo: TipoEstrutura;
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
  { campo: 'assistente', nome: 'Observador' },
] as const;
export type Cargo = (typeof CARGOS)[number]['campo'];
