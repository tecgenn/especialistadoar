# ADR-0026 — Direção da home da Fase 13: "Boletim de ar"

## Status

Aceito (Fase 13 — spec `.scratch/especialista-do-ar/spec-fase13.md`, tickets 111–117).

## Contexto

A Fase 12 entregou o sistema "instrumento de climatização" (ADR-0025): chão quase branco,
hairlines, mono para medir, serifa só na leitura, azul-frio como ação e ciano como sinal. O
sistema é correto, mas o produto avaliou a home como **sem vida**: cabeçalho de uma linha,
hero tipográfico claro e plano, um CTA que repete a ação do simulador, cartões de aparelhos e
de análises com imagens cortadas e duas listas de `<details>` de largura inteira (FAQ e
metodologia) que alongam a página sem narrativa. O pedido é explícito: a home pode ser
redesenhada de verdade — cores, fontes, ícones, imagens, layout — desde que a documentação
acompanhe.

Também há uma duplicação acumulada: "Aparelhos em destaque" só mostra modelos com Análise e/ou
Oferta. Com duas Análises publicadas, a seção repete os mesmos dois modelos que "Análises em
destaque" já mostra com fotografia real. Como as Ofertas existem apenas para Aparelhos com
Análise (ADR-0023), a vitrine não acrescenta decisão nem receita.

## Decisão

A home da Fase 13 abandona a superfície clara e uniforme do resto do site e adota uma direção
própria, editorial, chamada **"Boletim de ar"**: a primeira tela é um **campo atmosférico
escuro** com curvas de nível de ar, uma leitura grande em mono e uma manchete em serifa de
display; o resto da página alterna prancha clara e abas. As regras:

1. **Ritmo escuro → claro → claro.** O hero usa o campo profundo
   (`--profundo`, petróleo-azulado quase preto) com texto marfim. O miolo (Análises e Abas)
   usa papel quente (`--papel`) e giz. O rodapé usa o tom mais fundo (`--tinta`). A home passa
   a ter começo, meio e fim visíveis — o que o resto do site não precisa ter.
2. **Campo de ar como assinatura.** O hero recebe um fundo full-bleed feito de curvas de
   contorno (SVG inline, hairline translúcida), uma lavagem radial fria e um grão sutil. As
   curvas derivam lentamente (24 s) e a luz respira (18 s), desligadas em
   `prefers-reduced-motion`. O fundo é decorativo (`aria-hidden`), não carrega dado e não se
   repete em nenhuma outra rota.
3. **Serifa de display (revista em 2026-12-02).** Entra **Fraunces Variable** para manchetes (H1 do hero, títulos de
   seção e títulos de cartão editorial), com eixo óptico grande. A grotesca continua operando
   (navegação, botões, tabela, formulários), a serifa de leitura continua explicando (corpo) e
   o mono continua medindo. O H1 do hero ganha escala e voz; não é a mesma fonte do resto.
4. **Um acento quente.** Além do azul-frio de ação e do ciano de sinal, a paleta da home ganha
   **âmbar de sol** (`--sol`, `#E7A33E`) para o seletor de incidência e para marcas gráficas
   do campo escuro. Ele nunca é usado em dado oficial, em Classe energética nem em alerta.
5. **O console do ambiente substitui o CTA do hero.** O botão "Encontrar meu ar ideal" sai. O
   simulador de área e sol é a ação da primeira tela e já termina em duas ações contextuais
   ("Continuar no Assistente" e "Ver aparelhos de N BTU/h"). O hero não ganha um segundo
   caminho para o mesmo destino.
6. **A vitrine de aparelhos sai; a Análise fica (revisado no grill, ticket 114).** A decisão
   original retirava "Aparelhos em destaque" (tickets 96/107), mas o grill da Fase 13 inverteu:
   a home fica com **uma única vitrine de produto**, "Aparelhos em destaque", e sai a grade de
   "Análises em destaque". Um **Aparelho em destaque** exige Análise publicada (com imagem de
   abertura) **e** ao menos uma Oferta; o cartão usa a foto e a leitura da Análise, a prancha e
   os dados do Aparelho e a Oferta como ação. Foto e título levam à Análise; o selo da loja +
   "Ver oferta" levam ao afiliado; "Ver ficha técnica" leva ao Aparelho. O teto é de 3 por
   capacidade, os três mais recentes em Análise, com "Ver todos de N BTU/h" para a tabela.
   A seção de Análises continua como única entrada de produto editorial, com `imagemFoco` no
   frontmatter; a Oferta continua só onde há Análise. (Detalhe na "Revisão do grill", abaixo.)
