import type { Tone } from '@/components/Feedback';
import type { IconName } from '@/components/Icon';

export interface Registo {
  id: number;
  autor: string | null;
  autor_foto: string | null;
  acao: string;
  /** Nome do registo afectado (null se já foi eliminado sem guardar o nome). */
  alvo: string | null;
  entidade: string;
  entidade_id: number | null;
  detalhes: Record<string, unknown> | null;
  data: string;
}

/** Cada acção da API em palavras; o nome do registo vem a seguir. */
const FRASES: Record<string, string> = {
  REGISTAR_MEMBRO: 'registou o membro',
  EDITAR_MEMBRO: 'editou os dados de',
  ATIVAR_MEMBRO: 'activou',
  DESATIVAR_MEMBRO: 'desactivou',
  REGISTAR_TUTELADO: 'registou o tutelado',
  LIGAR_RESPONSAVEL: 'ligou um responsável a',
  CONVERTER_TUTELADO: 'converteu em membro',
  ATIVAR_CONTA: 'activou a conta de',
  PALAVRA_PASSE_TEMPORARIA: 'gerou uma palavra-passe temporária para',
  ELIMINAR_CONTA: 'eliminou definitivamente uma pessoa',
  RECUSAR_ELIMINACAO: 'recusou o pedido de eliminação de',
  ADICIONAR_ADMIN: 'tornou administrador',
  RETIRAR_ADMIN: 'retirou de administrador',
  CRIAR_FILIAL: 'criou a filial',
  EDITAR_FILIAL: 'editou a filial',
  ATIVAR_FILIAL: 'activou a filial',
  DESATIVAR_FILIAL: 'desactivou a filial',
  ELIMINAR_FILIAL: 'eliminou a filial',
  TRANSFERIR_MEMBROS: 'transferiu as pessoas da filial',
  CRIAR_DEPARTAMENTO: 'criou o departamento',
  EDITAR_DEPARTAMENTO: 'editou o departamento',
  ATIVAR_DEPARTAMENTO: 'activou o departamento',
  DESATIVAR_DEPARTAMENTO: 'desactivou o departamento',
  ELIMINAR_DEPARTAMENTO: 'eliminou o departamento',
  VALIDAR_SERVICO: 'validou o serviço de',
  REJEITAR_SERVICO: 'rejeitou o pedido de serviço de',
  ATRIBUIR_SERVICO: 'atribuiu um serviço a',
  TERMINAR_SERVICO: 'terminou o serviço de',
  CRIAR_EVENTO: 'criou o evento',
  EDITAR_EVENTO: 'editou o evento',
  PUBLICAR_EVENTO: 'publicou o evento',
  CANCELAR_EVENTO: 'cancelou o evento',
  CRIAR_POSTAGEM: 'criou a postagem',
  EDITAR_POSTAGEM: 'editou a postagem',
  PUBLICAR_POSTAGEM: 'publicou a postagem',
  RETIRAR_POSTAGEM: 'retirou do site e da app a postagem',
  ELIMINAR_POSTAGEM: 'eliminou a postagem',
  CRIAR_ANUNCIO: 'criou o anúncio',
  EDITAR_ANUNCIO: 'editou o anúncio',
  PUBLICAR_ANUNCIO: 'publicou o anúncio',
  RETIRAR_ANUNCIO: 'retirou da app o anúncio',
  ELIMINAR_ANUNCIO: 'eliminou o anúncio',
  INSCREVER_MEMBRO: 'inscreveu',
  RETIRAR_INSCRICAO: 'retirou a inscrição de',
  CRIAR_MULTIMEDIA: 'criou o conteúdo',
  EDITAR_MULTIMEDIA: 'editou o conteúdo',
  ELIMINAR_MULTIMEDIA: 'apagou o conteúdo',
  MULTIMEDIA_PUBLICADO: 'publicou o conteúdo',
  MULTIMEDIA_RASCUNHO: 'passou a rascunho o conteúdo',
  MULTIMEDIA_INATIVO: 'desactivou o conteúdo',
  CRIAR_TIPO_CULTO: 'criou o tipo de culto',
  EDITAR_TIPO_CULTO: 'editou o tipo de culto',
  CRIAR_SERIE: 'criou a série',
  EDITAR_SERIE: 'editou a série',
  ENVIAR_PEDIDO_ASSISTENCIA: 'enviou um pedido de assistência',
  ENVIAR_OCORRENCIA: 'reportou uma ocorrência',
  ENVIAR_SUGESTAO: 'enviou uma sugestão',
  ENVIAR_MENSAGEM_SITE: 'enviou uma mensagem pelo site',
  TRATAR_MENSAGEM: 'marcou uma mensagem como tratada',
  SOLICITAR_MEMBRESIA: 'solicitou a Prova de Membresia a todos',
  CONFIRMAR_MEMBRESIA: 'confirmou a membresia de',
  ELIMINAR_TUTELADO_MEMBRESIA: 'disse, na Prova de Membresia, que um tutelado já não faz parte da igreja',
  SUBMETER_DOCUMENTO: 'submeteu o documento',
  EDITAR_DOCUMENTO: 'editou o documento',
  ACEITAR_DOCUMENTO: 'aceitou o documento',
  DEIXAR_PENDENTE_DOCUMENTO: 'deixou pendente o documento',
  DESCARTAR_DOCUMENTO: 'descartou o documento',
  REATIVAR_DOCUMENTO: 'reactivou o documento',
  CRIAR_TIPO_DOCUMENTO: 'criou o tipo de documento',
  EDITAR_TIPO_DOCUMENTO: 'editou o tipo de documento',
  REABRIR_MENSAGEM: 'reabriu uma mensagem',
};

/** Acção sem frase definida: mostra o código legível em vez de nada. */
export const frase = (acao: string) => FRASES[acao] ?? acao.toLowerCase().replace(/_/g, ' ');

/** Cor e símbolo por género de acção; a primeira regra que servir ganha. */
const MARCAS: [RegExp, Tone, IconName][] = [
  [/^(ELIMINAR|CANCELAR|REJEITAR|RETIRAR)_/, 'danger', 'x'],
  [/^(DESATIVAR|RECUSAR|TERMINAR|REABRIR)_|_(INATIVO|RASCUNHO)$/, 'neutral', 'minus'],
  [/^(ENVIAR_OCORRENCIA|PALAVRA_PASSE)/, 'warning', 'warning'],
  [/^ENVIAR_PEDIDO/, 'violet', 'message'],
  [/^ENVIAR_SUGESTAO/, 'info', 'bulb'],
  [/^ENVIAR_MENSAGEM_SITE/, 'neutral', 'mail'],
  [/^(EDITAR|TRANSFERIR|CONVERTER|LIGAR)_/, 'info', 'pencil'],
  [/^(CRIAR|REGISTAR|ADICIONAR|ATRIBUIR|INSCREVER|SUBMETER)_/, 'success', 'plus'],
];

export const marca = (acao: string): { tone: Tone; icon: IconName } => {
  const regra = MARCAS.find(([re]) => re.test(acao));
  return regra ? { tone: regra[1], icon: regra[2] } : { tone: 'success', icon: 'check' };
};
