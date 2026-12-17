# Project State

Updated after each ticket completion. The **Frontier** is rewritten every time; the
**Completed** log is append-only — one line per ticket since #66, and one summary for the
phases before that, whose detail lives in the tracker.

The issue tracker is the source of truth for ticket status: the Frontier is a cached summary
of it, and if they disagree the tracker wins and `/prime` flags the mismatch. Completed keeps
what the tracker does not — the sentence that says what the ticket changed in behaviour. The
files it touched, the checks it ran and the discussion live in the ticket and in
`git log --grep "Ticket: NN"`.

## Frontier

The **Fase 14** closed at **#133** on 2026-12-16. The spec and tickets were written on
2026-12-14 from a closed grill with a discardable prototype:
`.scratch/especialista-do-ar/spec-fase14.md` and tickets **#125–#133** (cards, catalog,
table, advanced search, class palette, hero slider, two model fixes, QA), all `done`.

**#134** (2026-12-17, `done`) — Comparação, polimento de aparência: o botão "Limpar
comparação" passa a usar o `botao-secundario` do sistema (hairline, alvo de 44 px, ícone
`x`, foco ciano herdado), os campos de horas e dias do painel de custo ganham 46 px de
`padding-inline-end`, e a referência da UF sai do grid de campos para a largura inteira do
painel, com a mesma hairline do método.

**#101** (Atualização da Análise Samsung WindFree AI Pro) remains `claimed` outside
Fase 14.

The Fase 13 addendum closed at #123/#124 on 2026-12-10.

Out of ticket (2026-12-11): review of the skills/test refactor. Done: Fraunces removed (three
voices, 130 KB budget), `update-project-state` down to four steps, `/review-docs` added,
eight unused skills pruned. Pending: split the build tests by scenario.

## Passos de alinhamento (fora de ticket)

- **2026-12-16** — Comparação sem matriz: a tabela `.comparar-matriz` sai de `/comparar/` (CSS, dica de rolagem e testes removidos); os três atributos que só ela trazia — Função, Tensão e Consumo anual — passam para o bloco `.comparar-cartao-dados` de cada cartão `slot`, entre a placa 2×2 (inalterada em todos os formatos) e as ações; a frase de diferença e os avisos continuam abaixo dos cartões; `DESIGN.md`, `CONTEXT.md` e `architecture.md` atualizados.
- **2026-12-09** (`9e3a010`, `7924ec8`) — Excluir Análise no `pnpm selecao` (remove MDX, pasta de imagens, Ofertas e posições; exige o slug digitado), imagem do rodapé em `loading="lazy"` e a referência `Ticket: 113` errada do commit do rodapé corrigida.
- **2026-12-08** (`c085fc9`) — Cartão do hero estica até a linha do console (delta 0 em 1024–1920 px), prova de confiança na última linha e foto como única peça elástica; as tentativas descartadas foram refeitas do zero sobre `49ffa1f`.
- **2026-12-07** (`1b15258`) — Menu do `pnpm selecao` por setas e Enter direto, 1 aparelho no hero e até 3 nos destaques e no catálogo, limite barrado com aviso e seleção atual marcada; `curadoria` renomeado para `selecao`.
- **2026-12-05** (`3784954`) — Cartão de Aparelho em destaque com quadro de foto fixo, placa em grade de duas colunas, logo em caixa de 60 × 20 px e CTA em `--brisa`; dois cartões medem a mesma altura em cinco larguras.
- **2026-12-05** (`c4d9998`) — Revisão do mesmo cartão: resumo e data saem, título em `--texto-ui`, placa com cinco dados rotulados, dois botões iguais e Oferta em faixa inteira; o cartão deixa de ser um alvo único.
- **2026-12-02** (`36bc608`, `a7b58be`) — Grill da Fase 13: uma vitrine de Aparelhos, paleta "brisa fria" sem `--sol`, FAQ em abas e PageSpeed mobile 100/100 como piso; o H1 volta à grotesca.
- **2026-11-28** (`f94fcbd`) — A data de publicação sai dos cartões de Análises em destaque; continua no frontmatter, em `analises.json` e na ordenação.
- **2026-11-25** (`a8b033e`, `aa7a1a7`, `bab1e88`) — Base INMETRO de 25/11 e Análise do LG Dual Inverter AI Voice 9.000 reconectada a `ap-03be1a749866`, com Oferta na Amazon; a home passa a ter dois painéis de capacidade.
- **2026-11-24** (`d27d637`, `a81b8b2`, `561f256`, `1876d07`) — Revisão em dois eixos: FAQ volta às oito perguntas, testes de build conferem grade, índice e proveniência, `dadosDoLogoDaLoja` deriva o tipo e os CTAs de Oferta usam badges oficiais.
- **2026-11-21** (`e3ac73c`) — Auditoria do `DESIGN.md` contra `tokens.css`/`base.css`/`primitivos.css`/`global.css`: hex de `--mineral`, cores e padding dos botões, zebra, offsets de foco e o marcador da linha analisada em 2 px `--sinal`; a regra de doc↔código foi formalizada no `AGENTS.md`.