7. **Navegação com identidade e menu no celular.** Cabeçalho sobre o campo escuro do hero
   (transparente) que vira barra sólida sticky ao rolar, com símbolo da marca, ícones
   funcionais por seção e estado ativo evidente. Abaixo de 900 px a faixa horizontal dá lugar a
   um menu sanduíche com painel, alvos de 56 px, fechamento por `Esc` e sem rolagem horizontal.
8. **FAQ e metodologia em abas, uma coluna.** Um controle segmentado alterna as duas listas de
   `<details>` na mesma coluna de leitura. O texto publicado e o `FAQPage` não mudam.
9. **Faixa final de catálogo.** Depois das abas, uma faixa escura devolve o caminho para a
   base inteira e para o comparador, fechando a página com uma ação clara.

## Razões

- A home pede emoção antes de pedir comparação. Um campo escuro com ar em movimento dá
  atmosfera e faz a leitura em mono brilhar; a manchete em serifa dá voz editorial a um site
  cuja substância é exatamente editorial e técnica.
- O contraste escuro/claro/escuro resolve "sem vida" sem cair em SaaS, vidro ou cartão
  flutuante: o material continua hairline, grade e tinta, só que em escala ambiente.
- Menos seções e mais sequência devolvem foco: console → leituras → dúvidas → catálogo.
- A regra comercial fica mais simples: só existe Oferta onde existe Análise, e a home só
  mostra Oferta dentro de um cartão de Análise.

## Consequências

- Tokens novos (`--profundo`, `--profundo-2`, `--marfim`, `--sol`, `--ar-linha`,
  `--ar-linha-forte`, `--veu-frio`) e um token de movimento da atmosfera; a home deixa de ser
  estritamente clara.
- Uma família tipográfica nova (Fraunces Variable) e um orçamento de fontes revisado.
- `HomeDestaques.astro`, o seletor de capacidade e os helpers de destaque por capacidade saem.
- `CabecalhoDeSecao` ganha uma variante para campo escuro; o cabeçalho e o rodapé ganham marca.
- Scripts inline pequenos: menu mobile e abas. Nenhuma ilha nova além do console já existente.
- `DESIGN.md` é atualizado em cada ticket, no mesmo commit. Seções "Hero", "Cabeçalho",
  "Aparelhos em destaque", "Análises em destaque", "Perguntas frequentes" e "Metodologia" são
  reescritas para a nova direção; os "Don'ts" passam a permitir a atmosfera e a proibir sua
  repetição fora da home.
- O resto do site **não** muda nesta fase: catálogo, ficha, comparação, Assistente, Análises e
  institucionais continuam com o sistema da Fase 12. A home é uma exceção declarada, não uma
  segunda linguagem para todas as páginas.

## Revisão (2026-12-02)

A direção revisou a decisão 3 e o símbolo da marca depois do ticket 111:

- O H1 e os títulos da home passam a usar a **Schibsted Grotesk**, a mesma grotesca da
  interface. O Fraunces não abre uma família de display: fica restrito à assinatura do nome
  no cabeçalho (e ao rodapé, quando ele chegar), em `opsz` 16. O argumento de "voz própria"
  não compensou a leitura de fonte estranha no texto que carrega a página.
- O losango desenhado no #111 sai do cabeçalho e não é substituído por placeholder; o próximo
  logo da marca entra em ticket próprio.
- O campo profundo deixa o petróleo esverdeado e passa a um azul de ar (`#0A2E4D`, alto
  `#12405F`), mantendo marfim ≥ 12:1, mudo escuro ≥ 4,5:1 e a barra ciano ≥ 3:1.
- O pré-carregamento passa do Fraunces para a Schibsted, que é a fonte do LCP textual da home.

O restante da decisão (campo, console e atmosfera) permanece; a vitrine e o acento são refeitos na revisão do grill abaixo.

## Revisão do cartão (2026-12-05)

O cartão de Aparelho em destaque fica menor e separa leitura e compra em botões:

- O lead da seção perde "e oferta" e o resumo da Análise sai do cartão; o título da
  Análise passa a `--texto-ui` e deixa de ser link.
- O centro do cartão é uma **placa de dados** com fundo `--mineral` (marca em
  logotipo, modelo, capacidade, IDRS, Classe), com o rótulo antes do valor.
- Abaixo do título, **dois botões iguais lado a lado**: "Ver análise" e "Ver ficha
  técnica", com hover de `--mineral`. A Oferta ganha uma faixa de largura inteira,
  com o badge da loja à esquerda e "Ver oferta" como botão primário à direita.
- A foto deixa de ser link e o cartão não tem hover de borda, sublinhado nem zoom:
  o retorno de hover vive só nos botões.

