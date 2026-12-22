/**
 * Conteúdo do site público. A visão, a missão, os valores e os princípios vêm do documento do ministério (data.txt).
 * Os eventos, as pregações e as filiais vêm da API.
 */

/** Imagens neutras para os eventos e as pregações que não têm cartaz nem capa. */
const capa = (nome: string) => `/temp/${nome}.svg`;
export const CAPAS = {
  evento: [1, 2, 3, 4, 5, 6].map((n) => capa(`evento-${n}`)),
  pregacao: [1, 2, 3, 4, 5, 6].map((n) => capa(`pregacao-${n}`)),
};

export const SITE = {
  lema: 'Transformar vidas através da Palavra de Deus.',
  versiculo: { texto: 'Lâmpada para os meus pés é a tua palavra, e luz para o meu caminho.', ref: 'Salmos 119:105' },

  slides: [
    { imagem: '/images/home/web/1.png', posicao: '62% 18%', titulo: 'Bem-vindo(a) à família MIPV', texto: 'Um lugar para adorar, crescer na Palavra e servir com amor.' },
    { imagem: '/images/home/web/2.jpg', posicao: 'center 40%', titulo: 'A Palavra que transforma', texto: 'A Palavra de Deus aplicada ao quotidiano, de forma prática e efectiva.' },
    { imagem: '/images/home/web/3.png', posicao: '72% 22%', titulo: 'Há lugar para si', texto: 'As pessoas são importantes para nós.' },
  ],

  /** Imagem do topo de cada página (TEMPORÁRIO: fotografias do Início, trocar depois). posicao = parte da foto que fica visível. */
  topos: {
    sobre: { imagem: '/images/home/web/1.png', posicao: '62% 12%' },
    agenda: { imagem: '/images/home/web/2.jpg', posicao: 'center 35%' },
    pregacoes: { imagem: '/images/home/web/3.png', posicao: '72% 15%' },
    contactos: { imagem: '/images/home/web/2.jpg', posicao: 'center 60%' },
    postagens: { imagem: '/images/home/web/1.png', posicao: 'center 30%' },
  },

  boasVindas: {
    imagem: '/images/web/welcome.jpg',
    titulo: 'Transformar vidas através da Palavra de Deus',
    texto: [
      'O Ministério Internacional Palavra de Vida proclama a Jesus, o Cristo, com simplicidade e no poder do Espírito Santo, como cabeça da igreja e Palavra manifesta de Deus.',
      'Queremos que a Palavra seja aplicável no quotidiano, de forma prática e efectiva. As pessoas são importantes para nós.',
    ],
    assinatura: 'Ap. Mateus Mutola, PhD',
  },

  /**
   * indisponivel: true mostra o aviso "Indisponível no momento" no culto. Quando o culto voltar, ponha false.
   */
  cultos: [
    { dia: 'Domingo', hora: '09h00', nome: 'Culto de Glória', texto: 'Louvor, adoração e a Palavra de Deus.', cor: 'violet', indisponivel: false },
    { dia: 'Quarta-feira', hora: '18h00', nome: 'Estudo Bíblico', texto: 'Estudo da Palavra de Deus.', cor: 'teal', indisponivel: true },
    { dia: 'Sexta-feira', hora: '18h00', nome: 'Estudo Bíblico', texto: 'Estudo da Palavra de Deus.', cor: 'coral', indisponivel: true },
  ],

  sobre: {
    visao: ['Transformar vidas através da Palavra de Deus.', 'Proclamar a habilidade da nova criatura.', 'Proclamar a liberdade financeira do crente.'],
    missao: 'Proclamar a Jesus, o Cristo, com simplicidade e poder do Espírito Santo, como cabeça da igreja e Palavra manifesta de Deus, de modo que esta seja aplicável no quotidiano de forma prática e efectiva.',
    valoresIntro: 'As pessoas são importantes para nós.',
    valores: [
      { nome: 'Palavra', texto: 'Viver uma vida vitoriosa em obediência à Palavra de Deus.', ref: 'Salmos 119:9-11; 105' },
      { nome: 'Ensinamento', texto: 'Compartilhar o que de Deus recebemos.', ref: 'II Tim. 3:16-17; 2:2' },
      { nome: 'Santidade', texto: 'Viver em santidade.', ref: 'I Pedro 1:15-16' },
      // A referência a I Coríntios está incompleta no documento original (12:8-1…): confirmar
      { nome: 'Serviço', texto: 'Usar dons e talentos para servir na obra de Deus.', ref: 'I Co. 12:8; Rm. 12:7; Ef. 4:11-12' },
      { nome: 'Oração', texto: 'Orar e interceder sempre.', ref: 'Col. 4:2; Fl. 1-5' },
      { nome: 'Adoração', texto: 'Louvor e adoração em espírito e em verdade, em todo o tempo.', ref: 'Salmos 34:1' },
      { nome: 'Social', texto: 'Praticar boas obras e servir em nome de Jesus Cristo.', ref: 'Ef. 2:10' },
      // O documento só indica as passagens bíblicas
      { nome: 'Saúde', texto: '', ref: 'Deuteronómio 7:15; Isaías 53:4-5; Salmos 91:10' },
    ],
    principios: [
      'Todas as coisas promulgadas no MIPV devem ser fundamentadas na Palavra de Deus.',
      'Rejeitar coisas que não estão firmemente baseadas na Bíblia, a Palavra de Deus.',
      'O MIPV acredita em princípios de lealdade.',
    ],
    // Nomes indicados pela igreja; o cargo vem do título de cada um
    lideranca: [
      { nome: 'Ap. Mateus Mutola, PhD', cargo: 'Presidente e Fundador', cor: 'violet' },
      { nome: 'Pra. Lila Sitoe', cargo: 'Pastora', cor: 'rose' },
      { nome: 'Pr. Haniel Maposse', cargo: 'Pastor', cor: 'teal' },
    ],
  },

  app: {
    titulo: 'A igreja no seu telemóvel',
    texto: 'Com a aplicação MIPV inscreve-se nos eventos, junta os seus filhos e outros tutelados, ouve as pregações e recebe os avisos da igreja.',
    pontos: ['Inscrições nos eventos', 'Pregações em vídeo e áudio', 'Avisos e lembretes', 'A sua família na igreja'],
    nota: 'Em breve na Play Store.',
  },

  contactos: {
    morada: 'Maputo, Sede Bairro Ferroviário, Paragem Salão',
    /** Localização da sede: a ligação partilhada pela igreja e o ponto no Bairro Ferroviário, para o mapa. */
    localizacao: {
      link: 'https://maps.app.goo.gl/zw64TNffZUTQev3A8?g_st=ac',
      mapa: 'https://maps.google.com/maps?q=-25.9149871,32.6153401&z=16&hl=pt-PT&output=embed',
    },
    telefone: '+258 84 670 5479',
    whatsapp: '+258 83 776 3090',
    email: 'mipvmz@gmail.com',
    redes: [
      { nome: 'Facebook', url: 'https://www.facebook.com/mipv2008?locale=pt_BR' },
      { nome: 'YouTube', url: 'https://www.youtube.com/@ministeriointernacionalpal7724' },
    ],
  },

  perguntas: [
    { p: 'Preciso de ser membro para ir a um culto?', r: 'Não. Todos são bem-vindos em todos os cultos, sem inscrição.' },
    { p: 'Há actividades para as crianças?', r: 'Sim. Aos domingos, durante o culto, as crianças até aos 11 anos têm o seu próprio estudo bíblico.' },
    { p: 'Como me torno membro?', r: 'Fale com a recepção depois do culto. Há uma classe de novos membros todos os meses.' },
    { p: 'Posso pedir oração ou uma visita?', r: 'Sim. Use a aplicação MIPV ou fale connosco pelo telefone ou WhatsApp.' },
    { p: 'Como posso servir na igreja?', r: 'Pode manifestar o seu interesse depois de se registar como membro do MIPV.' },
  ],
};

export type Cor = 'violet' | 'teal' | 'coral' | 'sky' | 'rose' | 'gold' | 'green' | 'navy';