## Completed
### Fases 1–11 (tickets 01–65, 2026-10-14 a 2026-11-18)

Pipeline e contrato (01–10): ingest do CSV do INMETRO com snapshot imutável por sha256, normalização, agrupamento em Aparelho, exceções manuais e vínculos confirmados, diff entre versões, CI e publicação via PR, API estática e Worker determinístico. Site (11–65): tabela e busca com `consulta.json`, ficha, Análises, catálogo, Assistente, Comparação e a calculadora de custo com tarifas por UF. O resumo de cada ticket está em `.scratch/especialista-do-ar/issues/NN-*.md` e em `git log --grep "Ticket: NN"`; as decisões, nos ADR-0001 a ADR-0024, e o desenho atual, em `docs/agents/architecture.md`.

- **66** (2026-11-19) — Fundação: Tokens, Fontes e Base Tipográfica: qualquer rota herda a paleta de instrumento, as três vozes, a escala de espaço, os raios e o comportamento de movimento sem nenhuma classe renomeada e sem tocar nas quatro ilhas React
- **67** (2026-11-19) — Shell Global: Header, Footer, Larguras e Metadados: qualquer rota abre com a mesma moldura e o visitante reconhece o instrumento
- **68** (2026-11-19) — Primitivos de Interface e Ícones: uma página nova se monta só com primitivos e composição, sem ilha e sem JavaScript: o fixture renderiza todos os estados e o build confirma rótulo associado, `aria-describedby`, `aria-invalid`, `aria-pressed`, `aria-label` de…
- **69** (2026-11-20) — Ofertas: cartão, faixa e CTA no novo sistema: Oferta "Ver oferta — Loja · link de afiliado" em uma linha, sem preço/desconto/urgência/cor de promoção; faixa com frase curta de transparência separada dos dados técnicos; CTA de comparação na área de ações antes de "Trocar"…
- **70** (2026-11-20) — Home: hero e a régua de capacidade: a primeira tela prova a direção: fita de calibração com a Versão da tabela, H1 e lead intactos, e a régua de capacidade como navegação — seis colunas proporcionais às contagens reais (368 / 492 / 324 / 362 / 197 / 487), tick de 9…
- **71** (2026-11-20) — Home: cobertura, populares, destaques, Assistente, FAQ e metodologia: a home deixa de ser uma sequência de cartões e vira um percurso com régua em cada bloco: cobertura → capacidades → marcas → análises → Assistente → perguntas → metodologia
- **72** (2026-11-26) — Catálogo: a tabela de instrumento: a tabela lê em três faixas — identificação (Marca em mono de 0,75 rem e `--mudo`; Modelo como único link) → medida (Capacidade, Consumo e IDRS em mono tabular à direita, com `12.000 BTU/h` e `416 kWh/ano` uma vez por célula) →…
- **73** (2026-11-26) — Catálogo: barra de ferramentas e pesquisa avançada: a barra gruda no topo (`top: 0`, fundo giz, hairline inferior, `--z-barra`) e reúne busca, "Pesquisa avançada", chips do recorte efetivo — inclusive o 220 V implícito —, contagem e ordenação
- **74** (2026-11-26) — Catálogo: seleção, dock e vitrine de análises: o dock aparece só com ao menos um Aparelho marcado — sem seleção não há nó, espaço nem "0 de 3" — e gruda no topo acima da barra, no mesmo bloco: a ilha mede as duas alturas e publica `--altura-dock` e `--altura-barra-catalogo`…
- **75** (2026-11-28) — Ficha: topo de datasheet, leituras e índice: a ficha abre como datasheet — trilha `Aparelhos / Marca / Modelo` num `nav` rotulado (Marca de catálogo no recorte, Modelo como página atual), H1 `Marca — Modelo`, etiquetas de Classe (faixa `A – C` com o tom da pior Classe…
- **76** (2026-11-28) — Ficha: corpo do datasheet: o corpo da ficha lê como datasheet
- **77** (2026-11-28) — Ficha: calculadora de custo como painel de instrumento: a seção "Consumo e custo" da ficha lê como painel de instrumento
- **78** (2026-11-28) — Ficha: impressão do datasheet: "Imprimir ficha" gera um datasheet em A4 retrato, preto sobre branco, sem cabeçalho, rodapé, trilha, botões, índice ou sombras
- **79** (2026-11-28) — Comparação: slots, busca e cartões de modelo: `/comparar/` abre com três slots visíveis; em 1.440 px são três colunas de 440 px, e em 320/390/768 px os slots empilham sem overflow horizontal
- **80** (2026-11-28) — Comparação: matriz neutra e painel de custo: `/comparar/` mantém os sete atributos e as três linhas de custo, com faixa quando há Variantes e travessão quando falta dado, sem cor de "melhor" e sem Oferta dentro da matriz
- **81** (2026-11-28) — Assistente: wizard de cinco etapas e leitura do resultado: `/assistente/` abre com a primeira pergunta e o progresso já no HTML
- **82** (2026-11-28) — Análises: índice editorial: `/analises/` lista LG 9.000 BTU/h e Samsung 12.000 BTU/h em duas pranchas do mesmo tamanho, com a foto real preenchendo a coluna da esquerda e a legenda `01 LG 9.000 BTU/h` / `02 SAMSUNG 12.000 BTU/h`; cada prancha leva ao artigo…
- **83** (2026-11-29) — Análise: template editorial: a Análise lê como publicação técnica: trilha `Início / Análises / título` antes do H1 grotesca em peso 500, data ISO e tempo de leitura derivado do MDX em Azeret Mono tabular, aviso de transparência em bloco de nota com hairline…
- **84** (2026-11-29) — Institucionais: Contato, Privacidade e Termos: `/contato/`, `/politica-de-privacidade/` e `/termos-de-uso/` lêem como o mesmo instrumento em modo de leitura: coluna de 68 ch (via `largura="leitura"` no `<Base>`), H1 display, lead em serifa, H2 grotesca com hairline, links…
- **85** (2026-11-29) — Página 404: o build publica `404.html` na raiz com header, footer e skip link da mesma moldura das outras rotas
- **86** (2026-11-29) — SEO e metadados: Open Graph, breadcrumbs e preservação: todas as rotas publicam `og:type`, `og:title`, `og:description`, `og:site_name`, `og:locale` e `twitter:card`; a Análise é `og:type=article` e a única com `og:image` — a foto real de abertura em URL absoluta (`/_astro/…webp`…
- **87** (2026-11-29) — Acessibilidade: auditoria e correções em todas as superfícies: WCAG 2.2 AA verificável em todas as superfícies: teclado na ordem visual (skip link, filtros, tabela, dock, painel mobile com `Esc` e retorno de foco, combobox, matriz, Assistente, calculadora, 404), foco ciano visível inclusive…
- **88** (2026-11-30) — Performance: orçamento de fontes, CSS e imagens: o orçamento de performance da Fase 12 fica medido e cumprido
- **89** (2026-11-30) — QA visual, documentação e fechamento: o fechamento da Fase 12 está validado
- **90** (2026-11-30) — Navegação: prefetch seletivo: o site continua MPA, mas o HTML dos destinos deliberados é pré-carregado no hover/foco: header, rodapé institucional, breadcrumbs, CTAs da home, cartões e links de Análise, "Comparar", "Ver ficha" e "Ver outros aparelhos da marca"
- **91** (2026-11-20) — Calibração do chão visual: branco quase puro: o chão passa a ler branco quase puro e neutro — `getComputedStyle(document.body).backgroundColor` sai de `rgb(242, 245, 241)` para `rgb(248, 248, 247)` — sem viés mineral esverdeado e sem nenhuma superfície escura nova
- **92** (2026-11-20) — Paleta azul-frio/gelo: substitui petróleo como cor primária: a cor primária do sistema deixa de ser o petróleo esverdeado (`#123F45`) e passa a ser o azul-frio/gelo `#0E6B8A`, coerente com "instrumento de climatização"
- **93** (2026-11-21) — Hero renovado com animação e efeito de linhas: o topo da home deixa de ser uma pilha e passa a ser um painel de leitura
- **94** (2026-11-21) — Home sem régua de capacidade: a primeira tela da home termina no simulador: fita → H1 → lead → simulador → cobertura da base, sem segundo gráfico de escala em nenhum breakpoint
- **95** (2026-11-21) — Versão da base INMETRO única e resumida no footer: a versão da base deixa de ser dobrada em quatro pontos e passa a ser uma linha discreta no rodapé de todas as páginas: hash curto, data de obtenção e contagem de linhas quando disponível
- **96** (2026-11-21) — Aparelhos em destaque por capacidade na home: a home passa a oferecer fichas técnicas reais em vez de listas de links
- **97** (2026-11-21) — Carrossel de Análises em destaque na home: a home ganha um carrossel só quando há duas ou mais Análises: um quadro por vez na mesma grade 5/7 da ficha, controles de 44 px (Anterior, Próxima e Pausar/Retomar), indicador mono tabular e rotação de 7 s que pausa no ponteiro…
- **98** (2026-11-21) — Assistente na home: reposicionar ou remover: a home deixa de ter um segundo CTA para a mesma estimativa de 20 m²
- **99** (2026-11-21) — Metodologia e INMETRO como FAQ: a metodologia deixa de ser um paredão de oito parágrafos e passa a ser uma lista de tópicos que abre no clique, com a mesma interação nativa do FAQ (sem JavaScript): oito `<details>` fechados, `summary` com `+`/`−` em mono, alvo…
- **100** (2026-11-21) — Footer com transparência do leitor única: o rodapé explica quem mantém o site num único lugar, com as palavras do projeto: independência editorial, ausência de vínculo com INMETRO e Procel, venda indireta, monitoramento de preços em lojas parceiras e comissão que não…
- **102** (2026-11-22) — Acento ciano e cabeçalho de seção com ícone: o acento do sistema deixa de ser âmbar e passa a ser o ciano `#0F8FA8` — foco global, item ativo da navegação, marcador da linha analisada, borda da nota de transparência e `+`/`−` do acordeão
- **103** (2026-11-22) — Hero: “Seu conforto começa pela escolha certa”: a primeira tela vende a decisão em vez do banco de dados: o H1 é "Seu conforto começa pela escolha certa", com as duas linhas fixas do mask preservadas no desktop e fluxo natural abaixo de 22 rem; o lead assume a promessa…
- **104** (2026-11-22) — Simulador do hero: hierarquia, rótulos e resultado: o simulador deixa de parecer formulário técnico e vira o primeiro instrumento de decisão: o título fala em caixa de frase na fonte de interface, sob ele a linha "A área e o sol já bastam para uma primeira estimativa." e o rótulo…
- **105** (2026-11-22) — Remover "Cobertura da base" do meio da home: o meio da home deixa de ser um painel de cobertura: abaixo do simulador vêm direto os Aparelhos em destaque por capacidade, que assumem a régua de 1 px
- **106** (2026-11-23) — Ofertas: logo da loja e divulgação mínima: o nome da loja sai do CTA e vira logo de linha desenhado à mão (aperto de mão do Mercado Livre e sorriso/seta da Amazon), em SVG inline de 22 px sobre a grade de 24, `currentColor` e `fill: none`, sem imagem, pacote ou requisição…
- **107** (2026-11-23) — Aparelhos em destaque: seletor de capacidade e cartões separados: os blocos empilhados viram uma seção só: o cabeçalho identifica "Aparelhos em destaque" e a capacidade vive no slot de ações
- **108** (2026-11-23) — Análises em destaque: grade estática e logo do Mercado Livre: a home troca o carrossel por uma grade estática de no máximo três Análises, as mais recentes, cortadas no build por `destaquesDaHome`
- **109** (2026-11-23) — FAQ e Metodologia compactos, e Fontes no rodapé: FAQ e metodologia continuam abrindo no clique, sem JavaScript, e param de ocupar meia página: a partir de 900 px cada seção é uma grade de duas colunas com 48 px de calha e cada item fecha em 56 px de `summary` (57 px com a…
- **110** (2026-11-24) — Fechamento da home: QA visual, documentação e contrato: a home está provada como foi entregue pela série #92–#110: zero overflow horizontal em 320/390/768/1024/1440 px; ordem hero → destaques → análises → FAQ → metodologia e rodapé; o CTA "Encontrar meu ar ideal" ancora no simulador…
- **111** (2026-12-02) — Cabeçalho: marca, tipografia de display e barra sticky: o cabeçalho é uma barra sticky de 64/72 px em todas as rotas, com o símbolo desenhado ao lado de "Especialista do Ar" em Fraunces 600 (`opsz` 16) e cada item de navegação como ícone de 18 px + rótulo; o item ativo acumula barra…
- **112** (2026-12-03) — Navegação no celular: menu sanduíche: abaixo de 900 px a navegação deixa de ser uma faixa que rola na horizontal
- **113** (2026-12-03) — Hero: campo de ar e console do ambiente: a primeira tela da home é um campo de ar full-bleed: `--profundo` de borda a borda, lavagem radial fria, seis curvas de contorno em hairline e grão SVG estático, todos `aria-hidden`; as curvas derivam em 24 s e a luz respira em…
- **113 (revisão)** (2026-12-03) — Hero: manchete restaurada, prova de confiança e default 12.000 BTU/h: o H1 volta a "Seu conforto começa pela escolha certa." com a quebra de desktop ("Seu conforto começa" / "pela escolha certa.") e a escala `clamp(2.5rem, 3.9vw, 3.5rem)` mantida; o lead é o especificado; abaixo dele fica a prova…
- **114** (2026-12-04) — Aparelhos em destaque: cartões editoriais e marca SVG: a home tem **uma única vitrine de produto**, "Aparelhos em destaque"
- **115** (2026-12-05) — Tire suas dúvidas: abas de FAQ e metodologia: FAQ e metodologia deixam de ser duas listas de largura inteira em sequência e passam a uma seção só, com um controle segmentado que alterna "Perguntas frequentes" (primeira aba, ativa) e "Metodologia" — uma lista por vez, numa…
- **116** (2026-12-05) — QA visual, documentação e fechamento da Fase 13: QA visual em navegador real nas seis larguras (320/390/414/768/1024/1440/1920 px, `scrollWidth === innerWidth` em todas); ordem da home confirmada (hero → Aparelhos em destaque → Antes de decidir → rodapé); menu mobile abre/fecha…
- **117** (2026-12-07) — Título da marca volta ao topo na home: só na home o clique em "Especialista do Ar" deixa de navegar e rola a página ao topo com `behavior: "smooth"`; em `prefers-reduced-motion: reduce` a rolagem é instantânea
- **118** (2026-12-07) — Curadoria de vitrines: modelo, validação e script: a curadoria escolhe 1 Aparelho por capacidade no hero, até 3 por capacidade na home/Assistente e até 3 no catálogo
- **119** (2026-12-07) — Cartão de Aparelho compartilhado: extração e variantes: o cartão da home é um primitivo com **um contrato**, **uma folha de estilo** e duas implementações com o mesmo HTML (Astro no build, React nas ilhas), sem cor, medida ou rótulo duplicado
- **120** (2026-12-08) — Hero: cartão da capacidade em destaque: no desktop (≥1024 px) o espaço livre do hero mostra o Cartão de Aparelho da capacidade lida, com largura máxima de 22 rem, foto menor que a da vitrine e todos os blocos do cartão da home (foto, placa, "Ver análise", "Ver ficha…
- **121** (2026-12-08) — Catálogo: vitrine curada com o Cartão de Aparelho retangular: até 3 aparelhos de `selecao.json`, sem foto e sem Análise no cartão, com placa, "Ver análise", "Ver ficha técnica" e a faixa da Oferta; 1/1/2/3/3 colunas em 320–1440 px.
- **122** (2026-12-09) — Comparação e Assistente: cartão compartilhado nas ilhas: Comparação: slots preenchidos são o Cartão de Aparelho compartilhado (formato `slot`) — sem foto, com placa completa (marca, modelo, capacidade, IDRS, Classe), "Ver análise" (quando há), "Ver ficha técnica", faixa da Oferta…
- **123** (2026-12-10) — QA, documentação e fechamento do adendo: QA final do adendo em navegador real nas sete larguras (320/390/414/768/1024/1440/1920 px) na home, no catálogo, na comparação e no Assistente: `scrollWidth === innerWidth` em todas (0 px)
- **124** (2026-12-09) — Nova Análise pelo script: dossiê, imagens e link: `pnpm selecao` → **Nova Análise** recebe uma pasta de dossiê (`dossie.json` com `aparelhoId`, `slug`, `titulo`, `descricao`, `data`, `imagem`, `imagemAlt` e `imagens` de `{ arquivo, alt, foco?, legenda?, abertura? }`; `corpo.md`…
- **125** (2026-12-14) — Classe: paleta vibrante única e texto por contraste: os tokens `--classe-a` … `--classe-f` passam à paleta curada de `filtros.json` e a etiqueta usa fundo lavado a 10%, borda de 2 px e letra na variante forte (65% da cor + 35% de tinta) numa regra única de `[data-classe]`, herdada também pelo chip aceso; as seis razões letra/fundo passam de 4,5:1 (A 5,08 · B 6,92 · C 4,64 · D 4,57 · E/F 7,04).
- **126** (2026-12-15) — Pesquisa avançada: seis capacidades exatas e o botão alinhado: os chips de capacidade viram as seis capacidades curadas e gravam `btu`, o `<select>` guarda todas as capacidades da base com "Todas as capacidades" vazio, a faixa de capacidade sai da interface (o link antigo com `btuMin`/`btuMax` continua filtrando, sem acender chip) e o botão "Pesquisa avançada" divide a linha do campo de busca com os mesmos 44 px em 320/390/768/1024/1440 px, sem deslocar a grade ao abrir o painel.
- **127** (2026-12-15) — Tabela sem a coluna Análise e com cabeçalho cinza: a tabela de `/aparelhos/` perde a coluna "Análise" e o selo que morava nela; o Aparelho analisado continua marcado só pela linha — fundo `--foco` a 7% e barra interna de 3 px à esquerda — e o cabeçalho ganha fundo cinza (`--mineral` a 60% sobre `--giz`) para separar título de linha.
- **128** (2026-12-15) — Cartão de Aparelho: logo por área óptica, Tipo "Split" e faixa de oferta V1: o logo da marca passa a ter área constante (1320 px² com foto, 900 px² sem foto) em vez de altura fixa, o Tipo mostra "Split" para qualquer dado que comece com "Split", e a faixa da Oferta ganha dois links para o mesmo destino — badge da loja à esquerda e botão "Ver oferta" com seta à direita, azul-frio no hover e no foco —, sem link aninhado.
- **129** (2026-12-15) — Home: Aparelhos em destaque com quatro cartões e seleção até quatro: a vitrine da home monta até quatro cartões no formato compacto cinza em grade 4/2/1 com teto de 20 rem e cartão centralizado, a seleção aceita quatro ids nos destaques e no catálogo, e o script barra o quinto com aviso que nomeia a tela, a posição e o limite.
- **130** (2026-12-15) — Catálogo: cartões compactos, sem foto, quatro por linha: a vitrine de `/aparelhos/` usa o Cartão de Aparelho `retangular` no formato compacto sem foto — cabeçalho com marca e modelo, faixa de três dados (Capacidade, IDRS e Classe) com rótulo em mono e hairline, tipo no pé, ações e Oferta — em grade 4/2/1 com teto de 20 rem e cartão centralizado; o limite de 4 continua e o quinto id é barrado.
- **131** (2026-12-16) — Hero: o slider da área como instrumento: o `#hero-area` troca o desenho nativo por trilho pontilhado de 3 px, preenchimento em gradiente brisa → azul-frio até a alça vertical de 16 × 34 px com borda de 2 px em azul-frio e raio de 6 px (WebKit e Firefox) e o valor numa pílula azul-frio com texto branco em mono tabular; teclado (setas, Home, End), foco ciano e reduced-motion preservados, sem texto nem cálculo novos.
- **132** (2026-12-16) — Pipeline: dois modelos com descrição corrigidos por exceção manual: a normalização tira do Modelo o sufixo repetido `- Ar Condicionado (Air Conditioner)` e duas Exceções manuais na Versão atual publicam `#02- DG AL-36/DR` (linha 2372, sem o `?` ilegível) e `Janela 12.000 BTU/h` (linha 4296, sem modelo na Linha); nenhum modelo publicado contém a descrição nem `?`, e os artefatos são regerados.
- **134** (2026-12-17) — Comparação: polimento de aparência — botão “Limpar comparação” vira `botao-secundario` do sistema com ícone `x` e foco ciano; `padding-inline-end` de 46 px nos inputs de horas/dias do painel de custo; a referência da UF passa a largura cheia do painel, com hairline de 1 px e `padding-top` idênticos aos do método; `DESIGN.md` atualizado.
- **133** (2026-12-16) — QA visual, documentação e fechamento da Fase 14: QA em navegador real nas sete larguras (0 px de overflow na home, catálogo, ficha, comparação e Assistente), vitrines em 4/2/1, slider por mouse/toque/teclado/reduced-motion, dois links de oferta acessíveis por teclado, tabela sem Análise com cabeçalho cinza, seis chips e select completo, nenhuma rota de protótipo no build; `axe` sem violações depois de corrigir o contraste dos textos de Classe (badge Ativo da ficha e mensagens de erro/sucesso/confiança passam à variante `-forte`), documentação conferida e `project-state` atualizado com a fase fechada.
