# Site MIPV: resolução das imagens

19 de Dezembro de 2026

## Resumo

As imagens grandes de fundo (destaque do Início e topo das páginas) devem ter **1920 × 1080 px ou mais, em 16:9**. As restantes vão de 1200 a 1600 px de largura. Os tamanhos abaixo já contam com ecrãs de alta densidade (2×), para a imagem não ficar desfocada.

| Imagem | Onde aparece | Tamanho recomendado | Mínimo | Proporção | Tamanho no ecrã (1920 px) |
| --- | --- | --- | --- | --- | --- |
| Destaque do Início (3 imagens) | Início, fundo do topo | 2400 × 1350 px | 1920 × 1080 px | 16:9 | 1905 × 780 px |
| Topo das páginas | Sobre nós, Agenda, Pregações, Galeria, Contactos | 1920 × 1080 px | 1600 × 900 px | 16:9 | 1905 × 492 px |
| Boas-vindas | Início, ao lado de "Uma igreja para toda a família" | 1200 × 1020 px | 1000 × 850 px | 1,18:1 | 556 × 472 px |
| Cartaz de evento ou anúncio | Agenda, Início, página do evento | 1600 × 900 px | 1280 × 720 px | 16:9 | 718 × 404 px |
| Capa de pregação | Pregações, Início, leitor de áudio | 1280 × 720 px | 960 × 540 px | 16:9 | 376 × 212 px |
| Fotografia da galeria | Galeria, Início | 1600 × 1200 px | 1200 × 900 px | 4:3 | de 283 × 200 a 582 × 416 px |
| Mapa | Contactos | 1600 × 1100 px | 1260 × 866 px | 16:11 | 626 × 431 px |

## Destaque do Início (3 imagens que passam)

Use **2400 × 1350 px (16:9)**; o mínimo é 1920 × 1080 px. A imagem ocupa a largura toda do ecrã e o site corta-a para encher o espaço, por isso nunca se vê inteira.

- **Computador (1920 px):** o espaço tem 1905 × 780 px. Cortam-se cerca de 13% em cima e 13% em baixo.
- **Telemóvel (390 px):** o espaço tem 390 × 648 px. Só se vê a faixa do meio, cerca de um terço da largura.
- **Texto por cima:** o título e os botões ficam à esquerda, sobre um véu escuro que vai clareando para a direita.

Como escolher a fotografia:

- Ponha o assunto principal (pessoas, púlpito, cruz) **no centro ou um pouco à direita**, longe das bordas.
- Deixe o lado esquerdo mais calmo, sem rostos nem texto, porque fica tapado pelo título.
- Não use imagens com texto escrito: no telemóvel ficam cortadas.

No ficheiro de conteúdo, são os campos `slides[0].imagem`, `slides[1].imagem` e `slides[2].imagem`.

## Topo das páginas interiores

Use **1920 × 1080 px (16:9)**; o mínimo é 1600 × 900 px. A fotografia ocupa a largura toda do topo e é cortada para o encher, com um véu azul-escuro por cima, mais forte à esquerda, para o título se ler bem.

- **Computador (1366 px):** o topo tem cerca de 1366 × 490 px. Corta-se bastante em cima e em baixo.
- **Telemóvel (390 px):** o topo tem cerca de 390 × 424 px. Só se vê uma faixa vertical da fotografia.

Ponha o assunto principal **ao centro ou à direita** e deixe o lado esquerdo calmo, porque fica sob o título.

As imagens estão no campo `topos` de `src/utils/site-content.ts`, uma por página. Cada uma tem `imagem` (o caminho) e `posicao` (a parte da fotografia que fica visível, por exemplo `'center 30%'`).

| Página | Campo |
| --- | --- |
| Sobre nós | `topos.sobre` |
| Agenda | `topos.agenda` |
| Pregações | `topos.pregacoes` |
| Galeria | `topos.galeria` |
| Contactos | `topos.contactos` |

Hoje usam, temporariamente, as fotografias do Início e de boas-vindas.

## Outras imagens

Todas são cortadas para encher o espaço: centre o assunto e deixe margem à volta.

- **Boas-vindas (Início):** 1200 × 1020 px, quase quadrada (1,18:1). Aparece com 556 × 472 px ao lado do texto e tem um selo dourado "Desde 2011" no canto inferior direito. Campo `boasVindas.imagem`.
- **Cartazes dos eventos e anúncios:** 1600 × 900 px (16:9), mínimo 1280 × 720 px. Carregam-se na administração, que obriga ao corte 16:9. O maior tamanho no ecrã é 718 × 404 px, na página do evento. A data aparece num quadrado branco no canto superior esquerdo do cartão: não ponha aí nada importante.
- **Capas das pregações:** 1280 × 720 px (16:9). Carregam-se na administração. Nos vídeos do YouTube, se não houver capa, o site usa a miniatura do próprio YouTube. O botão de tocar fica no centro e a etiqueta "Áudio" ou "Vídeo" no canto inferior direito.
- **Galeria:** 1600 × 1200 px (4:3), mínimo 1200 × 900 px. O mosaico mistura quadros grandes (582 × 416 px), altos (283 × 416 px) e largos (582 × 200 px), por isso cada foto aparece cortada de forma diferente. Ao clicar, abre inteira. A legenda fica em baixo, sobre uma sombra. Campos `galeria[n].imagem` e `galeria[n].legenda`.
- **Mapa (Contactos):** 1600 × 1100 px (16:11). Aparece com 626 × 431 px e tem o horário da secretaria por cima, no canto inferior direito. Campo `contactos.mapa`. Em vez de uma imagem, o mapa pode ser um mapa do Google Maps metido na página, se a igreja preferir.

## Formato, peso e onde substituir

Guarde as fotografias em **JPG (qualidade 80%) ou WebP**. Use PNG só para imagens com transparência, como o logótipo.

| Imagem | Peso máximo por ficheiro |
| --- | --- |
| Destaque do Início | 500 KB |
| Topo das páginas | 400 KB |
| Cartazes, capas, galeria, boas-vindas, mapa | 250 KB |

Ficheiros mais pesados deixam o site lento no telemóvel, sobretudo com dados móveis.

Onde se trocam:

1. **Imagens fixas do site** (destaque, topos, boas-vindas, galeria, mapa): copie os ficheiros para a pasta `mipv-web/public/images` (ou outra dentro de `public`) e altere os nomes no ficheiro `mipv-web/src/utils/site-content.ts`, nos campos indicados acima.
2. **Cartazes dos eventos e anúncios, e capas das pregações:** carregam-se na administração, em cada evento, anúncio ou pregação. Não é preciso mexer no código.

As imagens que estão hoje em `public/temp` são ilustrações provisórias. Podem ser apagadas depois de trocadas.
