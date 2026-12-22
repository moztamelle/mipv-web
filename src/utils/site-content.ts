/**
 * Conteúdo do site público.
 *
 * TEMPORÁRIO: tudo neste ficheiro é provisório (textos, nomes, números, horários, contactos e as imagens
 * em /public/temp) e deve ser substituído pelas informações verdadeiras da igreja.
 *
 * Os eventos, as pregações e as filiais verdadeiros vêm da API. Enquanto
 * houver poucos, o site completa as listas com os EXEMPLOS abaixo, para nenhuma secção ficar vazia.
 * Antes de publicar o site, ponha MOSTRAR_EXEMPLOS = false: assim só aparecem os dados verdadeiros.
 */
export const MOSTRAR_EXEMPLOS = true;

const img = (nome: string) => `/temp/${nome}.svg`;

export const SITE = {
  lema: 'Uma família unida pela Palavra, que transforma vidas.',
  convite: 'Seja bem-vindo(a). Venha adorar connosco, crescer na fé e fazer parte da família MIPV.',
  versiculo: { texto: 'Lâmpada para os meus pés é a tua palavra, e luz para o meu caminho.', ref: 'Salmos 119:105' },

  slides: [
    { imagem: '/images/home/web/1.png', posicao: '62% 18%', titulo: 'Bem-vindo(a) à família MIPV', texto: 'Um lugar para adorar, crescer na Palavra e servir com amor.' },
    { imagem: '/images/home/web/2.jpg', posicao: 'center 40%', titulo: 'A Palavra que transforma', texto: 'Ensino bíblico claro e prático, para toda a semana.' },
    { imagem: '/images/home/web/3.png', posicao: '72% 22%', titulo: 'Há lugar para si', texto: 'Crianças, jovens, casais e famílias: venha como está.' },
  ],

  numeros: [
    { valor: '18', label: 'anos de ministério' },
    { valor: '40+', label: 'eventos por ano' },
  ],

  /** Imagem do topo de cada página (TEMPORÁRIO: fotografias do Início, trocar depois). posicao = parte da foto que fica visível. */
  topos: {
    sobre: { imagem: '/images/home/web/1.jpg', posicao: '62% 12%' },
    agenda: { imagem: '/images/home/web/2.jpg', posicao: 'center 35%' },
    pregacoes: { imagem: '/images/home/web/3.jpg', posicao: '72% 15%' },
    galeria: { imagem: '/images/web/welcome.jpg', posicao: 'center 30%' },
    contactos: { imagem: '/images/home/web/2.jpg', posicao: 'center 60%' },
  },

  boasVindas: {
    imagem: '/images/web/welcome.jpg',
    titulo: 'Uma igreja para toda a família',
    texto: [
      'O Ministério Internacional Palavra de Vida é uma igreja cristã que acredita no poder da Palavra de Deus para transformar pessoas, famílias e comunidades.',
      'Reunimo-nos para adorar, aprender a Bíblia, orar uns pelos outros e servir a cidade com amor. Seja qual for a sua história, aqui encontra uma família.',
    ],
    assinatura: 'Ap. Mateus Mutola,PhD',
  },

  /**
   * indisponivel: true mostra o aviso "Indisponível no momento" no culto. Quando o culto voltar, ponha false.
   */
  cultos: [
    { dia: 'Domingo', hora: '09h00', nome: 'Culto de Glória', texto: 'Louvor, Palavra e comunhão para toda a família. Há escola bíblica para as crianças.', cor: 'violet', indisponivel: false },
    { dia: 'Quarta-feira', hora: '18h00', nome: 'Estudo Bíblico', texto: 'Aprofundar a Palavra em conjunto, livro a livro.', cor: 'teal', indisponivel: true },
    { dia: 'Sexta-feira', hora: '18h00', nome: 'Estudo Bíblico', texto: 'Estudo da Palavra e oração, para terminar a semana com fé.', cor: 'coral', indisponivel: true },
  ],

  /** Imagem do topo da página de contactos. */
  visite: {
    imagem: img('visite'),
  },


  testemunhos: [
    { texto: 'Cheguei à igreja num momento difícil e encontrei uma família que orou comigo e me ajudou a recomeçar.', nome: 'Marta S.', info: 'Membro há 4 anos' },
    { texto: 'Os nossos filhos adoram o ministério infantil. Aprendem a Bíblia com alegria e fizeram amigos para a vida.', nome: 'Carlos e Joana M.', info: 'Membros há 6 anos' },
    { texto: 'Nos encontros de jovens descobri o meu chamado. Hoje sirvo no louvor e ajudo outros a conhecerem Jesus.', nome: 'Délcio N.', info: 'Ministério de Louvor' },
  ],

  sobre: {
    historia: {
      imagem: img('historia'),
      texto: [
        'O MIPV nasceu em 2011, numa pequena sala em Maputo, com um grupo de doze pessoas que se reuniam para orar e estudar a Bíblia.',
        'Com o tempo, a casa ficou pequena: vieram famílias, jovens e crianças, e a igreja começou a servir os bairros à volta com acções sociais e evangelismo.',
        'Hoje somos uma igreja com várias filiais e uma só visão: levar a Palavra de Vida a cada pessoa, família e cidade.',
      ],
    },
    marcos: [
      { ano: '2008', texto: 'Primeiro culto, numa sala alugada, com 12 pessoas.' },
      { ano: '2014', texto: 'Inauguração do templo da Sede.' },
      { ano: '2017', texto: 'Abertura da primeira filial fora de Maputo.' },
      { ano: '2020', texto: 'Cultos transmitidos online durante a pandemia.' },
      { ano: '2024', texto: 'Lançamento do projecto social "Mãos que Servem".' },
      { ano: '2026', texto: 'Aplicação MIPV para os membros e as famílias.' },
    ],
    pilares: [
      { titulo: 'Missão', texto: 'Anunciar o Evangelho e fazer discípulos que vivam a Palavra no dia-a-dia.', cor: 'violet' },
      { titulo: 'Visão', texto: 'Ser uma igreja presente em cada cidade, com famílias firmes na fé e prontas a servir.', cor: 'teal' },
      { titulo: 'Valores', texto: 'Palavra, oração, comunhão, serviço e amor ao próximo.', cor: 'coral' },
    ],
    crencas: [
      { titulo: 'A Bíblia', texto: 'Cremos que a Bíblia é a Palavra de Deus, inspirada e suficiente para a fé e a vida.' },
      { titulo: 'Deus', texto: 'Cremos num só Deus, eternamente existente em três pessoas: Pai, Filho e Espírito Santo.' },
      { titulo: 'Jesus Cristo', texto: 'Cremos que Jesus morreu pelos nossos pecados e ressuscitou, e que a salvação é pela graça, mediante a fé.' },
      { titulo: 'O Espírito Santo', texto: 'Cremos que o Espírito Santo habita no crente, o capacita e o guia em toda a verdade.' },
      { titulo: 'A Igreja', texto: 'Cremos que a Igreja é o corpo de Cristo, chamada a adorar, ensinar, servir e anunciar o Evangelho.' },
      { titulo: 'A esperança', texto: 'Cremos no regresso de Jesus Cristo e na vida eterna com Deus.' },
    ],
    lideranca: [
      { nome: 'Ap. Mateus Mutola,PhD', cargo: 'Pastor Presidente', texto: 'Fundador do ministério. Dedica-se ao ensino da Palavra e ao cuidado das famílias.', cor: 'violet' },
      { nome: 'Pra. Lila Sitoe', cargo: 'Pastora', texto: 'Lidera o ministério de mulheres e o aconselhamento familiar.', cor: 'rose' },
      { nome: 'Pr. Haniel Maposse', cargo: 'Pastor Auxiliar', texto: 'Responsável pelo ensino bíblico e pela formação de líderes.', cor: 'teal' },
    ],
  },

  /** Exemplos para completar a agenda enquanto há poucos eventos verdadeiros. */
  eventos: [
    { titulo: 'Conferência de Jovens 2027', data: '2027-02-12T17:00:00', local: 'Templo da Sede', imagem: img('evento-4'), texto: 'Três dias de louvor, ensino e comunhão para jovens de todas as filiais.' },
    { titulo: 'Retiro de Casais', data: '2027-03-06T09:00:00', local: 'Centro de Retiros da Namaacha', imagem: img('evento-3'), texto: 'Um fim-de-semana para fortalecer o casamento, com palestras e momentos a dois.' },
    { titulo: 'Vigília de Oração', data: '2027-01-29T21:00:00', local: 'Templo da Sede', imagem: img('evento-2'), texto: 'Uma noite inteira de oração e adoração pela igreja e pela nação.' },
    { titulo: 'Festa das Crianças', data: '2027-06-01T14:00:00', local: 'Pátio da Sede', imagem: img('evento-6'), texto: 'Jogos, teatro, música e lanche para as crianças e as famílias.' },
    { titulo: 'Acção Social no Bairro', data: '2027-01-23T08:00:00', local: 'Bairro de Magoanine', imagem: img('evento-5'), texto: 'Distribuição de cestas básicas e rastreio de saúde gratuito.' },
    { titulo: 'Culto de Gratidão', data: '2027-01-10T09:00:00', local: 'Templo da Sede', imagem: img('evento-1'), texto: 'Um culto especial para agradecer a Deus por tudo o que fez no ano que passou.' },
  ],

  /** Exemplos para completar as pregações enquanto há poucas verdadeiras. */
  pregacoes: [
    { titulo: 'Firmes na Palavra', pregador: 'Pr. António Mabunda', data: '2026-12-13', serie: 'Raízes', tipo: 'VIDEO', imagem: img('pregacao-1'), passagem: 'Mateus 7:24-27' },
    { titulo: 'A cruz que nos dá vida', pregador: 'Pr. Daniel Cossa', data: '2026-12-06', serie: 'Raízes', tipo: 'VIDEO', imagem: img('pregacao-2'), passagem: 'Gálatas 2:20' },
    { titulo: 'Luz no meio da escuridão', pregador: 'Pra. Helena Mabunda', data: '2026-11-29', serie: 'Esperança', tipo: 'AUDIO', imagem: img('pregacao-3'), passagem: 'João 8:12' },
    { titulo: 'O fogo do Espírito', pregador: 'Pr. António Mabunda', data: '2026-11-22', serie: 'Esperança', tipo: 'VIDEO', imagem: img('pregacao-4'), passagem: 'Actos 2:1-4' },
    { titulo: 'Amar como Jesus amou', pregador: 'Ev. Sara Nhantumbo', data: '2026-11-15', serie: 'Família', tipo: 'AUDIO', imagem: img('pregacao-5'), passagem: '1 João 4:7-12' },
    { titulo: 'Ide por todo o mundo', pregador: 'Pr. Daniel Cossa', data: '2026-11-08', serie: 'Missão', tipo: 'VIDEO', imagem: img('pregacao-6'), passagem: 'Marcos 16:15' },
  ],

  galeria: [
    { imagem: img('galeria-1'), legenda: 'Culto de Glória' },
    { imagem: img('galeria-2'), legenda: 'Ministério de Louvor' },
    { imagem: img('galeria-3'), legenda: 'Encontro de famílias' },
    { imagem: img('galeria-4'), legenda: 'Festa das Crianças' },
    { imagem: img('galeria-5'), legenda: 'Escola bíblica' },
    { imagem: img('galeria-6'), legenda: 'Acção social' },
    { imagem: img('galeria-7'), legenda: 'Conferência de Jovens' },
    { imagem: img('galeria-8'), legenda: 'Inauguração da filial' },
    { imagem: img('galeria-9'), legenda: 'Culto ao ar livre' },
    { imagem: img('galeria-10'), legenda: 'Vigília de oração' },
    { imagem: img('galeria-11'), legenda: 'Natal solidário' },
    { imagem: img('galeria-12'), legenda: 'Café depois do culto' },
  ],

  /** Exemplos para completar as filiais enquanto há poucas verdadeiras. */
  filiais: [
    { nome: 'Filial da Matola', morada: 'Av. de Moçambique, Matola', contacto: '+258 84 000 0001', horario: 'Domingos, 09h00' },
    { nome: 'Filial da Beira', morada: 'Bairro da Ponta Gêa, Beira', contacto: '+258 84 000 0002', horario: 'Domingos, 10h00' },
  ],

  app: {
    titulo: 'A igreja no seu telemóvel',
    texto: 'Com a aplicação MIPV inscreve-se nos eventos, junta os seus filhos e outros tutelados, ouve as pregações e recebe os avisos da igreja.',
    pontos: ['Inscrições nos eventos', 'Pregações em vídeo e áudio', 'Avisos e lembretes', 'A sua família na igreja'],
    nota: 'Em breve na Play Store.',
  },

  contactos: {
    morada: 'Maputo, Sede Bairro Ferroviário, Paragem Salão',
    telefone: '+258 84 670 5479',
    whatsapp: '+258 83 776 3090',
    email: 'mipvmz@gmail.com',
    horario: [
      { dia: 'Segunda a sexta', hora: '09h00 às 16h00' },
      { dia: 'Sábado', hora: '09h00 às 12h00' },
      { dia: 'Domingo', hora: 'Durante os cultos' },
    ],
    redes: [
      { nome: 'Facebook', url: 'https://www.facebook.com/mipv2008?locale=pt_BR' },
      { nome: 'YouTube', url: 'https://www.youtube.com/@ministeriointernacionalpal7724' },
      { nome: 'Instagram', url: 'https://www.instagram.com/' },
    ],
    mapa: img('mapa'),
  },

  perguntas: [
    { p: 'Preciso de ser membro para ir a um culto?', r: 'Não. Todos são bem-vindos em todos os cultos, sem inscrição.' },
    { p: 'Há actividades para as crianças?', r: 'Sim. Aos domingos, durante o culto, as crianças dos 3 aos 12 anos têm a sua própria aula bíblica.' },
    { p: 'Como me torno membro?', r: 'Fale com a recepção depois do culto. Há uma classe de novos membros todos os meses.' },
    { p: 'Posso pedir oração ou uma visita?', r: 'Sim. Use a aplicação MIPV ou fale connosco pelo telefone ou WhatsApp.' },
    { p: 'Como posso servir na igreja?', r: 'Fale com os pastores depois do culto ou faça o pedido na aplicação MIPV.' },
  ],
};

export type Cor = 'violet' | 'teal' | 'coral' | 'sky' | 'rose' | 'gold' | 'green' | 'navy';