## Revisão do cartão (2026-12-05, segunda): o cartão padronizado

O produto pediu uma revisão sobre a anterior; os cartões passam a ter a mesma
geometria, e o cartão fica pronto para fotos num padrão único de dimensão:

- O **título da Análise sai do cartão**: ele fica em três blocos (foto, placa e
  ações + Oferta), e o caminho para a leitura continua em "Ver análise".
- A **foto** ocupa um quadro de altura fixa (`clamp(9rem, 34vw, 11rem)`) com
  hairline, raio de 4 px e fundo giz, e a imagem entra inteira
  (`object-fit: contain`): o quadro não muda de altura com o recorte do arquivo.
  As fotos ainda serão reexportadas num mesmo padrão de tamanho; o quadro não
  depende disso.
- A **placa** vira uma grade de duas colunas com linhas fixas: marca, modelo e
  capacidade na largura inteira, **IDRS e Classe fechando a placa na mesma linha**
  (IDRS à esquerda, Classe à direita), e o modelo com o **rótulo acima do
  valor** na linha inteira, para o serial não quebrar no meio do número.
- O **logotipo da marca** entra numa caixa fixa de 60 × 20 px com
  `object-fit: contain` e alinhado à esquerda: os `viewBox` oficiais vão de 2,4:1
  (LG) a 5,9:1 (Samsung), e era a proporção do arquivo que fazia uma marca
  parecer maior que a outra.
- O **badge da loja** cresce para a **mesma altura do botão (44 px)**, com o logo
  de 20 px; "Ver oferta" sobe para `--texto-ui` e peso 600, troca o azul-frio
  escuro pela **brisa** (`--brisa` com texto `--tinta`, o par do chip ativo do
  console) e a seta pequena dá lugar a um **ícone de etiqueta desenhado** de
  18 px, no mesmo traço de 1,8 px.
- Consequência: dois cartões lado a lado — um de 9.000 BTU/h e outro de
  12.000 BTU/h, um com modelo de 23 caracteres e outro de 31, uma marca de 2,4:1
  e outra de 5,9:1 — ficam com a **mesma altura** e o mesmo ritmo em 320, 640,
  768, 1024 e 1440 px.

## Revisão do grill (2026-12-02)

Depois do #111, o produto revisou a vitrine e a paleta no grill da fase:

- **A vitrine única é de Aparelhos, não de Análises.** A decisão 6 é invertida: "Análises em
  destaque" sai da home e "Aparelhos em destaque" fica. Um **Aparelho em destaque** exige
  Análise publicada (com imagem de abertura) **e** ao menos uma Oferta; o cartão usa a foto e a
  leitura da Análise, a prancha e os dados do Aparelho e a Oferta como ação. Foto e título levam
  à Análise; o selo da loja + "Ver oferta" levam ao afiliado; "Ver ficha técnica" leva ao
  Aparelho. O teto é de 3 por capacidade, os três mais recentes em Análise, com "Ver todos de
  N BTU/h" para a tabela.
- **A paleta é "brisa fria", sem âmbar.** A decisão 4 é refeita: o campo passa a `#082A45`
  (alto `#0F3D5C`) e o acento de brisa (`#9FE3D8`) entra no chip de sol, no console e nos
  detalhes do campo. O `--sol` não existe; o âmbar lia como calor/alerta. O H1 e os títulos já
  estavam na grotesca; o Fraunces fica só na assinatura.
- **A grade é de cartões iguais.** O "primeiro cartão em duas colunas" do #114 antigo não se
  aplica: dentro da capacidade os cartões são equivalentes, em fileira cheia. A hierarquia é a
  capacidade, não um modelo; não há ranking.
- **PageSpeed mobile 100/100 é piso.** A home publicada antes da fase tem a nota máxima (linha
  de base declarada em 2026-12-02); o #116 mede antes e depois e a fase não fecha se o score
  cair ou se LCP/CLS/TBT/bytes piorarem.

## Nota do adendo (2026-12-06): o cartão do hero

O adendo "vitrines curadas" (#117–#124) completa a primeira tela com o **Cartão de
Aparelho** no espaço livre do hero. A decisão mantém a hierarquia do #113: o console
continua sendo a única ação e a única região viva; o cartão é uma **prateleira
editorial** da seleção de vitrines, não um segundo CTA nem um espelho de todas as
capacidades.

- No desktop, ao lado do console e abaixo do lead, aparece **um Aparelho por
  capacidade monitorada** (hoje 9.000, 12.000, 18.000, 24.000, 30.000 e 36.000 BTU/h),
  com largura máxima de 22 rem e foto num quadro próprio, menor que o da vitrine
  (largura de 20 rem e cartão `compacto` uniforme desde a revisão de 2026-12-16). A
  prova de confiança desce para **abaixo do card** e a borda inferior do card fecha na
  mesma linha da borda inferior do console em qualquer largura desktop (correção de
  2026-12-08: o card estica na linha da sobra e a foto é a única peça elástica). O
  mobile não recebe o card: ele fica `display: none` e a foto real nem é baixada.
- Todos os cards monitorados vão no HTML. O de 12.000 nasce visível; os demais ficam
  `hidden` e com `lazy`, para a troca não depender de hidratação.
- O console emite `capacidade-hero` no primeiro render e a cada mudança. Um script
  inline troca o card por **crossfade de 180 ms, só de `opacity`**, com o quadro
  parado. Sem carrossel, setas, arraste, autoplay ou flip; com movimento reduzido a
  troca é instantânea.
- Capacidade fora das chaves monitoradas ou com **chave `null`**: o card não troca e
  recebe o esmaecido. O esmaecido é do material (foto e faixa), nunca do texto — a
  placa e os botões seguem com AA e operáveis.
- A **vitrine curada** completa a decisão: `selecao.json` escolhe os Aparelhos da
  home e do Assistente (até 3 por capacidade) e do catálogo (até 3 globais, sem
  foto), e uma lista preenchida é soberana. O **carrossel continua proibido** na
  home; o crossfade de 180 ms do card do hero é uma troca de conteúdo reativa à
  capacidade, não um carrossel, e não ganha setas, arraste, autoplay ou flip. Ver
  ADR-0027.
- **A atmosfera fica sem as curvas.** O fix do #113 de 2026-12-05 removeu as curvas
  decorativas que desenhavam linhas sobre a imagem de fundo; restam a **lavagem radial
  fria** e o **grão**, com a luz respirando em 18 s e animando só `opacity`.

## Revisão dos cartões (2026-12-16): um só cartão, três formatos

O produto apontou que os cartões das vitrines tinham divergido do protótipo da
Fase 14; o #128, o #129 e o #130 unificaram o **Cartão de Aparelho**:

- **Superfície mineral** (`--mineral`) sobre o papel, com borda hairline e raio
  `--raio-lg`; placa e botões em giz. O fundo quase igual ao do papel na home
  deixou de existir.
- **Botões** com raio de 8 px (`--raio-md`), sombra de 1 px
  (`0 1px 0 rgb(8 42 69 / 6%)`), peso 600 e 40 px (36 px no CTA da Oferta);
  no catálogo denso, 34/32 px e fonts menores; no celular, 44 px.
- **Placa única 2×2** em todos os formatos (Capacidade, IDRS, Classe e Tipo),
  com a **Classe na etiqueta colorida da tabela** (`EtiquetaClasse` e o espelho
  React `EtiquetaClasseIsla`), em tamanho próprio do cartão.
- **Formatos**: só `compacto` (home, hero e Assistente, com a foto de 84 px),
  `retangular` (catálogo denso, sem foto) e `slot` (Comparação, sem foto). O
  `retrato` sai; o Assistente usa `compacto` em grade 1/2/4 com teto de 20 rem;
  o cartão do hero vira o mesmo `compacto` com largura máxima de 20 rem, sem
  foto elástica, e fecha na borda inferior do console.

Ver DESIGN.md ("Cartão de Aparelho", "Aparelhos em destaque", "Hero" e
"Catálogo") para as medidas normativas.

## Relações

- ADR-0025 (direção visual da Fase 12, ainda válida fora da home), ADR-0023 (divulgação de
  oferta), ADR-0015 (Análises separadas da ficha), ADR-0020 (Assistente determinístico).
- `DESIGN.md` (contrato visual), `CONTEXT.md` (verbetes "Atmosfera" e "Aparelho em destaque"),
  `.scratch/especialista-do-ar/spec-fase13.md`.

## Revisão (2026-12-11)

A decisão 3 é encerrada: o **Fraunces sai do projeto**. O nome da marca nunca chegou a usar
`--fonte-marca` — o `.marca-nome` sempre falou a grotesca da interface —, então a família era
código morto: nenhum elemento a consumia e o navegador não a baixava. A revisão de 2026-12-02
já havia restringido o papel ao nome; esta remove a família, as tokens `--fonte-marca` e
`--opsz-marca` e a face `Marca Fallback`. O site fica com **três vozes** (grotesca, serifa,
mono) e o orçamento de fontes de 190 KB cai para 130 KB (~121 KB medidos em três arquivos).
