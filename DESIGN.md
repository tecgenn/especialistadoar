---
name: Especialista do Ar
description: Um instrumento de climatização — dados oficiais do INMETRO, legíveis e comparáveis.
colors:
  ink: "#0F172A"
  petrol: "#123F45"
  petrol-deep: "#0B2C30"
  chalk: "#FFFFFF"
  paper: "#F5F8FA"
  mineral: "#EAF0F5"
  hairline: "#D6E0E8"
  hairline-dark: "#1F495E"
  graphite: "#475569"
  muted: "#5B6B7C"
  muted-dark: "#B9CCD6"
  focus: "#0E7490"
  focus-ink: "#0B6B80"
  focus-wash: "#D3E6EB"
  focus-dark: "#67E8F9"
  deep: "#082F49"
  deep-2: "#0F3D5C"
  breeze: "#38BDF8"
  breeze-light: "#7DD3FC"
  breeze-ink: "#082F49"
  selection-bg: "#E0F2FE"
  selection-border: "#0284C7"
  selection-hover: "#F0F9FF"
  selection-active: "#BAE6FD"
  ivory: "#F8FAFC"
  header-muted: "#CBD5E1"
  header-active-hover: "#164E63"
  cold: "#1D6A82"
  cold-ink: "#1D5B70"
  cold-wash: "#E5F2F6"
  blue-cold: "#0F3D5C"
  blue-cold-hover: "#1A5878"
  blue-cold-active: "#0A2E45"
  blue-cold-ink: "#0F4C64"
  blue-cold-wash: "#ECEFF2"
  blue-cold-dark: "#082F49"
  classe-a: "#16A34A"
  classe-b: "#2563EB"
  classe-c: "#BF9500"
  classe-d: "#F97B00"
  classe-e: "#DC2626"
  classe-f: "#DC2626"
  classe-a-forte: "#12753C"
  classe-b-forte: "#1C4BA5"
  classe-c-forte: "#806C0C"
  classe-d-forte: "#A55B0C"
  classe-e-forte: "#932425"
  classe-f-forte: "#932425"
typography:
  brand:
    fontFamily: "Manrope, Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  display-home:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 3.9vw, 3.5rem)"
    fontWeight: 500
    lineHeight: 0.98
    letterSpacing: "-0.03em"
  display:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 5.2vw, 4.5rem)"
    fontWeight: 500
    lineHeight: 0.98
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "clamp(2rem, 3.2vw, 2.75rem)"
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Source Serif 4 Variable, Georgia, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  ui:
    fontFamily: "Schibsted Grotesk Variable, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "Azeret Mono Variable, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.08em"
  readout:
    fontFamily: "Azeret Mono Variable, ui-monospace, monospace"
    fontSize: "clamp(1.75rem, 3vw, 2.5rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.02em"
rounded:
  xs: "2px"
  sm: "4px"
  md: "8px"
  lg: "14px"
spacing:
  "1": "2px"
  "2": "4px"
  "3": "8px"
  "4": "12px"
  "5": "16px"
  "6": "24px"
  "7": "32px"
  "8": "48px"
  "9": "64px"
  "10": "96px"
  "11": "128px"
components:
  button-primary:
    backgroundColor: "{colors.blue-cold}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.xs}"
    padding: "10px 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.selection-bg}"
    borderColor: "{colors.selection-border}"
    textColor: "{colors.breeze-ink}"
    rounded: "{rounded.xs}"
    padding: "10px 20px"
    height: "44px"
  button-primary-active:
    backgroundColor: "{colors.selection-active}"
    borderColor: "{colors.selection-border}"
    textColor: "{colors.breeze-ink}"
    rounded: "{rounded.xs}"
    padding: "10px 20px"
    height: "44px"
  button-secondary:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: "10px 20px"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "{colors.selection-hover}"
    borderColor: "{colors.selection-border}"
    textColor: "{colors.breeze-ink}"
    rounded: "{rounded.xs}"
    padding: "10px 20px"
    height: "44px"
  input:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xs}"
    padding: "10px 12px"
    height: "44px"
  chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.graphite}"
    rounded: "{rounded.xs}"
    padding: "6px 10px"
  chip-active:
    backgroundColor: "{colors.selection-bg}"
    borderColor: "{colors.selection-border}"
    textColor: "{colors.breeze-ink}"
    rounded: "{rounded.xs}"
    padding: "6px 10px"
  badge-classe:
    backgroundColor: "lavado da cor da Classe a 10%"
    borderColor: "variante forte da cor da Classe, 2 px"
    textColor: "variante forte da cor da Classe"
    rounded: "{rounded.xs}"
    padding: "2px 6px"
  panel:
    backgroundColor: "{colors.chalk}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "24px"
---

# Design System: Especialista do Ar

## Overview

**Creative North Star: "Instrumento de climatização"**

O site é um instrumento de medição, não uma vitrine. A superfície lembra um painel de climatização calibrado: chão quase branco e neutro, tinta petróleo profunda, linhas de 1 px que separam escalas, leituras em mono com unidade sempre presente e um único acento azul-céu de interação, que nunca vira texto. Nada flutua; tudo está apoiado numa grade visível. A autoridade vem da calibração — réguas de seção, colunas, numeração, procedência —, não de sombras, gradientes ou promessas.

A densidade é deliberada. O catálogo é o produto, então a tabela pode ser densa e a ficha pode ser longa; o que não pode existir é ruído. Cada ornamento tem função: a linha separa atributos, a numeração ordena listas, o mono identifica uma unidade ou uma fonte, o azul-céu assinala a interação e o dado analisado. O visitante deve sentir que está lendo um instrumento confiável e não uma página de marketing.

A voz editorial é sóbria e brasileira. A serifa conta a análise; a grotesca organiza a interface; a Manrope assina a marca; o mono mede. O contraste entre as vozes é o sistema. Não há ilustração decorativa, personagem, mascote, glassmorphism, gradiente de página, pill, card arredondado ou selo de "melhor". O que existe é o dado, a escala e o caminho para decidir. A única exceção é o campo de ar da capa: na home, a primeira tela é um céu profundo com luz e grão, e o console do ambiente é a superfície clara que ancora a leitura.

**Key Characteristics:**
- Grade de medição visível: hairlines e numeração de 1 px.
- Superfícies mate: chão claro e frio, tinta azul-escura, nenhum brilho. O cabeçalho e o rodapé usam o azul profundo em todas as rotas, e a capa da home troca o papel pelo campo profundo.
- Um acento azul-céu (`#38BDF8`) no campo e na interação, com seleção azul-gelo (`#E0F2FE` + borda `#0284C7` + texto `#082F49`).
- Quatro vozes tipográficas: grotesca para operar, serifa para ler, mono para medir e **Manrope 700** para assinar a marca.
- Quase nenhuma sombra; profundidade por tom e linha. O console do hero é a única superfície que ganha sombra própria.
- Cantos de 2–8 px nos controles do sistema e **14 px** nos painéis; nenhum pill. Etiquetas legadas em `global.css` ainda usam 999 px e estão inventariadas na spec da fase como dívida a limpar.
- Movimento curto e funcional, sempre com alternativa sem movimento. A atmosfera do hero é a exceção lenta: 24 s de deriva e 18 s de respiração.

**Modo:** claro no conteúdo, com o **cabeçalho e o rodapé sempre escuros** em todas as rotas e o campo do hero da home em `--profundo` (Brisa Azul, ticket 147). O cabeçalho não muda de cor ao rolar. Não há seletor de tema nem `prefers-color-scheme` no escopo atual.

## Colors

A paleta **Brisa Azul** (ticket 147, sobre a Fase 16) é clara e fria no conteúdo e escura na moldura: chão branco e cinza-azulado, **azul-petróleo** como cor de ação em repouso, **azul profundo** no cabeçalho, no rodapé e no campo da home, e **azul-céu** (`#38BDF8`) como acento de interação e de dado analisado, com tinta `#082F49` por cima. A seleção usa a família azul-gelo (`#E0F2FE`, borda `#0284C7`, hover `#F0F9FF` e ativa `#BAE6FD`). As cores de Classe energética continuam sendo as únicas cores saturadas de dado.

### Primary (Azul-petróleo — climatização)
- **Azul-frio** (`#0F3D5C`): cor de ação primária do sistema — botões primários, "Ver oferta" dos cartões, links e badges de destaque. Texto branco sobre a base (11,4:1); AA sobre giz e papel. Hover e foco usam a família azul-gelo (`--selecao-fundo`, borda `--selecao-borda`, texto `--brisa-tinta`); ativo usa `--selecao-ativa`.
- **Azul-frio hover** (`#1A5878`): estado auxiliar de controles que usam a família azul-frio; não é mais o hover do botão primário.
- **Azul-frio ativo** (`#0A2E45`): estado auxiliar pressed; não é mais o ativo do botão primário.
- **Azul-frio texto** (`#0F4C64`): links e acentos textuais sobre superfícies claras (giz/papel).
- **Azul-frio lavado** (`#ECEFF2`, `color-mix(in srgb, var(--azul-frio) 8%, var(--giz))`): fundo tonal a 8% para chips ativos, badges e acentos leves.
- **Azul-frio escuro** (`#082F49`): fundo do rodapé e de faixas escuras de largura total; é o mesmo azul profundo do cabeçalho.

### Petróleo (legado — dado histórico)
- **Tinta** (`#0F172A`): texto principal. É o "preto" do sistema, azul-escuro; o cabeçalho da tabela usa grafite sobre o cinza do próprio cabeçalho (mineral a 60% sobre giz).
- **Petróleo** (`#123F45`): mantido no contrato como legado; não é mais hover de botão primário nem cor de ação.
- **Petróleo profundo** (`#0B2C30`): mantido no contrato como legado; não é mais fundo de seções escuras nem dock.

### Campo (azul profundo e azul-céu — cabeçalho, rodapé e capa da home)
- **Profundo** (`#082F49`): chão do campo de ar da capa, fundo do cabeçalho em todas as rotas e do rodapé. O texto sobre ele é marfim; o secundário é mudo escuro.
- **Profundo 2** (`#0F3D5C`): segunda luz do campo, usada no radial de base, e o mesmo valor do azul-frio de ação.
- **Brisa** (`#38BDF8`): acento de interação e do campo. Preenche o check das promessas, o hover do menu e o item ativo da navegação, o início do gradiente do preenchimento do controle de área, o interior da alça desse controle e a pílula do slider. Sobre `--profundo` dá 6,4:1; como fundo com `--brisa-tinta` por cima dá 8,8:1. **Nunca é texto sobre giz.**
- **Brisa tinta** (`#082F49`): texto escuro sobre azul-céu — hover/foco dos botões, pílula do slider e texto dos selecionados.
- **Seleção azul-gelo** (`--selecao-fundo #E0F2FE`, `--selecao-borda #0284C7`, `--selecao-hover #F0F9FF`, `--selecao-ativa #BAE6FD`): família única de seleção e de hover/foco/ativo dos botões. Texto `--brisa-tinta` sobre `--selecao-fundo` = 12,1:1, sobre `--selecao-hover` = 12,9:1 e sobre `--selecao-ativa` = 10,5:1; borda `#0284C7` sobre giz = 4,1:1 e sobre `--selecao-hover` = 3,85:1 (acima de 3:1 para contorno).
- **Brisa clara** (`#7DD3FC`): primeiro stop do gradiente do logotipo. O contorno de foco sobre o cabeçalho escuro continua `--foco-sobre-escuro` (`#67E8F9`).
- **Brisa lavada** / **véu frio** / **linha de ar**: derivações translúcidas (`color-mix`) para a luz e o grão. São grafismo do campo, não cores de interface. O véu parte de `#67E8F9` a 22%; a linha do cabeçalho é azul-céu a 30%.
- O âmbar de sol **não existe** nesta fase: lia como calor/alerta e foi substituído pela brisa.
### Secondary
- **Ciano de foco** (`#0E7490`): contorno de 2 px, item ativo da navegação, seleção de texto, marcador da linha analisada, borda da nota de transparência e `+`/`−` do acordeão. Tem 5,0:1 sobre giz e papel — passa o mínimo de 3:1 para contorno, sublinhado e marcador, e **não serve para texto**. Desde o ticket 102 substitui o âmbar: o site lê como climatização, não como alerta.
- **Ciano de texto** (`#0B6B80`): a variante AA (5,8:1) para links e rótulos ciano sobre giz e papel. O ciano gráfico não é usado como texto em fundo claro.
- **Seleção azul-gelo** (`#E0F2FE` / `#0284C7` / `#F0F9FF` / `#BAE6FD`): família de seleção de controles e de hover/foco/ativo dos botões; o texto selecionado continua `--brisa-tinta` (`#082F49`) sobre fundo claro. **Ciano lavado** (`#D3E6EB`) permanece como fundo tonal legado de apoio; a `::selection` usa o acento a 28% com a tinta como texto.

### Tertiary
- **Frio** (`#1D6A82`): assinatura de dado e estados informativos (ex.: aviso-frio). Como texto sobre papel, usar **frio de texto** (`#1D5B70`, 7,2:1). **Não é a cor de ação primária** — essa é o azul-frio.

### Neutral
- **Giz** (`#FFFFFF`): superfície de cartões, tabela, campos e páginas de leitura.
- **Papel** (`#F5F8FA`): fundo da página, chips inativos, blocos secundários. Claro e frio, sem viés verde.
- **Mineral** (`#EAF0F5`): preenchimento de barras, do cartão de Aparelho e do cartão de Oferta da Análise (ticket 151). O botão secundário em pressed usa `--selecao-fundo` (`#E0F2FE`). A zebra da tabela é quase branca; o cabeçalho da tabela é o mineral a 60% sobre giz.
- **Hairline** (`#D6E0E8`): toda borda de 1 px sobre papel claro.
- **Hairline escura** (`#1F495E`): borda de 1 px sobre tinta ou petróleo.
- **Grafite** (`#475569`): texto secundário sobre giz (7,3:1).
- **Mudo** (`#5B6B7C`): legendas, unidades e metadados sobre giz ou papel (5,6:1 e 5,3:1).
- **Mudo escuro** (`#B9CCD6`): texto secundário sobre superfície escura — tinta e azul-frio escuro (rodapé), acima de AA.

### Classe energética
Paleta curada de `filtros.json`: **A** `#16A34A` · **B** `#2563EB` · **C** `#BF9500` · **D** `#F97B00` · **E** `#DC2626` · **F** `#DC2626`. As cores são as únicas saturadas de dado. A etiqueta usa uma regra única de `[data-classe]`: fundo com a cor da Classe a **10%** sobre giz, borda de **2 px** e letra na **variante forte** (65% da cor + 35% de `--tinta`) — **A** `#12753C`, **B** `#1C4BA5`, **C** `#806C0C`, **D** `#A55B0C`, **E/F** `#932425`. Razões medidas letra/fundo: A 5,08 · B 6,92 · C 4,64 · D 4,57 · E/F 7,04, todas acima de 4,5:1. A cor nunca é o único portador do significado: a letra A–F sempre aparece. **Em qualquer texto que use a cor de uma Classe** — etiqueta, badge de situação, confiança e mensagens de erro ou sucesso —, a letra usa a **variante forte**; as cores cheias ficam para fundo e borda gráfica.

### Nomes dos tokens no CSS
O frontmatter acima é a camada portátil (chaves descritivas em inglês). No CSS, os mesmos valores usam nomes em português, e essa é a única grafia aceita nos componentes:

`--tinta`, `--petroleo`, `--petroleo-profundo`, `--giz`, `--papel`, `--mineral`, `--linha`, `--linha-escura`, `--grafite`, `--mudo`, `--mudo-escuro`, `--foco`, `--foco-texto`, `--foco-sobre-escuro`, `--foco-lavado`, `--foco-lavado-escuro`, `--profundo`, `--profundo-2`, `--brisa`, `--brisa-tinta`, `--brisa-clara`, `--brisa-lavado`, `--selecao-fundo`, `--selecao-borda`, `--selecao-hover`, `--selecao-ativa`, `--veu-frio`, `--ar-linha`, `--ar-linha-forte`, `--marfim`, `--cabecalho-texto`, `--cabecalho-ativo-hover`, `--azul-frio`, `--azul-frio-hover`, `--azul-frio-ativo`, `--azul-frio-texto`, `--azul-frio-lavado`, `--azul-frio-escuro`, `--frio`, `--frio-texto`, `--frio-lavado`, `--classe-a`…`--classe-f`, `--classe-a-lavado`…`--classe-f-lavado`, `--classe-a-forte`…`--classe-f-forte`, `--fonte-marca`, `--shell`, `--leitura`, `--calha`, `--altura-cabecalho`, `--altura-cabecalho-total`, `--raio-xs`, `--raio-sm`, `--raio-md`, `--raio-lg`, `--sombra-console`, `--mov-atmosfera`, `--mov-respiro`.

Nenhum componente inventa um nome alternativo para o mesmo valor.

### Regras de cor
- Texto de corpo: tinta sobre giz/papel, giz sobre tinta. Nunca cinza claro sobre papel.
- **Azul-frio** é a cor de ação primária; o acento azul-céu (`--brisa`) sinaliza interação e dado analisado, e o foco de teclado continua `--foco` (`#0E7490`) nas superfícies claras e `--foco-sobre-escuro` (`#67E8F9`) nas escuras.
- **Acento não é texto.** Só a variante `--foco-texto` é usada como texto de foco; as Classes A–F continuam sendo as únicas cores saturadas de dado.
- Acento e frio puros são cores gráficas; para texto, usar as variantes `-texto`.
- **Campo profundo** (`--profundo`, `#082F49`) é o chão da capa da home, do cabeçalho e do rodapé; sobre ele o texto é **marfim** (`--marfim`, `#F8FAFC`) e o secundário é **mudo escuro** (`#B9CCD6`). A brisa (`--brisa`, `#38BDF8`) entra como preenchimento/borda no campo e como fundo do hover do menu, sempre com `--brisa-tinta` (`#082F49`) por cima. No cabeçalho, o item ativo usa lavado azul-céu a 14%, barra inferior de 2 px e ícone azul-céu; o texto em repouso é `--cabecalho-texto` (`#CBD5E1`).
- Sobre o campo, o lavado do item ativo do menu é azul-céu a 14% sobre transparente (lavado do cabeçalho), não o `--foco-lavado` claro: misturar acento com giz criaria um retângulo pálido no meio da banda escura.
- No cabeçalho — sempre escuro em `--profundo` (Fase 16) — os pares passam AA: marfim e `--cabecalho-texto` sobre profundo, com o mudo escuro como secundário. O foco de 2 px é `--foco-sobre-escuro` no cabeçalho, ciano (`--foco`) sobre giz/papel e ciano dentro do console claro.
- Vermelho só para erro, Classe E/F e consumo implausível. Nunca para "promoção".
- Nenhum gradiente de página; a única luz é a atmosfera do campo da capa (radial frio e grão), que não é tema nem se repete em outra rota. Não há mais escala térmica nem gradiente de dado.
- Estados desabilitados: 45% de opacidade e cursor `not-allowed`, sem cinza extra.

## Typography

Quatro vozes, uma hierarquia. A grotesca opera os títulos e a interface; a serifa lê; o mono mede; a Manrope assina a marca. A escala é fixa e não cresce por vaidade: o maior título da home é o mesmo em qualquer breakpoint, só ajustado por `clamp()`.

### Fontes
- **Schibsted Grotesk Variable** — títulos, navegação, botões, tabela e formulários. Pesos 400/500/600/700. `font-display: swap`.
- **Source Serif 4 Variable** — corpo de leitura, análises, textos institucionais e explicações longas. Pesos 400/500/600. Itálico real para ênfase editorial.
- **Azeret Mono Variable** — rótulos de campo, unidades, números de registro, versão da tabela, procedência e legendas de dados. Pesos 400/500/600. Sempre com `font-variant-numeric: tabular-nums` quando há colunas de números.
- **Manrope 700** — assinatura da marca, só no título "Especialista do Ar". Um único arquivo de subset com o texto do título (~3 KB), `font-display: swap`; o fallback é a Schibsted Grotesk já carregada.

As três vozes são self-hosted via Fontsource, subconjunto `latin` apenas, e apenas um arquivo por família é pré-carregado. Desde a revisão de 2026-12-02 o pré-carregado é a **Schibsted Grotesk** (a voz do H1 e da interface); a serifa, o mono e a Manrope entram depois, sem bloquear a primeira pintura. O orçamento é de **130 KB** e o build mede ~125 KB nos quatro arquivos. Cada voz tem uma face de fallback com `size-adjust` calibrado pela largura real, para a troca não deslocar o layout (CLS, ticket 88). A Manrope cai na grotesca da interface.

### Escala
| Papel | Fonte | Tamanho | Peso | Entrelinha | Tracking |
| --- | --- | --- | --- | --- | --- |
| Assinatura da marca | Manrope | `1.25rem` | 700 | 1.1 | -0.01em (`--tracking-apertado`) |
| Display da home | Grotesca | `clamp(2.5rem, 3.9vw, 3.5rem)` (abaixo de 22 rem desce para o headline) | 500 | 0.98 | -0.03em |
| Display | Grotesca | `clamp(2.75rem, 5.2vw, 4.5rem)` | 500 | 0.98 | -0.03em |
| Headline | Grotesca | `clamp(2rem, 3.2vw, 2.75rem)` | 500 | 1.05 | -0.02em |
| Título de seção | Grotesca | `1.5rem` | 600 | 1.15 | -0.01em |
| Título de bloco | Grotesca | `1.25rem` | 600 | 1.2 | -0.01em |
| Corpo de leitura | Serifa | `1.0625rem` | 400 | 1.65 | 0 |
| Corpo de interface | Grotesca | `1rem` | 400 | 1.55 | 0 |
| Corpo pequeno | Grotesca | `0.875rem` | 400 | 1.5 | 0 |
| Rótulo | Mono | `0.75rem` | 500 | 1.2 | 0.08em, maiúsculas |
| Leitura de dado | Mono | `clamp(1.75rem, 3vw, 2.5rem)` | 500 | 1 | -0.02em |
| Leitura do console | Mono | `clamp(3rem, 6vw, 4.25rem)` | 500 | 0.95 | -0.03em |
| Unidade | Mono | `0.75rem` | 500 | 1.2 | 0.02em |
| Unidade do console | Mono | `0.875rem` | 500 | 1.2 | 0.02em |
| Nota de rodapé | Mono | `0.75rem` | 400 | 1.45 | 0.02em |
| Cartão de Aparelho — modelo e valores da placa | Grotesca / Mono | `0.8125rem` | 500 / 400 | 1.3 / 1.2 | 0 |
| Cartão de Aparelho — rótulo e etiqueta de Classe | Mono | `0.6875rem` | 500 / 600 | 1.2 | 0.08em, maiúsculas |
| Cartão de Aparelho denso (catálogo) — rótulo e etiqueta | Mono | `0.625rem` | 500 / 600 | 1.2 | 0.08em, maiúsculas |
| Índice de Análises — marca | Mono | `0.8rem` | 600 | 1.25 | 0.06em, maiúscula |
| Índice de Análises — capacidade | Mono | `0.75rem` | 400 | 1.25 | 0.06em |
| Índice de Análises — modelo | Mono | `0.76rem` | 500 | 1.3 | 0.01em |
| Índice de Análises — título | Grotesca | `1.3rem` (`1.2rem` no celular) | 600 | 1.16 | -0.01em (`--tracking-apertado`) |
| Índice de Análises — resumo | Grotesca | `0.86rem` | 400 | 1.45 | 0 |
| Índice de Análises — ação | Grotesca | `0.82rem` | 500 | 1.2 | 0 |

A leitura do console do hero é a exceção da escala: o número sobe para `clamp(3rem, 6vw, 4.25rem)` com entrelinha `0.95` e a unidade acompanha em `0.875rem`. É a única leitura maior que o token de dado, porque é o resultado da primeira tela.

### Regras
- Um `<h1>` por página. Na ficha, o H1 é `Marca — Modelo`; na análise, o título editorial.
- Rótulos em mono são maiúsculos e curtos: `CAPACIDADE`, `CONSUMO ANUAL`, `REGISTRO`.
- Números sempre com unidade e separador pt-BR: `12.000 BTU/h`, `416 kWh/ano`, `R$ 40,61`.
- A serifa de leitura (Source Serif 4) nunca é usada em botão, tabela, campo ou navegação, nem na assinatura da marca; a Manrope é só da assinatura da marca.
- O mono nunca é usado em parágrafo corrido; só em rótulo, número, unidade, código e proveniência.
- Medida de leitura: 62–68 caracteres. Texto institucional e análise usam a coluna de leitura; a ficha usa a coluna larga com blocos de 68ch.

## Layout

O layout é uma grade de 12 colunas com uma régua visível no topo de cada seção. A página não "flutua": todas as bordas caem na grade.

### Larguras
- **Shell**: `90rem` (1.440 px) com `padding-inline` de `clamp(1rem, 4vw, 3rem)`.
- **Leitura**: `68ch` para institucionais, blocos explicativos e a coluna principal da Análise.
- **Catálogo**: largura do shell; a tabela pode ocupar todas as 12 colunas.
- **Índice de Análises**: largura de shell (`principal-shell`) com o conteúdo limitado a **74 rem**; a grade é de duas colunas no desktop e uma abaixo de 760 px.
- **Análise**: largura de shell (`principal-shell`) com o artigo limitado a **74 rem**; no desktop, grade de duas colunas (`minmax(0, 1fr) 15rem`, vão de 48 px) com a leitura em 68 ch e a lateral `sticky` de 15 rem, cabeçalho na largura toda. Abaixo de 900 px (`56.25rem`) a lateral some e o artigo fica em coluna única de 68 ch.
- **Ficha**: 12 colunas; topo em 8 colunas e corpo em 8 colunas com margem de 4 para notas quando houver espaço.

### Grade e ritmo
- 4 colunas abaixo de 640 px; 8 colunas de 640 a 1024 px; 12 colunas acima de 1024 px.
- Calha: 16 px no celular, 24 px no tablet, 32 px no desktop.
- Ritmo vertical: múltiplos de 8 px. Seções respiram com 64–96 px no desktop e 40–48 px no celular.
- A régua de seção é uma hairline de largura total com um rótulo mono à esquerda e, quando útil, uma contagem à direita.

### Cabeçalho e navegação
- Altura: 64 px no celular, 72 px no desktop (65/73 px com a hairline; `--altura-cabecalho-total` é o valor que os elementos sticky descontam). A barra é `position: sticky; top: 0` em todas as rotas, com `z-index: 35` (`--z-cabecalho`), acima do dock e da barra do catálogo e abaixo do painel de filtros e do menu.
- O cabeçalho é **sempre escuro** (`--profundo`, `#082F49`) em todas as rotas, com linha inferior azul-céu a 30% e tinta `--marfim`; não há estado transparente nem troca de cor ao rolar (Fase 16). O `main` de `/aparelhos/` usa a largura de shell como as demais rotas (ticket 160); a variante ampla do shell não existe mais.
- Marca à esquerda: logotipo SVG inline (metade branca, metade em gradiente `#7DD3FC` → `#38BDF8`, 36 px; 30 px no celular) e o título "Especialista do Ar" em **Manrope 700** (`1,25 rem`, entrelinha 1,1, tracking `--tracking-apertado`), com "do Ar" em `--brisa` (`#38BDF8`). O nome acessível do link é o próprio texto. Navegação à direita em grotesca 500, cada item com ícone de 18 px e rótulo, `padding-inline` de 4 px (`--esp-2`) e 16 px (`--esp-5`) de calha entre os itens. O item ativo tem barra de 2 px azul-céu embaixo, lavado azul-céu a 14%, texto marfim e ícone azul-céu; hover preenche o item de `--brisa` (`#38BDF8`) com `--brisa-tinta` (`#082F49`); o ativo em hover usa `--cabecalho-ativo-hover` (`#164E63`) com texto marfim. Nunca um pill.
- Abaixo de 900 px a fileira horizontal dá lugar a um **menu sanduíche** (ticket 112). O botão tem **44 × 44 px** com ícone de 24 px, borda azul-céu a 30%, `aria-expanded`, `aria-controls="menu-navegacao"` e nome acessível que alterna **“Abrir menu de navegação”** / **“Fechar menu de navegação”**; o glifo troca dos três traços para o X pelo estado `data-menu-aberto`. O painel abre logo abaixo do cabeçalho, **sólido em `--profundo`** com a sombra única de sobreposição e sem `backdrop-filter`: as seções em linhas de **56 px** com ícone de 18 px + rótulo, na ordem do desktop (Análises só quando há Análise publicada), o link **“Buscar aparelhos”** com a lupa levando ao catálogo e uma linha com **Contato, Política de Privacidade e Termos de Uso**, cada destino com alvo de 44 px. O item de menu do celular mantém o mesmo hover azul-céu e o ativo com barra lateral de 2 px. O painel não cobre a página inteira: a altura máxima é a da janela menos o cabeçalho, com rolagem interna, e o `body` não ganha `overflow: hidden`.
- O painel fecha com `Esc`, com toque ou clique fora e ao escolher um destino. Ao abrir, o foco vai ao **primeiro item**; ao fechar pelo botão ou por `Esc`, volta ao **botão**. O foco não fica preso: sem `tabindex` negativo, `Tab` segue para o conteúdo da página. A abertura e o fechamento são de **visibilidade + opacidade em 120 ms** (`--mov-hover`), nunca de altura, e `prefers-reduced-motion` zera o fade e o atraso.
- Sem JavaScript o botão não aparece e o painel fica **estático, numa segunda linha do cabeçalho**: as seções, a busca e os institucionais continuam no fluxo e alcançáveis. O flag `data-menu="js"` é gravado por um script inline no `<head>`, antes da primeira pintura.
- Em nenhuma largura o cabeçalho rola na horizontal: a faixa rolável que existia abaixo de 900 px saiu no #112, e a fileira do desktop cabe sem rolagem.
- Skip link visível no foco, primeiro elemento do DOM.
- **Prefetch seletivo (ticket 90):** só a navegação deliberada — header, rodapé, CTAs da home, trilha, cartões de Análise, "Comparar" e "Ver ficha" — leva `data-astro-prefetch`; o Astro usa `defaultStrategy: 'hover'` e `prefetchAll` fica `false`. A tabela do catálogo, links externos, `mailto:` e Ofertas de afiliado nunca pré-carregam; onde a composição pode herdar o atributo, ele vira `data-astro-prefetch="false"` explícito.

### Barra de ferramentas do catálogo
- `position: sticky; top: var(--altura-cabecalho-total)`, fundo giz, hairline inferior, `z-index: 20` (`--z-barra`).
- Contém a busca (rótulo só para leitor de tela), o botão "Pesquisa avançada", os chips do recorte, a contagem em mono tabular e a ordenação com direção.
- **Busca e botão dividem a mesma linha** (ticket 126): o campo e o botão "Pesquisa avançada" têm a **mesma altura de controle** (44 px) e ficam **alinhados pelo centro** em 320, 390, 768, 1024 e 1440 px. A lupa é **dentro** do campo (posicionada no centro vertical, com `padding-left` no input) e não empurra a linha; abrir o painel **não desloca** a grade da barra.
- A altura da barra é medida pela ilha e publicada em `--altura-barra-catalogo`; o `<thead>` sticky da tabela usa esse valor em `top` somado ao cabeçalho global e ao dock, para o cabeçalho parar logo abaixo da barra em vez de sumir atrás dela.
- No desktop são duas faixas: busca + botão; chips + contagem/ordenação.
- No celular são três faixas compactas, todas de 44 px e sem overflow: busca + botão; chips do recorte (quebram linha); contagem + ordenação. Os chips do painel avançado também mantêm alvo de **44×44 px**, mesmo quando o rótulo é curto. O rótulo "Ordenar por" fica só no nome acessível do campo e a contagem encurta com reticências.
- Quando a seleção para comparar tem ao menos um item, o dock sobe acima da barra, sticky em `top: var(--altura-cabecalho-total)` com `--z-dock` e a sombra única do sistema; nunca cobre a linha que está sendo lida. A ilha também mede o dock e publica `--altura-dock`: a barra gruda em `calc(var(--altura-cabecalho-total) + var(--altura-dock))` e o `<thead>` em `calc(var(--altura-cabecalho-total) + var(--altura-dock) + var(--altura-barra-catalogo))`, então cabeçalho, dock e barra formam um bloco só e nenhuma linha some atrás deles. Sem seleção o dock não existe e as duas alturas valem 0.

### Tabela
- Cabeçalho em mono maiúsculo, fundo `--mineral` a 60% sobre `--giz`, hairline inferior de 1 px.
- Linhas de 52 px no desktop e 48 px no celular. Zebra quase branca (55% papel + 45% giz) em todas as linhas pares.
- Números alinhados à direita, texto à esquerda, Classe centrada. Nunca centralizar texto corrido.
- A primeira coluna é o checkbox de comparação — quadrado de **20 px** dentro de um alvo de **44 px** —, com `aria-label` "Comparar Marca Modelo"; a coluna Modelo é a única com link.
- **A tabela continua tabela em todas as larguras.** Abaixo de 900 px, um contêiner de rolagem horizontal mantém a estrutura, com as colunas de seleção e Modelo fixas à esquerda e um aviso textual "Deslize para ver as colunas". O contêiner é focável e rolável por teclado. Nenhuma linha vira cartão.
- O aviso aparece abaixo de 900 px e desaparece depois da primeira rolagem horizontal quando o navegador suporta animações dirigidas por rolagem (CSS puro); sem suporte, ele permanece. Nenhum JS é adicionado para isso.
- Células fixas e cabeçalho sticky compartilham a mesma tabela: a seleção e o Modelo recebem `z-index` maior que o `thead`, e o `thead` maior que as células comuns, para nada se sobrepor ao rolar.
- O contêiner nunca faz a página inteira rolar na horizontal; só ele rola. A barra de rolagem é visível e o `overscroll-behavior-x` é contido.

### Ficha
- Trilha `Aparelhos / Marca / Modelo` no primitivo `Trilha`: `nav` com `aria-label`, o Modelo como página atual e nenhuma URL antiga alterada. A Marca da trilha é a Marca de catálogo, a mesma do link de recorte. O `BreadcrumbList` estruturado repete esses três itens em URL absoluta e fecha na URL canônica do Aparelho, sem criar um caminho que a página não mostra (ticket 86).
- Topo de datasheet: H1 `Marca — Modelo` maior que o do resto do site (`clamp(2.1rem, 4.2vw, 3.4rem)`, rastreamento `-0.025em`, entrelinha `1`), **etiquetas** de Classe (pelo primitivo, faixa quando as Variantes divergem), Situação e Registro(s) — rótulo mono mudo + valor em mono tabular, caixa hairline de raio 2 px, **nunca pill** —, **três leituras** (IDRS, Consumo anual, Capacidade) no primitivo `Leitura` — número mono grande, unidade em corpo menor, legenda curta e faixa quando as Variantes divergem — e **duas ações** de 44 px: "Comparar este modelo" (secundária, `?ids=<id>`) e "Imprimir ficha" (texto, com o ícone de impressora, chama `window.print()`).
- A leitura de Consumo anual é o link para "Consumo e custo"; nenhum valor é recalculado ou arredondado diferente do dataset.
- **Fita de leituras** (ticket 155): as três leituras ocupam a largura toda dentro de `.ficha-fita`, entre hairlines superior e inferior, em três colunas iguais (`repeat(3, minmax(0, 1fr))`), empilhando em uma coluna abaixo de `40rem`.
- **Abas da ficha** (ticket 155): `Resumo`, `Consumo e custo`, `Condições e registros` e, só quando há Análise publicada, `Leia a análise`. `Resumo` agrupa `#resumo`, `#especificacoes` e `#entenda-os-numeros`; `Consumo e custo` fica com `#consumo-e-custo` (a calculadora continua hidratada); `Condições e registros` agrupa `#condicoes-de-ensaio`, `#registros` e `#proveniencia`; `Leia a análise` fica com `#analise`. A aba inicial é `Resumo`. O `tablist` (`role="tablist"`, `aria-label="Seções da ficha"`) nasce `hidden` no HTML e os painéis (`role="tabpanel"`, `aria-labelledby`) saem sem `hidden`; sem JavaScript todos os painéis ficam visíveis. O script marca `data-abas="js"` no contêiner, revela a lista, esconde os painéis inativos e faz a troca com fade de `120 ms` (`--mov-hover`, desligado em `prefers-reduced-motion`). Cada aba tem `aria-selected`, `aria-controls`, `id` e roving tabindex; setas esquerda/direita circulam (ativando a aba ao mover), `Home`/`End` vão aos extremos, clique ativa, e a aba ativa mostra barra inferior de `2 px` em `--brisa`. O foco visível é um contorno de `2 px` em `--foco` com offset `-2 px` (dentro da aba, para a rolagem horizontal do `tablist` no celular não cortá-lo). Trocar de aba escreve a âncora da primeira seção do grupo na URL com `history.replaceState`, sem criar histórico.
- **Âncoras antigas** (`#resumo`, `#consumo-e-custo`, `#condicoes-de-ensaio`, `#especificacoes`, `#registros`, `#proveniencia`, `#analise`): cada seção mantém o próprio `id` e `tabindex="-1"` dentro do painel; ao carregar ou receber `hashchange`, o script abre o painel que contém a seção e rola até ela. O `role="tabpanel"` usa o `id` próprio (`ficha-painel-*`) para não duplicar a âncora da seção.
- **Corpo do datasheet** (ticket 76): cada seção abre com hairline superior, `24 px` de respiro (`--esp-5`) e o `h2` antes do conteúdo; nenhuma seção vira cartão decorativo. Cada seção tem `id` e `tabindex="-1"`; a primeira seção de um painel ativo não repete a hairline superior. O scroll das âncoras desconta o cabeçalho global pelo `:where([id])` da base, e a seção alcançada mostra contorno ciano no alvo/foco.
- **Resumo** em `<dl>`: uma linha por par, hairline inferior, rótulo em mono maiúsculo `--mudo` em coluna fixa de `12 rem` no desktop e valor em mono tabular. As cinco linhas são Capacidade nominal, IDRS, Classe, Consumo anual e Potência em espera; no celular o par empilha (rótulo acima do valor). Especificações usa a mesma forma.
- **Entenda os números**: quatro `<details>` fechados por padrão, como linhas de datasheet — hairline entre os itens, título em interface 500, marcador `+`/`−` em mono no ciano (`--foco-texto`) e alvo de 44 px no `summary`. Sem caixa, fundo ou raio; o texto só existe quando o item abre, em 68ch.
- **Condições de ensaio**: uma tabela por Variante, sem cartão. O título da Variante é mono de `0,875 rem`; a legenda da tabela (`<caption>`) declara a unidade — "Capacidade / potência elétrica, em W" — em mono `0,75 rem`, e a nota "Linhas da tabela: …" fica em mono no fim do bloco. O contêiner `.ficha-tabela` é focável (`tabindex="0"`, `role="group"`, `aria-label` com a Variante) e rola na horizontal com `overscroll-behavior-x: contain`; abaixo de 900 px a coluna de condição fica `sticky` à esquerda sobre `--papel`. Em 390 px as três colunas cabem com `4 px` de padding; em 320 px a tabela rola dentro do contêiner e a página não rola.
- **Registros INMETRO**: lista de linhas de 44 px com o número em mono e a situação como etiqueta hairline de raio 2 px e mono maiúsculo; **Ativo** usa a variante forte da Classe A (texto e borda) sobre o fundo lavado. **Proveniência** abre com a nota de linhas da tabela em mono e mantém a frase de que os valores são Valores oficiais.
- **Leia a análise** é uma seção editorial própria, painel da aba de mesmo nome, depois da Proveniência no documento: texto de leitura e título em interface como link de 44 px, sem o tom do dado oficial nem mistura com o Resumo.
- **Aparelhos em destaque** (ticket 154) é a seção `id="ofertas"`, abaixo das abas (fora delas, depois dos painéis), com `h2` "Aparelhos em destaque". Mostra os mesmos cartões, seleção e ordem da home para a **capacidade exata** do Aparelho (até 4, o **Cartão de Aparelho** `compacto` com a imagem padrão decorativa `alt=""`, placa 2×2, ações e faixa da Oferta), sem destacar o cartão do próprio Aparelho: em grade 4/2/1 (`.home-destaques-cartoes`). A capacidade aparece como rótulo estático em mono (`.home-destaques-rotulo`) e o bloco fecha com "Ver todos de N BTU/h →" para `/aparelhos/?btu=N`. A seção só existe quando a capacidade exata tem ao menos um destaque; um Aparelho sem destaque ou com capacidades divergentes nas Variantes não renderiza título nem grade. A Oferta própria não tem mais faixa separada na ficha: quando o Aparelho é um destaque, dela aparece no cartão; o componente de faixa de Ofertas continua na Análise.
- A seção de consumo e custo é um painel de instrumento: campos à esquerda, leitura grande à direita e a conta aberta abaixo, em mono.
- **Impressão (ticket 78):** a ficha é o documento que sai da tela. `@page` é A4 retrato com `16mm`/`14mm` de margem e o `@media print` troca os tokens por preto sobre branco (`--tinta`/`--grafite` `#000`, `--mudo` `#333`, `--linha` `#8a8a8a`, giz/papel brancos), zera sombras, sombras de texto, animações e transições e remove o fundo de tudo dentro de `.aparelho` — nenhuma superfície escura gasta tinta. Cabeçalho, rodapé, navegação, trilha, `.ficha-acoes`, `.ficha-aba-lista`, a seção `.ficha-destaques` e o link de saída (`.ficha-outros`) não são impressos; a fita de leituras imprime só as três colunas, sem as hairlines; o conteúdo nunca é cortado nem rola. As abas são ignoradas no papel: qualquer painel `hidden` pelo script volta a ser impresso (`.ficha-painel[hidden] { display: block !important }`), então todas as seções saem na ordem do documento independentemente da aba ativa. Um **cabeçalho de impressão** (`.ficha-impressao`, oculto na tela) abre a folha com o nome do site, `Marca — Modelo` em 16 pt e a linha mono `Origem: INMETRO · Versão da tabela: <hash> · obtida em <data>`. Essa linha repete a Versão da tabela do rodapé por necessidade do papel: a exceção ao "uma vez por página" do ticket 95 vale só para o bloco de impressão, que não aparece na tela. Títulos usam `break-after: avoid` e `orphans`/`widows: 3`; **Condições de ensaio** e **Especificações** começam em folha própria (`break-before: page`). As tabelas de ensaio perdem a rolagem (`overflow: visible`), a coluna fixa e o `nowrap`, em 9 pt, com a largura do papel e `thead` repetido; Resumo e Especificações em 7,5/9 pt. A calculadora imprime os valores atuais dos campos (UF, tarifa, horas, dias) como texto sem caixa, com a leitura principal em 18 pt, os fatores, a conta aberta e o aviso de estimativa — a ilha é hidratada antes da impressão. Na Análise, a faixa de Ofertas troca o badge colorido pelo nome da loja em texto e mostra a divulgação de afiliado como nota visível; a ficha não imprime a vitrine Aparelhos em destaque.

### Comparação
- Três slots no topo, numa lista rotulada "Modelos em comparação" (`<ol>` com índices visíveis `01`–`03`). Cada slot preenchido usa o **Cartão de Aparelho no formato `slot`** (ver "Cartão de Aparelho na comparação"): a placa, os links de leitura e a faixa da Oferta; abaixo vêm o `<dl>` de custo, "Trocar" e "Remover". O slot vazio é uma superfície giz com hairline de 1 px e raio 4 px. As ações do cartão vêm na ordem **Oferta → ações de leitura** e, no slot, **Oferta → custo → Trocar → Remover**: o CTA de afiliado só existe com Oferta publicada (sem espaço reservado quando não há), e Trocar/Remover usam os botões secundário e de texto, ambos com 44 px.
- O slot vazio mantém a superfície giz e é o primitivo `Campo` (rótulo mono, entrada giz de 44 px, `role="combobox"`, `aria-expanded`, `aria-controls` e `aria-activedescendant`). As sugestões ficam **no fluxo** (`position: static`), abaixo do campo, nunca sobrepostas; setas navegam, `Enter` escolhe e `Esc` fecha. Os ids descartados e o aviso de capacidades diferentes usam o primitivo `Aviso`: hairline ciano à esquerda, sem fundo amarelo legado.
- Não há mais matriz/tabela de atributos (revisão de 2026-12-16): os atributos que só a matriz trazia — Função, Tensão e Consumo anual — vivem no bloco `.comparar-cartao-dados` de cada slot preenchido, entre a placa 2×2 e as ações. O bloco é um `<dl>` no mesmo par rótulo/valor do custo (rótulo `--mudo` à esquerda, valor em mono tabular à direita), com faixa quando há Variantes e travessão quando falta dado, sem cor de "melhor" e sem elemento comercial. A placa 2×2 continua igual em todos os formatos do cartão.

- O painel de custo fica acima dos slots e usa os mesmos campos da ficha. Abaixo de 900 px os slots empilham em uma coluna e mantêm o alvo de 44 px nas ações; estados de vazio, um modelo, carregamento, erro de rede e ids descartados são explícitos, sem linguagem de "melhor", vencedor ou recomendação.
- No painel de custo, os inputs de horas e dias (sufixo decorativo `h` e `dias`) têm **46 px** de `padding-inline-end` — o sufixo de dias é mais largo que o de horas. Na ficha (ticket 154), os campos com sufixo e o select de Estado (UF) também usam **46 px** por um override no escopo `.aparelho`; a regra primitiva permanece 40 px e o Assistente continua 40 px (sufixos curtos `m²` e `m`). A referência da UF sai do grid de campos para a largura inteira do painel, com hairline de 1 px acima idêntica à do método (`.comparar-painel-metodo`) e o mesmo bloco mono mudo.
- O botão "Limpar comparação" usa `botao-secundario` do sistema — hairline, alvo de 44 px, ícone `x` antes do rótulo (o mesmo da remoção de filtro) e foco ciano herdado — e fica abaixo dos cartões, nunca sobre eles.

### Assistente
- Página única (ticket 140; cabeçalho e status das etapas no ticket 146): três grupos numerados sempre visíveis — `01 Ambiente e sol` (dois `<fieldset>`: "Onde você vai usar o ar-condicionado?" e "Qual é a incidência de sol?"), `02 Tamanho e pessoas` (formas e campo de área + pessoas em controle segmentado) e `03 Equipamentos` (contadores) —, cada um com `.assistente-secao-cabecalho`: o número `01`/`02`/`03` num tile de 32 px, o nome do grupo em mono maiúsculo (`--texto-rotulo`) e o status à direita; abaixo, o `h2` em `--texto-bloco`. As seções têm `gap: --esp-5`, `padding-block: --esp-7` e hairline de 1 px entre elas; a primeira não tem régua nem padding no topo. O status fica sempre visível desde o início: `Faltam N respostas` (ou `Falta 1 resposta`) em `--foco-texto`, com nome do grupo também em `--foco-texto` e tile de borda `--foco` e fundo `--foco-lavado`; `Completo` com ícone de check em `--classe-a-forte`, tile de borda `--classe-a-forte` e fundo `--classe-a-lavado`; e `Opcional` em `--mudo` no grupo 03, cujos contadores ausentes contam como zero. O cálculo das faltas usa as mesmas regras do motor: `ambiente` e `sol` no grupo 01; `areaDe` válido e `pessoas` no grupo 02. Sem barra de progresso, sem `Continuar`/`Voltar`/`Ver resultado` e sem estado de etapa: cada resposta grava a URL e atualiza o resultado na hora.
- No desktop (≥ 72 rem), `.assistente-layout` é uma grade de duas colunas iguais (`minmax(0, 1fr) minmax(0, 1fr)`, `gap: --esp-7`): `.assistente-perguntas` à esquerda e `.assistente-resultado-lateral` à direita, `position: sticky` com `top: calc(var(--altura-cabecalho-total) + var(--esp-4))`. Até 72 rem as duas colunas empilham: perguntas primeiro, painel de resultado abaixo, sem sticky.
- O painel de resultado é `.assistente-resultado-quadro` (hairline 1 px, raio `--raio-sm`, fundo giz, `padding: --esp-5`) com o `h2` "Sua capacidade recomendada" e `.assistente-resultado-leitura` (`role="status"`, `aria-live="polite"`). Antes de completar as respostas, mostra o estado de espera: travessão `—` decorativo em `--mudo`, o rótulo "Capacidade comercial estimada" e "Complete as respostas para ver a recomendação.". Com as respostas obrigatórias completas (contadores ausentes contam como zero), mostra a leitura grande, o rótulo, a confiança, a explicação, os fatores e a soma. Só a leitura do resultado fica na região viva; a vitrine e as ações ficam fora.
- No painel lateral, `.assistente-fator-detalhe` usa `--texto-rotulo` (12 px) e a linha de fatores usa `minmax(8rem, 10rem) minmax(0, 1fr) auto`; os rótulos ficam em uma linha e a maioria dos detalhes cabe em uma linha.
- Abaixo da grade, em largura total do shell: `.assistente-resultado-extra` (hairline superior, `margin-top` e `padding-block-start` de `--esp-6`) com `.assistente-extra-duas` em duas colunas iguais a partir de 72 rem — "O que assumimos" e "Como escolher e instalar" lado a lado —, a nota de tipo e `.assistente-aviso .aviso-texto` com `max-width: none` na largura da página; depois a vitrine de **Aparelhos em destaque** e o botão "Recomeçar".
- O resultado usa a leitura grande em mono, o rótulo "Capacidade comercial estimada", a confiança (`data-confianca` com cor e texto, marcada por hairline de 1 px na cor da confiança), os fatores em lista mono com BTU/h à direita e a soma; suposições e orientações vêm em bloco de nota e `<dl>` e o aviso usa o primitivo `Aviso`. A vitrine de **Aparelhos em destaque** e o CTA abrem a linha seguinte, em toda a largura do shell: a grade é a mesma da home — uma coluna no celular, duas a partir de 40 rem e quatro a partir de 64 rem —, com teto de 20 rem por cartão centralizado na célula. Os cartões só existem quando há Análise + Oferta na capacidade. No celular, tudo empilha em uma coluna e a leitura do resultado antecede os cartões.
- Cartões de opção compactos (ticket 135, cores da seleção no ticket 147): ícone de linha de 28 px centralizado e título, sem descrição; borda de 1 px sobre fundo giz, raio 8 px (`--raio-md`), altura mínima de 92 px nos ambientes e 84 px no sol (84/76 px a partir de 40 rem), seleção por fundo `--selecao-fundo` (`#E0F2FE`), texto e ícone em `--brisa-tinta` (`#082F49`) e borda de 2 px `--selecao-borda` (`#0284C7`); hover em cartão ou segmento não selecionado com borda `--selecao-borda` e fundo `--selecao-hover` (`#F0F9FF`); o hover do selecionado mantém a aparência de seleção. Ambientes em 3 colunas entre 40 e 60 rem, 6 acima de 72 rem e 1 abaixo de 40 rem; sol em 2 colunas abaixo de 60 rem e 5 acima de 60 rem; abaixo de 40 rem o cartão vira linha horizontal (60 px nos ambientes, 56 px no sol). Os ícones são próprios em `lib/icones.ts`: `quarto`, `sala`, `escritorio`, `cozinha`, `comercio`, `integrado` para ambientes; `sem-sol`, `manha`, `tarde`, `sol` (dia todo) e `ajuda` (não sei) para sol, com a nota "Não sei: assumimos sol à tarde" em mono abaixo do grupo. Pessoas é um controle segmentado (1 · 2 · 3–4 · 5–6 · 7+) de 44 px, `aria-pressed`, mono e sem cartão, com a mesma seleção azul-gelo. Formas de área têm 44 px, campos têm 48 px (`max-width: 24rem`) e o botão de forma selecionado também usa `--selecao-fundo`, `--brisa-tinta` e borda `--selecao-borda`, e os contadores ficam em 3 colunas a partir de 60 rem, com o rótulo acima dos botões; os botões +/− têm 44 px, `aria-label` e valor com `aria-live="polite"`, com os ícones `eletronicos`, `lampada` e `janela` (moldura com caixilhos e peitoril). Entradas numéricas usam `inputMode="decimal"` e mostram a unidade como sufixo decorativo. A legenda de cada `<fieldset>` usa entrelinha 1,6 e 8 px de margem inferior: a renderização especial da `<legend>` não recebe o `gap` da grade, e essa folga mantém o contorno de foco do primeiro cartão fora do texto em todas as larguras.
- Hover e press só com `(hover: hover) and (pointer: fine)`: cartões de opção e botões de contador sobem 1 px no hover e descem 1 px com `scale(.985)` no press. Sem ponteiro fino ou sob `prefers-reduced-motion`, restam só as trocas de cor e de borda.

### Breakpoints
`480px` (celular grande), `640px` (tablet retrato), `768px` (tablet), `1024px` (desktop), `1280px` (desktop largo), `1536px` (shell máximo).

## Elevation & Depth

O sistema é quase plano. Profundidade vem de tom, hairline e sobreposição sólida, não de sombra difusa.

- **Nível 0** — página em papel quase branco.
- **Nível 1** — giz com hairline de 1 px: tabela, campos, painéis; o **Cartão de Aparelho** é mineral (`--mineral`) sobre o papel, com a placa e os botões em giz.
- **Nível 2** — **azul-frio escuro** (`--azul-frio-escuro`): rodapé. Cabeçalhos de tabela são claros (mineral a 60% sobre giz, texto grafite). O petróleo (`--petroleo-profundo`) permanece como legado mas não é usado em superfícies novas.
- **Nível 2.0** — **console do hero**: giz sobre o campo profundo, hairline, raio de 14 px e a sombra do painel (`--sombra-console`). É a única superfície de conteúdo com sombra no site.
- **Nível 3** — sobreposição: dock de seleção, painel de filtros aberto no celular, menus e tooltips.

Regras:
- Nenhuma sombra em repouso, exceto o console do hero e a sombra de 1 px dos botões do Cartão de Aparelho (`0 1px 0 rgb(8 42 69 / 6%)`), que dá acabamento ao controle sem levantar o cartão. A sobreposição usa `0 1px 0 var(--linha), 0 16px 40px rgb(10 31 34 / 0.10)`; o console usa `--sombra-console`, calibrada contra o campo escuro.
- Sem `backdrop-filter`, sem vidro, sem blur.
- Nunca usar sombra para compensar falta de contraste; usar hairline e tom.
- O foco é sempre visível: contorno de 2 px **ciano** (`var(--foco)`, `#0E7490`) com `outline-offset: 2px` (com exceções de offset em âncoras e controles específicos) e, sobre tinta ou campo, marfim ou `--foco-sobre-escuro` (`#67E8F9`).
- A `::selection` usa o **acento a 28%** (`color-mix(in srgb, var(--brisa) 28%, var(--giz))`) com a tinta como texto. A seleção de controles usa a família azul-gelo (`--selecao-fundo`, `--selecao-borda`, `--selecao-hover`, `--selecao-ativa`) com `--brisa-tinta`.

## Shapes

- Raio padrão: **2 px** para campos, etiquetas, células e chips do catálogo; **8 px** (`--raio-md`) para os botões do Cartão de Aparelho, os controles do console (chips de sol) e sobreposições (dock, menus).
- **14 px** (`--raio-lg`) para painéis de conteúdo, o **Cartão de Aparelho**, o **cartão de Oferta da Análise** (ticket 151) e o **cartão do Índice de Análises** — o console do hero é o primeiro painel; o Cartão de Aparelho usa o mesmo raio em todos os formatos. A imagem padrão e o badge da loja continuam em 4 px (`--raio-sm`); o bloco da imagem padrão do cartão D usa `--raio-md` (8 px).
- **Nenhum pill em componente novo**. Nenhum raio maior que 14 px. Nenhum círculo, exceto o marcador de rádio/checkbox e ícones circulares de 32 px. As 999 px legadas em `global.css` estão inventariadas na spec da fase.
- Bordas de 1 px; seleção ativa e foco usam 2 px. Nos botões Unificado 3, o hover/foco desenha 2 px visuais com a borda de 1 px mais `box-shadow: inset 0 0 0 1px var(--selecao-borda)`, sem alterar o tamanho.
- **Símbolo da marca:** logotipo SVG inline no cabeçalho e no rodapé (Fase 16; cores Brisa Azul no ticket 147), à esquerda do título — metade branca, metade em gradiente `#7DD3FC` → `#38BDF8`, `aria-hidden="true"`, sem requisição extra. No cabeçalho os `id` de gradiente e máscara usam o prefixo `marca-` (`marca-gelo`, `marca-esquerda`, `marca-direita`); no rodapé usam o prefixo `rodape-marca-` (`rodape-marca-gelo`, `rodape-marca-esquerda`, `rodape-marca-direita`) para não colidir no HTML. O losango aberto do ticket 111 saiu em 2026-12-02 e não volta.
- Ícones de linha, 1,5 px de traço, 16/18/20/24 px, desenhados para a grade. O 18 px é exclusivo da navegação do cabeçalho. Sem ícones preenchidos, coloridos ou ilustrativos. A exceção é o CTA de Oferta (tickets 106 e 108): cada loja tem um badge de 2 px de raio com a cor oficial — amarelo `#f7d032` do Mercado Livre e fundo `#221f1f` da Amazon — e o SVG da marca em 16 px de altura, proporção preservada. Os traçados vivem em `apps/site/src/assets/lojas/`; loja desconhecida cai para o nome em texto, sem badge. Nenhuma requisição externa ou pacote de logos, e nenhuma marca é redesenhada em código.
- A régua de capacidade foi **retirada no ticket 94**. Desde o #93 a leitura de escala da primeira tela é o **simulador do ambiente**, que devolve uma capacidade com a conta aberta e as contagens daquela capacidade; a régua de seis faixas repetia a mesma afirmação num segundo gráfico. Não recriar a régua em nenhuma rota — nem como gráfico, nem como trilho, nem como lista de seis linhas com barra de proporção. A navegação por capacidade continua nos chips de **Capacidade** da Pesquisa avançada do catálogo — desde o ticket 126 são as seis capacidades exatas curadas, não faixas; a entrada editorial por capacidade exata da home foi entregue no #96 como lista de modelos, não como escala.

## Components

### Cabeçalho
Faixa de 64/72 px, `sticky` em todas as rotas, **sempre escura** (`--profundo`, `#082F49`) com linha inferior azul-céu a 30%. À esquerda, a marca: logotipo SVG inline (metade branca, metade em gradiente `#7DD3FC` → `#38BDF8`) e **"Especialista do Ar" em Manrope 700** (`1,25 rem`, entrelinha 1,1, tracking `--tracking-apertado`), com "do Ar" em `--brisa` (`#38BDF8`); o nome acessível do link é o próprio texto. À direita, a navegação em grotesca 500, cada item com **ícone de 18 px + rótulo** (Aparelhos, Comparar, Assistente e o condicional Análises, que só existe quando há Análise publicada); os ícones são `aria-hidden` e não entram na ordem de tabulação. O item ativo tem barra de 2 px azul-céu embaixo, lavado azul-céu a 14%, texto marfim e ícone azul-céu; hover preenche o item de azul-céu (`--brisa`) com `--brisa-tinta` (`#082F49`); sem pill. O foco no cabeçalho usa `--foco-sobre-escuro` (`#67E8F9`).

O estado transparente da capa e o script de rolagem de 24 px saíram na Fase 16: o cabeçalho tem a mesma cor em qualquer rota e posição de rolagem, sem `backdrop-filter` e sem transição de cor. O `main` de `/aparelhos/` usa a largura de shell como as demais rotas (ticket 160); o cabeçalho nunca deixou de ter o teto `--largura-shell`.

**Marca → topo (ticket 117).** Na home, a marca continua sendo `href="/"` com o nome acessível "Especialista do Ar", mas o clique é interceptado: a página rola ao topo com `behavior: "smooth"` (instantânea em `prefers-reduced-motion: reduce`) e o foco vai para o H1 (`tabindex="-1"`, `focus({ preventScroll: true })`). O anel de foco do H1 segue `:focus-visible`, então não aparece no clique de ponteiro e aparece na ativação por teclado. Nas demais rotas nada muda: o link navega para `/`. Sem JavaScript o clique também navega para `/`, sem ganhar `#` na URL.

Acima de 900 px vale a fileira descrita. Abaixo disso, o botão de 44 px com ícone de 24 px abre o painel sólido em `--profundo` com as seções em linhas de 56 px (ícone de 18 px + rótulo), o link “Buscar aparelhos” e a linha institucional; o hover do menu é azul-céu com tinta `--brisa-tinta` e o ativo tem barra lateral de 2 px; `aria-expanded` e o nome acessível alternam “Abrir/Fechar menu de navegação”, e o painel fecha com `Esc`, toque fora e escolha de destino, devolvendo o foco ao botão. Sem JavaScript ele fica estático, no fluxo, e o botão não aparece (ticket 112).

### Rodapé
Fundo **azul-frio escuro** (`--azul-frio-escuro`, `#082F49`), texto giz. No desktop (a partir de `64rem`) a grade tem três colunas com a Proveniência mais larga: `minmax(0, 1.45fr) minmax(0, 0.75fr) minmax(0, 1.05fr)`, `gap: var(--esp-8)`. Abaixo disso a grade empilha com a Proveniência primeiro. Cada destino institucional mantém alvo de 44 px.

A coluna **Proveniência** traz (ticket 156):
- o símbolo da marca do cabeçalho (mesmo SVG, ids únicos com prefixo `rodape-marca-`) e **"Especialista do Ar" em Manrope 700** (`1,25 rem`, entrelinha 1.1, tracking `--tracking-apertado`), com "do Ar" em `--brisa` (`#38BDF8`),
- a frase "Base de dados fundamentada nas informações oficiais do Programa Brasileiro de Etiquetagem (PBE), disponibilizadas pelo INMETRO, conforme a Portaria INMETRO nº 269/2021." (`.rodape-proveniencia-texto`, max-width `58ch`),
- a linha de fontes com ícone de cadeado de traço de 1,5 px (`.rodape-fontes`, cor `--mudo-escuro`) e o texto "Dados de referência provenientes de fontes públicas oficiais, com histórico de atualização e validação. Consulte a fonte oficial" seguido do link `gov.br/inmetro` para `https://www.gov.br/inmetro/pt-br` (`target="_blank" rel="noopener"`),
- o bloco **"Informações da base de dados"** (`.rodape-base-dados`, `display: grid`, `gap: 6px`, `opacity: 0.6`, `margin-block-start: var(--esp-2)`, `padding-block-start: var(--esp-4)`, hairline `--linha-escura` no topo) com rótulo mono maiúsculo e a linha da versão `Versão: <hash12> · Atualizada em <dd/mm/aaaa> · <n> registros` (`.rodape-versao`, mono, `tabular-nums`), derivada do `manifest.json` (`versaoAtual` via `versaoAtualDo`); a data `obtidoEm` é formatada como `dd/mm/aaaa` e a contagem `contagemLinhas` em pt-BR (`Intl.NumberFormat("pt-BR")`); quando a contagem é `null` ela é omitida.

As colunas **Institucional** e **Transparência** continuam como estão: navegação para Contato, Política de Privacidade e Termos de Uso, e o bloco único de transparência com o leitor (projeto independente, não filiado ao INMETRO nem ao Procel, não vende diretamente, comissão de afiliado sem custo ao visitante).

Rótulos mono e parágrafos secundários usam **mudo escuro** (`--mudo-escuro`, `#B9CCD6`, acima de 4,5:1 sobre o fundo); nenhum texto do rodapé fica abaixo de AA. O foco nos links do rodapé usa `--foco-sobre-escuro` (`#67E8F9`) com contorno de 2 px e offset de 2 px.

Desde o ticket 95 a linha da **Versão da tabela** aparece **uma única vez por página**, dentro do bloco de informações da base da Proveniência, em mono de `0,75 rem` com `font-variant-numeric: tabular-nums`. A metodologia da home não repete a linha, e o hero não abre com rótulo acima do H1. A coluna **Proveniência** concentra a proveniência desde o #100 e absorve a nota de fontes que ficava no fim da metodologia desde o #109; desde o #156 a frase cita o PBE, o INMETRO e a Portaria INMETRO nº 269/2021, e o ciclo de referência de 2.080 h/ano não vive mais aqui — ele está na ficha técnica ("Entenda os números") e na calculadora. A frase não duplica a Versão da tabela nem cria uma quarta coluna. A data na nota das Análises cujo Modelo saiu da tabela é o estado daquela análise, não a linha de versão, e permanece.

O rodapé é **cor sólida** `--azul-frio-escuro` (`#082F49`), sem imagem de fundo (ticket 147). O antigo `<picture>` com `footer.avif`/`footer.webp` saiu do HTML e do CSS; o container não reserva camada de imagem. Os links mantêm giz com hover em `--brisa` (`#38BDF8`).

**Favicon (ticket 156):** `favicon.svg` e `favicon.ico` publicados em `public/` a partir do mesmo símbolo da marca, linkados no `<head>` global de todas as rotas (incluindo o 404) via `<link rel="icon">`.

### Botão primário (Unificado 3)
Fundo **azul-petróleo** (`--azul-frio`, `#0F3D5C`), texto branco, borda de 1 px transparente, raio 2 px, altura 44 px, padding 10×20, grotesca 500. Hover e foco: fundo `--selecao-fundo` (`#E0F2FE`), texto `--brisa-tinta` (`#082F49`) e **borda visual de 2 px** `--selecao-borda` (`#0284C7`) feita com a borda de 1 px mais `box-shadow: inset 0 0 0 1px var(--selecao-borda)` — sem mudar o tamanho do controle. Active: fundo `--selecao-ativa` (`#BAE6FD`), a mesma borda de 2 px e texto `--brisa-tinta`, com deslocamento de 1 px. Disabled: 45% de opacidade. O foco de teclado continua o contorno de 2 px `--foco` (`#0E7490`). Ícone opcional à direita, 16 px. Em repouso, sem sombra.

### Botão secundário (Unificado 3)
Fundo giz, texto `--tinta` (`#0F172A`), borda de 1 px hairline, mesmo tamanho. Hover e foco: fundo `--selecao-hover` (`#F0F9FF`), borda `--selecao-borda` (`#0284C7`) e texto `--brisa-tinta` (`#082F49`). Active: fundo `--selecao-fundo` (`#E0F2FE`), borda `--selecao-borda` e texto `--brisa-tinta`. O foco de teclado continua o contorno de 2 px `--foco`. É o padrão para ações não destrutivas fora do fluxo principal; os botões do Cartão de Aparelho mantêm raio de 8 px e usam os mesmos estados de hover/foco/ativo.

### Botão de texto
Sem fundo e sem borda, texto tinta ou `signal-ink`, sublinhado de 1 px no hover. Usado em "Limpar filtros", "Trocar", "Remover" e navegação terciária.

### Campo
Rótulo mono acima, campo giz com borda hairline, raio 2 px, altura 44 px, texto grotesca. Foco: borda tinta + anel ciano de 2 px. Erro: borda `classe-f`, mensagem em grotesca pequena na variante forte de `classe-f` com ícone de 16 px. Ajuda: mono 0,75 rem em mudo. Select com seta desenhada, não nativa.

### Chip de filtro
Fundo papel, texto grafite, borda transparente, raio 2 px, altura 32 px (44 px no celular). Ativo: fundo `--selecao-fundo` (`#E0F2FE`), texto `--brisa-tinta` (`#082F49`), borda de 2 px `--selecao-borda` (`#0284C7`) e peso reforçado; quando a seleção tem cor de Classe, vale a cor lavada/forte da Classe. Hover não selecionado: borda `--selecao-borda` e fundo `--selecao-hover` (`#F0F9FF`); o hover do selecionado mantém a aparência de seleção. O chip de resumo tem um "×" de 16 px com alvo de 44 px e `aria-label` "Remover filtro …".

### Etiqueta de Classe
Letra A–F em mono 600 na variante forte da Classe, fundo com a cor da Classe a 10% sobre giz, borda de 2 px na variante forte, raio 2 px, padding 2×6. Quando as Variantes divergem, mostra a faixa `A – C` com o tom da pior Classe e um `title` com a explicação. No **Cartão de Aparelho** a etiqueta entra na célula Classe da placa num tamanho próprio: 0,6875 rem, borda de 1 px, padding 1×5 e `min-width` de 1,5 rem; no formato denso do catálogo, 0,625 rem, padding 1×4 e `min-width` de 1,25 rem. O componente React espelhado é `EtiquetaClasseIsla.tsx`.

### Leitura de dado (readout)
Rótulo mono maiúsculo, valor em mono 1,75–2,5 rem, unidade em mono 0,75 rem, legenda em grotesca pequena. Sem caixa; a hierarquia vem do tamanho e da hairline acima. É o componente que substitui o "card de estatística" genérico.

### Hero
Decisão dos tickets 113 e 147 (sobre 93, 95, 102 e 103): a primeira tela da home é um **campo de ar full-bleed**. O `main` da capa perde o teto e o padding (`largura="capa"`), o hero pinta `--profundo` (`#082F49`) de borda a borda e o conteúdo volta à shell por dentro; o resto da home segue num `.shell` normal. A imagem de fundo do campo de ar (`hero-desktop.avif`/`.webp`) é **só desktop**: entra via `<picture>` dentro de `.home-hero-campo` (`aria-hidden`) com `<source media="(min-width: 64rem)">` e um GIF transparente como fallback; abaixo de 64 rem a imagem não é exibida e o campo usa a cor CSS sólida `--profundo`. O `<picture>` é carregado imediatamente com `decoding="async"` (acima da dobra, sem lazy loading). Sobre a imagem desktop, `.home-hero-veu` aplica o gradiente escuro para manter o contraste do texto; no mobile o mesmo véu é um gradiente vertical de `--profundo` para a cor do campo. Duas camadas decorativas presas ao hero, todas `aria-hidden`: uma **lavagem radial fria** (dois gradientes radiais) e um **grão SVG estático** (tile em data-URI, sem animação). A luz respira em **18 s** (`--mov-respiro`), animando só `opacity`; nada de `filter`, `mix-blend-mode`, `background-position` ou `box-shadow` animados. As curvas decorativas que existiram no #113 saíram no fix de 2026-12-05, porque desenhavam linhas sobre a imagem de fundo. Com `prefers-reduced-motion` ou `forced-colors`, tudo para no estado final. O documento usa `overflow-x: clip` e a travessia foi verificada de 320 a 1920 px; o campo só existe na home.

**O título exato é "Seu conforto começa pela escolha certa."**, em duas linhas fixas no desktop ("Seu conforto começa" / "pela escolha certa.") e fluxo natural no celular, sem overflow em 320 px: o H1 vende a decisão, não o banco de dados. A voz é a **Schibsted Grotesk** — a mesma da interface —, sem kicker, eyebrow ou traço acima dele (ticket 95 e 102); a escala `clamp(2.5rem, 3.9vw, 3.5rem)` é calibrada para cada metade do título caber numa linha da coluna 6/12 a partir de 1024 px. O lead em Source Serif 4, em no máximo **52 ch**, diz o que a pessoa recebe: "Encontre o ar-condicionado ideal, compare modelos e escolha o mais eficiente para seu ambiente." No mobile, a fonte do título e do lead diminui (`.home-titulo` em `clamp(1.75rem, 5.5vw, 2.25rem)` e lead de `1rem` com entrelinha curta) e o respiro vertical do hero encolhe, para o simulador caber o mais alto possível na primeira tela. O bloco do simulador mantém o título "Descubra quantos BTUs o seu ambiente precisa". Abaixo dele vem a **prova de confiança** com um ícone discreto de escudo com check (`escudo-check`, 18 px) ao lado do texto "Informações técnicas baseadas em dados oficiais do INMETRO." — o ícone indica a origem dos dados e não se apresenta como um selo ou certificação do INMETRO; o texto é o elemento principal. Abaixo do desktop ela vem logo depois do console, na ordem do HTML; no desktop ela desce para a última linha da coluna do texto, **abaixo do Cartão de Aparelho**, de modo que o cartão e o console fechem na mesma linha (ver a decisão do ticket 120 abaixo). **O CTA "Encontrar meu ar ideal" saiu do HTML e do CSS**: o console é a ação, e não existe um segundo CTA na primeira tela.

A composição é **texto 6/12 e console 6/12** a partir de 1024 px, com o console alinhado ao topo do texto; abaixo disso o console vem **antes das promessas**, na ordem do HTML. A entrada é uma só: cada linha do título sobe do próprio mask e o console e as promessas chegam em 12 px de subida; o estado final já está no HTML e `prefers-reduced-motion` desliga tudo. O foco é de 2 px, marfim sobre o campo e ciano dentro do painel; os alvos têm no mínimo 44 px e hover/press só existe com ponteiro fino. O `title` da aba, a description, o canonical e os dois JSON-LD (`WebSite` e `FAQPage`) continuam citando "Ar-condicionado", "BTUs" e INMETRO — a palavra-chave sai do H1 visual, não da intenção de busca. Nenhuma contagem da base aparece no corpo do hero além da linha de resultado do console.

**Decisão do ticket 120:** no desktop, o espaço livre da coluna de texto — abaixo do lead e ao lado do console — mostra o **Cartão de Aparelho** do Aparelho em destaque da capacidade lida. O card só existe a partir de 1024 px e tem largura máxima de **20 rem**: senta na coluna do texto e não muda a largura do console. Ele **estica para preencher a linha da sobra**, então a borda inferior do cartão fecha exatamente na borda inferior do console em qualquer largura (1024–1920 px), e a prova de confiança fica abaixo dele, na última linha da coluna do texto. Usa o mesmo **Cartão de Aparelho no formato `compacto`** da vitrine da home — superfície mineral sobre o papel, imagem padrão 4:3 de 84 px sem padding, placa 2×2 com a Classe colorida, as duas ações e a faixa da Oferta, com contraste AA e foco visível —; a foto não é elástica e o container estica até a borda do console, ancorando o cartão pelo pé com a altura natural da vitrine (sem esticar os blocos nem abrir vão entre a placa e as ações), sem sombra nem embutir o cartão no console. Ele **não é um segundo CTA** do hero: é uma prateleira editorial da seleção de vitrines, no máximo um Aparelho por capacidade monitorada (hoje 9.000, 12.000, 18.000, 24.000, 30.000 e 36.000 BTU/h). Todos os cards monitorados vão no HTML; o da capacidade inicial (12.000) nasce visível e os demais `hidden`, com a imagem inicial `eager` + `fetchpriority="low"` + `decoding="async"` e as demais `lazy`, num quadro que não muda de altura entre as capacidades (sem CLS). O console emite `capacidade-hero` no primeiro render e a cada mudança; um script inline troca o card por **crossfade de 180 ms, só de `opacity`**, com o quadro parado — sem carrossel, setas, arraste, autoplay ou flip; `prefers-reduced-motion: reduce` troca na hora. Capacidade fora das chaves monitoradas ou com chave `null`: o card **não troca** e recebe o estado esmaecido. O esmaecido é do material (foto e faixa), nunca do texto: a placa e as ações de leitura mantêm o contraste AA e continuam operáveis; o botão da Oferta do cartão esmaecido usa o tom neutro, para não competir com o cartão ativo. Sem JavaScript, o card de 12.000 fica visível (ou o primeiro do arquivo, se ela não existir). No mobile o card fica `display: none` e a imagem padrão decorativa não é baixada: o `<picture>` só resolve a imagem acima de 64 rem e, abaixo disso, o fallback é um GIF transparente embutido.

A atmosfera é assinatura, não tema: nenhuma outra rota ganha fundo escuro nesta fase. O campo é o único lugar do site onde luz e grão aparecem, e o console é a única superfície clara dentro dele.

### Cabeçalho de seção (home)
Decisão do ticket 102: as seções da home compartilham um único cabeçalho. Um ícone de linha de **20 px** dentro de um tile de **32 px** com hairline de 1 px (fundo giz, borda `--linha`, ícone `--azul-frio-texto`) fica ao lado do `h2` com `id`; abaixo dele pode vir um lead em uma linha de 62ch. As ações da seção — o link “Todas as análises” e o seletor de capacidade de Aparelhos em destaque — vivem no slot à direita e descem para baixo do título abaixo de 640 px. O tile não é selo, chip colorido nem ícone preenchido: identifica a seção, nunca decora. O mesmo componente é usado por **Aparelhos em destaque** e **Antes de decidir**; as seções que os tickets seguintes reescreverem reutilizam o mesmo primitivo, enquanto a ficha, o catálogo e o Assistente mantêm os cabeçalhos próprios já documentados.

### Simulador do hero
Decisão dos tickets 104 e 113 (sobre 93): o **console do ambiente** é a promessa da home executada na primeira tela e a única superfície clara do campo. A pessoa move a área (8–60 m²) e escolhe a incidência de sol; o motor puro do Assistente devolve a capacidade comercial, com a conta aberta e o que a base tem naquela capacidade. O painel é giz, com hairline, raio de **14 px** (`--raio-lg`) e a sombra do console (`--sombra-console`). O cabeçalho traz o título de interface **"Descubra quantos BTUs o seu ambiente precisa"** em `--texto-secao`; sob ele vem "A área e o sol já bastam para uma primeira estimativa." (o antigo sobretítulo mono "SEU AMBIENTE" foi removido na revisão do ticket 113). O controle de área (ticket 131, cores da Brisa Azul no ticket 147) desenha o trilho em CSS, sem imagem: a régua pontilhada de 3 px, o preenchimento em gradiente de azul-céu (`--brisa`, `#38BDF8`) para azul-petróleo (`--azul-frio`, `#0F3D5C`) terminando na alça, e uma **alça vertical de 16 × 34 px** com borda de 2 px em azul-petróleo (`#0F3D5C`), interior em azul-céu e raio de 6 px — em ambas as famílias de navegador, WebKit e Firefox. O valor fica numa **pílula azul-céu** um pouco maior (texto em `--texto-pequeno`, altura mínima de 28 px, padding de 10 px, peso 600) com texto em `--brisa-tinta` (`#082F49`) e mono tabular, o mesmo texto de antes (`16 m²`). A alça é o detalhe de brisa do console: o preenchimento da régua é azul-céu a azul-frio, e a alça não é círculo. `aria-valuetext` e uma **régua de marcas a cada 4 m²**, com os rótulos 8 m²/60 m² nos extremos. O preenchimento é um elemento próprio (`.hero-area-preenchimento`) com `width` calculado a partir do mesmo ponto central da alça (8 px + fração × (100% − 16 px)), então o gradiente termina exatamente sob a alça; o pontilhado do trilho fica por baixo, coberto por completo no trecho preenchido (base giz opaca de 5 px com o gradiente de 3 px centrado, para o antialias das bordas não revelar os pontos) e visível só no trecho não preenchido. As marcas de 8 m²/60 m² ficam nos extremos da régua, não sob a alça: a escala mostra os limites e a alça mostra a posição. "Incidência de sol" mantém o ícone `sol` de 16 px; os quatro chips têm 44 px, `aria-pressed` e o selecionado é **preenchimento de brisa com a tinta por cima** — a brisa nunca vira texto. A leitura de capacidade é mono em `clamp(3rem, 6vw, 4.25rem)`, com a unidade menor, e **só ela** entra em `aria-live`; a conta aberta fica fora da região viva. Abaixo da leitura vêm a linha de contagem ("N aparelhos de 12.000 BTU/h · N com Classe A" no estado padrão) e o `<dl>` de três linhas — **Área × sol**, **Capacidade calculada** e **Faixa comercial** —, com os rótulos em mudo e os valores em mono tabular à direita. As duas ações ficam lado a lado, com igual tamanho, num grid de duas colunas ("Continuar no Assistente" e "Ver aparelhos de 12.000 BTU/h"), e a nota abaixo ocupa a largura combinada dos dois botões. O Assistente completo continua linkado na nota, que também declara a estimativa. O HTML já traz o estado padrão (16 m², sol à tarde, 12.000 BTU/h), então o console funciona sem JavaScript; a ilha só acrescenta a interação. O antigo `id="simulador"` e o foco por fragmento saíram com o CTA do #113: não há mais âncora para o console.

**Decisão do ticket 98:** a antiga seção "Descubra quantos BTUs você precisa" saiu da home. Ela repetia a mesma estimativa de 20 m² do simulador e não trazia os fatores que ele não pergunta (pessoas, eletrônicos, lâmpadas e janelas), a conta aberta fator por fator nem a confiança. O Assistente completo continua em `/assistente/`, linkado na ação "Continuar no Assistente" do resultado (ticket 104), na nota do simulador e na metodologia. Não recriar passos numerados, CTA "Usar o Assistente" nem um segundo resumo do método na home.

### Aparelhos em destaque (home)
Decisão dos tickets 96, 105, 107, 114 e 129 (formato C, com o fundo cinza da opção A): a home tem **uma única vitrine de produto**, "Aparelhos em destaque", que substitui as antigas "Capacidades populares", "Marcas populares" e a grade de "Análises em destaque". Desde o #105 esta é a **primeira seção depois do simulador**: a faixa "Cobertura da base" (aparelhos, marcas, capacidades) saiu do meio da home por interromper o caminho entre o simulador e as fichas. Só entram na vitrine Aparelhos com **Análise publicada com imagem de abertura e ao menos uma Oferta** — nem só Análise, nem só Oferta bastam (ticket 114). Cada cartão é o **Cartão de Aparelho** compartilhado no formato **`compacto`** (ticket 129, ver a seção "Cartão de Aparelho"), em até **4 cartões por capacidade**, os mais recentes em Análise, sem ranking. O resumo, o título da Análise e a leitura de consumo ficam fora do cartão: o caminho para a leitura é o botão "Ver análise".

O **formato C** é um cartão de superfície **mineral** (`--mineral`) sobre o papel, de teto **20 rem**, centralizado na célula da grade, com borda de 1 px `--linha`, raio `--raio-lg` e padding de 16 px (`--esp-4`). A primeira linha traz a **imagem padrão 4:3 de 84 px** (hairline, raio de 4 px, sem padding, fundo giz, a imagem padrão decorativa inteira com `object-fit: contain`, `alt=""` e `aria-hidden="true"`, sem `object-position` nem a foto da Análise) à esquerda e, ao lado, a **marca e o modelo**: o logotipo SVG normalizado pela **área óptica** (ticket 128 — `largura = √(A·r)`, `altura = √(A/r)`, alvo de 1120 px² com foto, 760 px² sem foto; sem arquivo, a marca em texto caixa alta, peso 700 e `--tinta`) e o modelo em 0,8125 rem, peso 500 e `--grafite`. A **placa 2×2** logo abaixo tem os quatro dados técnicos em células giz separadas por hairline de 1 px sobre o mineral: `Capacidade:`, `IDRS:`, `Classe:` e `Tipo:`, com o rótulo mono de 0,6875 rem acima do valor mono tabular de 0,8125 rem; a **Classe usa a etiqueta colorida da tabela** (`EtiquetaClasse`, `[data-classe]`), em 0,6875 rem com `min-width` de 1,5 rem, borda de 1 px e padding 1×5; o dado ausente é travessão e IDRS/Classe viram faixa (`3,5 – 4,2`, `A – C`) quando as Variantes divergem. O `Tipo:` mostra "Split" quando o dado começa com "Split". Abaixo da placa ficam os **dois botões secundários iguais**, lado a lado — "Ver análise" e "Ver ficha técnica" —, de 40 px de alvo, fundo giz, borda `color-mix(in srgb, var(--tinta) 28%, var(--linha))`, raio de 8 px (`--raio-md`), sombra de 1 px, peso 600 e 0,8125 rem; hover/foco com fundo `--selecao-hover` (`#F0F9FF`), borda `--selecao-borda` (`#0284C7`) e texto `--brisa-tinta`, ativo com `--selecao-fundo`. No celular (`< 40 rem`) os alvos do cartão e da Oferta voltam ao mínimo de 44 px. A **faixa da Oferta V1** fecha o cartão no pé, com hairline no topo, badge oficial da loja à esquerda (32 px no catálogo denso; 36 px aqui) e "Ver oferta" com seta à direita (36 px de alvo, mesmo raio e sombra dos botões), os dois como links próprios para o mesmo destino, com `rel="sponsored nofollow noopener"`, `target="_blank"` e o aviso de afiliado só no `title` e no nome acessível (ticket 128). Duas fichas da mesma linha têm a **mesma altura** (`height: 100%` e a grade da vitrine).

O cartão não é clicável: **não tem hover de borda, sublinhado de título nem zoom na foto**, e não tem sombra, lift ou overlay. O retorno de hover vive só nos botões. Nenhum cartão vazio é renderizado.

A grade da vitrine tem breakpoints fixos (ticket 129):

| Largura | Colunas | Cartão |
|---|---|---|
| acima de 1024 px (`≥ 64 rem`) | 4 iguais (`repeat(4, minmax(0, 1fr))`) | teto de 20 rem, centralizado na célula |
| 640–1023 px (`40–63.99 rem`) | 2 iguais (`repeat(2, minmax(0, 1fr))`) | teto de 20 rem, centralizado na célula |
| abaixo de 640 px (`< 40 rem`) | 1 (`minmax(0, 1fr)`) | teto de 20 rem, centralizado na célula |

O seletor de capacidade fica no slot de ações do cabeçalho: com duas ou mais capacidades, chips de 44 px com `aria-pressed` que rolam em uma linha no celular. O chip selecionado usa a família azul-gelo — fundo `--selecao-fundo` (`#E0F2FE`), texto `--brisa-tinta` (`#082F49`, 12,1:1), borda de 2 px `--selecao-borda` (`#0284C7`) e peso reforçado —, como os chips de sol do simulador; o hover do chip não selecionado usa borda `--selecao-borda` e fundo `--selecao-hover` (`#F0F9FF`), e o hover do selecionado mantém a aparência de seleção. Com uma só, a capacidade vira **rótulo estático** em mono — nunca um chip solitário nem um botão desabilitado. Todos os painéis vão no HTML e um script inline só esconde os inativos e troca o `aria-pressed`; a capacidade selecionada não vai para a URL. Cada painel fecha com "Ver todos de N BTU/h →" apontando para `/aparelhos/?btu=N`, no tamanho de interface (`--texto-ui`, 1 rem): é a saída do painel, não uma nota de rodapé. Uma capacidade sem destaque não vira painel vazio; não há teto de painéis.

### Cartão de Aparelho (compartilhado)
Decisão do ticket 119: o cartão da home deixa de ser markup próprio e vira um **primitivo compartilhado** — um contrato só (`src/lib/cartao-aparelho.ts`), **uma folha de estilo** e duas implementações finas com o mesmo HTML: `CartaoAparelho.astro` para o build e `CartaoAparelhoIsla.tsx` para as ilhas. Nenhuma cor, medida ou rótulo é escrito duas vezes. O primitivo recebe um Aparelho já resolvido: `aparelhoId`, marca, modelo, o Tipo oficial, a capacidade exata do bloco, as Classes e os IDRS declarados e, opcionalmente, a Análise publicada (URL e título) e as Ofertas exibidas; os campos legados `imagemAlt` e `imagemFoco` seguem aceitos no tipo por compatibilidade com o contrato antigo, mas não são lidos. **Análise e Oferta são opcionais no contrato:** as vitrines curadas sempre passam as duas; o slot da Comparação aceita qualquer Aparelho e degrada o que não existe.

Os blocos são os mesmos em todos os formatos: a **identidade** (marca e modelo), a **foto** (só no formato `compacto` e com Análise publicada: a imagem padrão decorativa), a **placa 2×2**, as **ações** e a **faixa da Oferta**. A superfície é sempre `--mineral` sobre o papel, com borda hairline, raio `--raio-lg` e padding de 16 px; a imagem padrão vive num quadro 4:3 de 84 px sem padding, com hairline, raio de 4 px, fundo giz, a imagem inteira com `object-fit: contain`, `alt=""` e `aria-hidden="true"`, sem `object-position`; não é link. No formato `compacto` a foto fica ao lado da identidade (`.cartao-aparelho-ident`); nos formatos sem foto a marca e o modelo ocupam o cabeçalho (`.cartao-aparelho-cabeca`) acima da placa. O logotipo SVG é normalizado pela **área óptica** do ticket 128: `largura = √(A·r)`, `altura = √(A/r)`, alvos de **1120 px²** no cartão com foto e **760 px²** nos formatos sem foto, sem altura fixa e sem marca escolher tamanho à mão; sem SVG, a marca vai em texto em caixa alta, peso 700 e `--tinta`, acima do modelo em 0,8125 rem, peso 500 e `--grafite`. A placa é única em todos os formatos: grade 2×2 de células giz separadas por hairline sobre o mineral, com `Capacidade:`, `IDRS:`, `Classe:` e `Tipo:` — este mostrando "Split" quando o dado começa com "Split" sem mudar o dado bruto —, rótulo mono de 0,6875 rem sobre valor mono tabular de 0,8125 rem, dado ausente em travessão e faixas quando as Variantes divergem; a **Classe usa a etiqueta colorida da tabela** (`EtiquetaClasse` / `EtiquetaClasseIsla`, `[data-classe]`), em 0,6875 rem com `min-width` de 1,5 rem, borda de 1 px e padding 1×5. As ações são "Ver análise" (só com Análise) e "Ver ficha técnica" (sempre), iguais, lado a lado, 40 px de alvo, fundo giz, borda hairline, raio de 8 px, sombra de 1 px, peso 600 e 0,8125 rem; hover/foco usam fundo `--selecao-hover` (`#F0F9FF`), borda `--selecao-borda` (`#0284C7`) e texto `--brisa-tinta` (`#082F49`), ativo usa `--selecao-fundo`; sem Análise, a ficha ocupa a linha inteira (`cartao-aparelho-acoes--unica`), sem vão reservado. A Oferta fecha o cartão numa faixa de largura inteira com hairline no topo: badge da loja à esquerda e "Ver oferta" à direita, cada um como **link próprio para o mesmo destino** (nunca aninhados), com `rel="sponsored nofollow noopener"`, `target="_blank"` e sem preço. O badge tem nome acessível próprio ("Ver oferta no Mercado Livre — link de afiliado" / "Ver oferta na Amazon — link de afiliado") e o botão mantém "Ver oferta — <loja> — link de afiliado". O botão "Ver oferta" tem 36 px de alvo, raio de 8 px, sombra de 1 px, peso 600 e 0,8125 rem, e usa os mesmos estados do botão primário (Unificado 3, ticket 147): em repouso `--azul-frio` (`#0F3D5C`) com texto e seta brancos (11,4:1); no hover e no foco, fundo `--selecao-fundo` (`#E0F2FE`), borda visual de 2 px `--selecao-borda` (`#0284C7`) e texto/seta em `--brisa-tinta` (`#082F49`); no pressed, `--selecao-ativa` (`#BAE6FD`) com `--brisa-tinta`. "Ver análise" e "Ver ficha técnica" continuam cinzas. O cartão esmaecido do carrossel da home mantém o botão da Oferta neutro (borda hairline, fundo mineral, texto e seta em tinta) em repouso e no hover, para não competir com o cartão ativo.

Os **formatos** mudam só a geometria, e são três: **`compacto`** é o da vitrine da home (#129, formato C), do hero (#120) e do Assistente (#122): imagem padrão 4:3 de 84 px ao lado da marca e do modelo, placa 2×2, as duas ações e a faixa da Oferta no pé, superfície mineral e teto de 20 rem. **`retangular`** é o do catálogo (#121, revisado no #130): o mesmo cartão em escala densa, sem foto e sem quadro reservado, **sempre em uma coluna**, com teto de 20 rem — cabeçalho com a marca (logotipo de área óptica 760 px² ou nome em texto) acima do modelo, a mesma placa 2×2, ações de 34 px e CTA de 32 px, badge e logotipo de 32/15 px, células com padding 4×8 px e fonts 0,625/0,75 rem; a etiqueta de Classe cai para 0,625 rem, `min-width` de 1,25 rem e padding 1×4; não repete o título nem o selo da Análise. A divisão horizontal que existia a partir de 768 px saiu no ticket 123 e a faixa de três dados + Tipo no pé saiu no #130 em favor da placa única. **`slot`** é o da Comparação (#122): sem foto, com o cabeçalho de marca e modelo, a mesma placa 2×2, as ações e, no fim do cartão, o custo, "Trocar" e "Remover" da página. Nos formatos sem foto o cartão começa no cabeçalho, não reserva quadro e não baixa imagem. Cartões com foto lado a lado mantêm a mesma altura em qualquer largura (`height: 100%` e a grade da vitrine) e os formatos sem foto também não esticam: nenhum hover levanta o cartão e nenhuma sombra existe no cartão em repouso (só a sombra de 1 px dos botões). Contraste AA, alvos de 44 px no celular e no desktop (34/32 px no catálogo denso só acima de 640 px) e foco visível valem nos três formatos. O antigo formato `retrato` foi removido no #130.

A home continua **sem hidratação**: usa o primitivo Astro e não ganha ilha nova; o cartão do hero acrescenta apenas o script inline da troca de capacidade (ticket 120). O primitivo React não cria ilha nova — é consumido dentro das ilhas existentes do catálogo, da Comparação e do Assistente. Nenhuma biblioteca, fonte, token ou asset novo entra com a extração, e o `tokens.test.ts` continua válido.


### Índice de Análises

Decisão do ticket 82, refeita no ticket 148 (variante D aprovada no protótipo da Fase 17): `/analises/` deixa a coluna de leitura e ocupa a **largura de shell**, com o conteúdo num teto de **74 rem**, numa **grade de duas colunas** no desktop (vão de 16 px) e uma coluna abaixo de 760 px. O H1 exato "Análises" e o lead permanecem; sem Análise publicada `getStaticPaths` devolve `[]` e a rota não entra no menu nem no sitemap (ADR-0015).

Cada Análise ocupa um **cartão D** igual aos demais: superfície **mineral** (`--mineral`) com hairline de 1 px (`--linha`), raio **14 px** (`--raio-lg`) e padding de 16×18×18 px. À esquerda fica a **imagem padrão decorativa** — o `.webp` único de split branco genérico frontal, 1184×880, salvo nos assets do site e exposto pelo helper/constante dos cartões — num bloco **4:3 de 128 px** (`104 px` abaixo de 760 px), com `alt=""`, dentro de um bloco `aria-hidden="true"`, `object-fit: cover`, `loading="lazy"` e `decoding="async"`; ela é a mesma em todos os cartões e **não é a foto de abertura** da Análise nem o `og:image`, que continuam vindo de `imagemDaAnalise`. Ao lado da imagem vêm a linha de **marca + capacidade** em Azeret Mono com tracking de **0.06em** (a marca em maiúscula, **0,8 rem**, peso 600 e entrelinha 1,25; a capacidade em **0,75 rem** e entrelinha 1,25, vinda de `consulta.json`, no mesmo tom `--mudo`) e o **modelo** em mono de **0,76 rem** e peso 500; o **título** em grotesca de **1,3 rem** (`1,2 rem` no celular), `text-wrap: balance`, é link do artigo. O **resumo** ocupa a largura toda em grotesca de **0,86 rem** com até **3 linhas** no desktop (`-webkit-line-clamp: 3`) e sem corte no celular. No pé, as ações ficam numa grade `1fr 1fr` com hairline superior e vão de 8 px: **"Ler análise →"** no botão primário (seta desenhada) e **"Ficha técnica"** no secundário (só quando há Aparelho na Versão atual), ambos com `min-height: 44px`, padding-inline de 10 px e fonte de 0,82 rem para caberem lado a lado no cartão. A numeração ordinal e a legenda de prancha saíram.

A **data de publicação não aparece na rota** — sem `<time>`, sem `datetime` e sem texto de data. O dado continua no frontmatter, em `analises.json`, no `Article.datePublished` do artigo e na ordenação do carregador (mais recente primeiro), mas a ordem não é anunciada: nenhum cartão é "o mais recente". Um **Aparelho Ausente** mostra só "Fora da tabela atual", sem modelo, capacidade, ficha técnica, marca ou BTU chutados, e a ação "Ler análise →" ocupa a linha inteira. Todo conteúdo vem do mesmo `carregarAnalises()` e da base publicada usada pela ficha.

No **hover** a borda do cartão passa a `--azul-frio` e o título é sublinhado; com foco dentro do cartão a borda usa `--foco` e o título também sublinha em `--foco`. Links e botões têm foco visível de 2 px em `--foco` com `outline-offset: 2px`. Não há sombra, pílula, carrossel nem segunda linguagem visual: a página reusa apenas os tokens e os primitivos de botão do sistema. Os cartões de outras páginas — home (Aparelhos em destaque e hero), Assistente e o próprio Cartão de Aparelho — usam a mesma imagem padrão decorativa desde o ticket 149, com `alt=""` e `aria-hidden="true"`; só a abertura do artigo e o `og:image` continuam usando `imagemDaAnalise`.

### Tire suas dúvidas (home)
Decisão do ticket 115 sobre os tickets 71, 99 e 109: FAQ e metodologia deixam de ser duas seções de largura inteira e passam a ser **uma seção só**, "Tire suas dúvidas", com um **controle segmentado** que alterna "Perguntas frequentes" e "Metodologia" — uma lista por vez, numa **coluna única de leitura** (máx. 68ch). O conteúdo é exatamente o de antes: oito perguntas e oito tópicos, mesmo texto, mesma numeração `01`–`08` em Azeret Mono de `0,75 rem` em `--mudo` (`aria-hidden`), mesmos `<details>` nativos fechados por padrão, com o título no `h3` do `summary` (no mínimo 56 px) e o marcador `+`/`−` em mono no ciano (`--foco-texto`) — o estado aberto troca só o glifo. O corpo do FAQ fica em interface e o da metodologia na fonte de leitura, porque ela explica em vez de responder em duas linhas. Abrir um item cresce a própria lista; não há animação de altura, e a numeração sai da posição na lista, não de um literal, então `PERGUNTAS_FREQUENTES` e o `FAQPage` continuam idênticos, na mesma ordem.

O controle é um trilho `--papel` com hairline de 1 px, raio de 2 px e dois botões de **44 px**, com o rótulo em grotesca; no celular ocupa a largura toda em duas colunas iguais. O ativo é **giz com hairline e a tinta** (16,7:1) e o inativo é `--grafite` sobre papel (6,5:1) — contraste AA nos dois estados —, com foco de 2 px em `--foco`. **Sem JavaScript o controle nasce `hidden` e as duas listas aparecem empilhadas**, cada uma com o próprio título; as abas são progressivas, nunca um requisito de leitura. Com JavaScript o script marca `[data-abas="js"]`, esconde o painel inativo e liga a semântica de abas — `role="tablist"`, `role="tab"` com `aria-selected`, `aria-controls` e `aria-labelledby` no painel, e **roving tabindex** (só a aba ativa para a tabulação). Setas esquerda/direita movem o foco circulando nas pontas, Home vai à primeira e End à última; `Enter`/`Espaço` (e o clique) ativam. As abas não mexem na URL nem criam histórico. A troca de painel é imediata, com um fade de 120 ms desligado em `prefers-reduced-motion`.

"Perguntas frequentes" é a primeira aba e abre ativa. A seção usa o cabeçalho do #102 com lead curto ("Entenda os critérios e escolha com mais segurança.") e, fechada a 1440 px, mede **647 px** contra os ~1.200 px das duas listas antigas. A nota de **Fontes** continua fora da home: a origem da base e a Portaria INMETRO nº 269/2021 vivem na coluna **Proveniência** do rodapé, que concentra a proveniência desde o #100 (frase PBE/INMETRO/Portaria nº 269/2021 desde o #156), e a Portaria segue no tópico "Vigência da classificação"; o ciclo de 2.080 h/ano vive na ficha técnica e na calculadora. Nada de promessa de economia, recomendação de compra ou segunda linguagem visual, e o JSON-LD `FAQPage` não muda, porque descreve o FAQ, não a metodologia.

### Tabela de Aparelhos
Decisão do ticket 72 sobre a base do 27/50/63, com a coluna "Análise" removida no ticket 127: a tabela deixa de ser uma grade uniforme e passa a ter **hierarquia de instrumento**. As colunas, nesta ordem, são seleção, Marca, Modelo (com `Função · Tensão`), Capacidade, Consumo, IDRS, Classe e Tipo — identificação, depois medida, depois qualificação.

- **Identificação.** A Marca é o dado secundário: mono de 0,75 rem, maiúscula, em `--mudo`. O Modelo é o único link e o único peso 500 da linha; sob ele, em 0,75 rem e `--mudo`, vêm `Função · Tensão`.
- **Medida.** Capacidade, Consumo e IDRS usam mono tabular, alinhamento à direita e uma unidade uma vez por célula (`12.000 BTU/h`, `416 kWh/ano`; IDRS não tem unidade), em 0,6875 rem e `--mudo`. O cabeçalho também alinha à direita.
- **Qualificação.** A Classe é a mesma etiqueta do primitivo (`EtiquetaClasse`): a letra em mono na variante forte, fundo lavado a 10% e borda de 2 px na variante forte, com a explicação no `title` e no texto para leitor de tela — a cor nunca é o único sinal. O Tipo lê em `--grafite`.
- **Linha analisada.** Marcador ciano de 3 px (`--foco`) no fio esquerdo da linha e fundo lavado a 7%; a linha não sobe para o topo. Nenhuma outra marca: sem selo, ícone ou coluna — a Análise é reconhecida só pela linha (ticket 127).
- **Densidade.** O respiro horizontal entre colunas é de 0,4 rem e a linha fecha em ~59 px (44 px de alvo + padding das células + hairline); o contêiner é centralizado na shell (`--largura-shell`) para não abrir folga lateral em telas muito largas.
- **Ordenação.** Cabeçalho em mono maiúsculo sobre o cinza do cabeçalho (`--mineral` a 60% sobre `--giz`), botão de 44 px de alvo e `aria-sort` no `th`; as duas setas ficam sempre visíveis — chevrons desenhados de 8 px, nunca glifos —, a ativa em `--azul-frio` e a outra na hairline.
- **Rolagem.** A tabela nunca vira cartões. Abaixo de 900 px ela mantém `min-width: 60 rem` dentro de um contêiner `/role="region"`, focável e rotulado, com `overflow-x: auto`, `overflow-y: clip` (para o `<thead>` continuar grudado no topo da página), `overscroll-behavior-x: contain` e barra de rolagem visível. Seleção e Modelo são `position: sticky; left: 0` (o Modelo deslocado pela largura da seleção), a Marca viaja entre as duas e passa por baixo do Modelo; a camada é corpo < cabeçalho < canto do cabeçalho. O aviso "Deslize para ver as colunas" aparece abaixo de 900 px e some depois de 24 px de rolagem só onde existe `animation-timeline`; sem suporte, permanece, sem JS. O único JS ligado à rolagem é o fallback do cabeçalho: onde `clip` resolve como `hidden` e cria um scrollport vertical, a ilha publica `--deslocamento-cabecalho` para o `<thead>` parar abaixo da barra em vez de aparecer entre as linhas.
- **Estados.** Carregando é um esqueleto com a altura da primeira página (50 linhas, a mesma altura da tabela real; com o anúncio em região viva), então a chegada do `consulta.json` não desloca a página; erro de rede é um alerta com "Tentar de novo"; recorte vazio é um estado com título, uma frase e "Limpar filtros". "Mostrar mais" continua em blocos de 50 e informa quantos restam em mono.

### Painel de filtros
Duas faixas nomeadas — **Aparelho** e **Desempenho** —, cada uma com rótulo mono maiúsculo e hairline superior. Campos em largura total, chips quebrando linha, no primitivo do sistema (32 px, raio de 2 px; 44 px no celular) e sem pill. A **Capacidade** vive nos chips de Desempenho como as **seis capacidades exatas curadas** — 9.000, 12.000, 18.000, 24.000, 30.000 e 36.000 BTU/h —, gravadas em `btu`; o `<select>` do mesmo campo guarda **todas** as capacidades da base, com "Todas as capacidades" como opção vazia, para quem procura um valor fora das seis. Chip e select editam o **mesmo valor** (`btu`): o chip acende quando a capacidade ativa é uma das seis e o `<select>` mostra a capacidade ativa (a opção vazia é o estado "sem filtro"). Escolher no `<select>` um valor fora das seis apaga o chip; nenhum controle produz intervalo. As chaves `btuMin`/`btuMax` **continuam sendo lidas** na URL para um link antigo filtrar como antes, mas não acendem chip nem têm leitura no resumo. Rodapé com contagem do recorte, "Limpar filtros" (só quando fora do padrão) e, no celular, "Ver N resultados".

No desktop o painel é embutido abaixo da barra (fundo giz, hairline, raio de 4 px). No celular vira uma sobreposição de tela cheia (`position: fixed; inset: 0`, `--z-painel`, rolagem interna e `overscroll-behavior: contain`), com `role="dialog"`, `aria-modal="true"` e nome "Pesquisa avançada"; o foco entra no painel ao abrir e fica preso ali, `Esc` fecha, o foco volta ao botão que abriu e o rodapé fica fixo com a contagem e o botão "Ver N resultados". Aberto por link com filtro avançado, o painel já abre como sobreposição.

### Dock de seleção
Decisão dos tickets 51 e 74: barra escura em **tinta** (`--tinta`), texto giz, **raio de 8 px** e a sombra única do sistema (`--sombra-sobreposicao`), sticky em `top: var(--altura-cabecalho-total)` (`--z-dock`) imediatamente **acima da barra de ferramentas**. Só é renderizada com ao menos um Aparelho marcado; sem seleção não há dock, nem espaço reservado. O conteúdo lê em uma linha no desktop: a contagem **`N de 3 modelos selecionados`** (tabular, sem caixa), os **nomes dos modelos em mono** de 0,75 rem separados por hairline escura, na ordem em que foram marcados, e à direita "Limpar seleção" como botão de texto giz (alvo de 44 px) e "Comparar" como link primário azul-frio. Com um só modelo, "Comparar" é um botão desabilitado — nunca um link para uma comparação de um. Com três, o dock avisa `Limite de 3 modelos por comparação.` e os checkboxes não marcados ficam desabilitados; ids da URL repetidos ou desconhecidos aparecem no próprio dock como aviso com contagem. No celular o dock ocupa a largura toda em duas faixas: contagem + ações na primeira e os nomes numa segunda linha que rola na horizontal em vez de crescer para três — abaixo de 360 px os nomes rolam e nenhum controle encolhe. O foco sobre a tinta é **giz** de 2 px. O dock nunca cobre a linha em leitura: a tabela e o `<thead>` descem pelas alturas medidas do dock e da barra.

### Vitrine de Aparelhos em destaque (catálogo)
Decisão dos tickets 44, 52, 74, 119 e 121: a vitrine **"Aparelhos em destaque"** vive num painel de giz com hairline de 1 px, raio de 4 px, sem sombra, **fora** da tabela e acima dela. Nunca entra na contagem, na ordenação nem no "Mostrar mais".

Os cartões são até **quatro fixos**, todos no **Cartão de Aparelho no formato `retangular`** (escala densa do mesmo cartão, revisada no #130), sem foto e sem quadro reservado, com teto de **20 rem** e centralizados na célula: superfície mineral com raio `--raio-lg`; cabeçalho com a marca (logotipo normalizado pela área óptica de 760 px² ou nome em texto em caixa alta, peso 700 e `--tinta`) acima do modelo (0,8125 rem, peso 500 e `--grafite`); a mesma **placa 2×2** dos demais formatos com **Capacidade**, **IDRS**, **Classe** e **Tipo** — este mostrando "Split" quando o dado começa com "Split" —, em células compactas (`dt` 0,625 rem, `dd` 0,75 rem, padding 4×8 px); a **Classe usa a etiqueta colorida da tabela** em 0,625 rem (`min-width` 1,25 rem, padding 1×4); depois as duas ações de 34 px/0,75 rem e a faixa da Oferta com o badge da loja (32 px, logo de 15 px) e CTA de 32 px/0,75 rem, `rel="sponsored nofollow noopener"` e o aviso no nome acessível; no celular (`< 40 rem`) os alvos voltam a 44 px. O cartão é o do **Aparelho**, não o da Análise: não repete a imagem, o título nem o selo da Análise, e nenhuma foto é baixada pelo bloco. A coluna única continua sendo a correção do ticket 123: a divisão horizontal a partir de 768 px não caberia nos cartões da grade densa.

A grade do catálogo tem breakpoints fixos (ticket 130):

| Largura | Colunas | Cartão |
|---|---|---|
| acima de 1024 px (`≥ 64 rem`) | 4 iguais (`repeat(4, minmax(0, 1fr))`) | teto de 20 rem, centralizado na célula |
| 640–1023 px (`40–63.99 rem`) | 2 iguais (`repeat(2, minmax(0, 1fr))`) | teto de 20 rem, centralizado na célula |
| abaixo de 640 px (`< 40 rem`) | 1 (`minmax(0, 1fr)`) | teto de 20 rem, centralizado na célula |

A ordem é a da **seleção** (`selecao.json` → `catalogo`, até quatro ids), não um ranking. Os cartões **não são filtrados** pelo recorte da tabela: continuam visíveis quando o filtro não os inclui. Sem lista curada (ou lista vazia), a regra automática monta a rede de segurança no cliente com a mesma seleção de Análise + Oferta, as capacidades mais compradas, os similares e a recência, limitada a quatro cartões.

A legenda fica num **slot de altura reservada** — duas linhas no celular, uma no desktop — e muda de texto sem mudar a altura: quando nenhum dos três passa no recorte, diz que os cartões são alternativas fora dele e nomeia a marca filtrada quando houver; quando algum passa, diz que é uma seleção editorial e que a tabela abaixo reflete o filtro. É texto real em Azeret Mono de `--texto-rotulo`, sem ícone de alerta e sem pill. A grade é de uma coluna no celular, duas a partir de 640 px e quatro a partir de 1024 px (ticket 130). Trocar filtros, marca, capacidade ou busca não muda a altura da seção nem a posição da tabela em relação a ela; o slot da legenda existe justamente para o texto não empurrar o que vem depois.

### Cartão de Aparelho na comparação
Decisão dos tickets 49 e 119, executada no #122 e revisada em 2026-12-16: cada slot preenchido usa o **Cartão de Aparelho no formato `slot`** — sem foto, com o cabeçalho de marca e modelo, a placa 2×2 de dados oficiais (Capacidade, IDRS, Classe colorida e Tipo), o bloco de **dados técnicos** (Função, Tensão e Consumo anual, abaixo da placa e antes das ações) e as ações "Ver análise" (quando há Análise) e "Ver ficha técnica", mais a faixa da Oferta quando há Oferta —, seguido do bloco de **custo** com o cenário atual e das ações **"Trocar"** e **"Remover"** da página. Aparelho sem Análise e/ou sem Oferta continua comparável: a placa, os dados, a ficha, o custo, "Trocar" e "Remover" permanecem, e os blocos ausentes não reservam vão. A Oferta fica só na faixa do cartão; o bloco de dados técnicos nunca recebe elemento comercial. Nenhuma imagem é baixada para os slots.

### Dados do cartão na comparação (ticket 80, revisado em 2026-12-16)
A matriz/tabela de atributos saiu: os cartões lado a lado passam a ser a única leitura da comparação. Os sete atributos da ficha continuam visíveis em cada cartão — Tipo, Capacidade, IDRS e Classe na placa 2×2; Função, Tensão e Consumo anual no bloco `.comparar-cartao-dados`, entre a placa e as ações, com o mesmo par rótulo/valor do bloco de custo (rótulo em `--mudo` à esquerda, valor em mono `tabular-nums` à direita) e sem borda própria. A placa 2×2 não muda em nenhum formato: o slot não vira 3×3, e home, catálogo e Assistente continuam com os quatro dados. O componente React do cartão ganhou um espaço opcional (`dados`) para o bloco, usado só pelo formato `slot`.

A neutralidade é visual e textual: faixa de mínimo a máximo quando há Variantes, travessão em dado ausente, nenhuma cor de "melhor" e nenhum elemento comercial no bloco de dados (Oferta fica só na faixa do cartão). A frase de diferença anual fica abaixo dos cartões: é factual, termina em `/ano` e usa interface com números tabulares — é prosa corrida, então não entra em mono (a regra geral do capítulo de tipografia continua valendo); o aviso de capacidades diferentes lembra que custo menor não é eficiência; a nota de estimativa e a afirmação de neutralidade permanecem visíveis abaixo.

O painel de custo vem antes dos slots em qualquer largura: 2–3 modelos, os mesmos quatro campos da ficha, o método em mono e o aviso de estimativa; abaixo de `640px` os campos viram uma coluna.

### Calculadora de custo
Decisão dos tickets 55 e 77: painel de instrumento dentro da ficha, nunca um formulário solto. É uma grade de duas colunas — os quatro campos numa coluna de `16 rem` à esquerda e a leitura à direita —, com hairline de 1 px, raio de 4 px e fundo giz; abaixo de 640 px vira uma coluna e os campos vêm antes do resultado, na ordem do HTML. Nada no painel calcula: os números vêm do motor puro e o contrato `uf`/`tarifa`/`horas`/`dias` não muda.

- **Campos:** UF, tarifa, horas e dias no primitivo de campo do ticket 68 — rótulo mono maiúsculo associado por `for`/`id`, controle de 44 px de altura, borda `--linha` e foco com anel ciano de 2 px. A unidade aparece como sufixo decorativo (`h` em horas, `dias` em dias); a tarifa já declara `R$/kWh` no próprio rótulo. A tarifa de referência da UF e a sua fonte ficam em mono de 0,75 rem e `--mudo` logo abaixo dos campos, sempre visíveis. No painel de comparação, a referência sai do grid de campos para a largura inteira do painel, com hairline de 1 px acima idêntica à do método.
- **Leitura:** o painel inteiro é uma região viva (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`). O número principal é o **custo estimado por mês**, em mono `clamp(2rem, 4vw, 2.5rem)`, tinta e tabular; abaixo dele, dois fatores em pares com hairline — **custo estimado por ano** e **consumo estimado por mês**. Com mais de uma Variante, custo, consumo e tarifa aparecem como **faixa** de mínimo a máximo (travessão curto entre os valores).
- **Sem consumo declarado:** não há conta. O painel fica numa coluna, a leitura mostra um travessão em `--mudo` e uma frase em interface explica que o Aparelho não declara consumo anual no INMETRO — nenhum número é inventado e nenhum campo aparece.
- **Conta aberta:** um `<ol>` de seis passos em mono, numerado por contador `01`–`06` em `--mudo`, com o rótulo em `--grafite` e o valor em tinta alinhado à direita (na mesma linha quando cabe, abaixo quando não cabe): consumo INMETRO, consumo por hora, uso informado, consumo mensal, tarifa e custo mensal, todos com unidade e formatação pt-BR.
- **Aviso:** grotesca de 0,875 rem em `--grafite`, em 68ch, declarando que o valor é estimativa, que não é um Valor oficial e que não é promessa de economia. O "Como calculamos" abaixo do painel é nota de datasheet — hairline superior, sem caixa, fundo ou raio.

### Assistente
Página única (ticket 140; etapas com status no ticket 146) com os três grupos numerados `01 Ambiente e sol`, `02 Tamanho e pessoas` e `03 Equipamentos` sempre visíveis; cada etapa tem cabeçalho com número em tile de 32 px, nome em mono e status (`Faltam N respostas`/`Completo`/`Opcional`), e os selecionados usam fundo `--selecao-fundo` (`#E0F2FE`), texto `--brisa-tinta` (`#082F49`) e borda de 2 px `--selecao-borda` (`#0284C7`); sem progresso nem navegação por telas. No desktop (≥ 72 rem), duas colunas iguais — perguntas à esquerda e painel `Sua capacidade recomendada` sticky à direita, com a leitura (`role="status"`, `aria-live="polite"`) ou o estado de espera (`—`, "Capacidade comercial estimada", "Complete as respostas para ver a recomendação."); abaixo, em largura total, `O que assumimos` e `Como escolher e instalar` lado a lado, a nota de tipo, o aviso (texto em largura total), os cartões de Aparelhos em destaque e "Recomeçar". O detalhe do fator no painel lateral usa 12 px e coluna de rótulo de 10 rem. Cartões de opção compactos com ícone de linha de 28 px e título (sem descrição longa; a nota "Não sei" fica abaixo do grupo de sol), pessoas em controle segmentado de 44 px e contadores com ícones próprios (`eletronicos`, `lampada` e `janela`). O resultado usa a leitura grande, o rótulo "Capacidade comercial estimada", confiança com `data-confianca`, fatores em lista mono com BTU/h à direita, soma, suposições em bloco de nota, orientações em `<dl>` e o aviso do primitivo `Aviso`. O CTA `/aparelhos/?btu=<capacidade>` e os cartões de **Aparelhos em destaque** fecham o bloco; sem Análise + Oferta na capacidade, só o CTA aparece. A partir do ticket 122 os cartões do resultado usam o **Cartão de Aparelho no formato `compacto`** (o mesmo da vitrine da home), com imagem padrão 4:3 de 84 px, a mesma lista de Aparelhos em destaque por capacidade da home (`destaques` da seleção), imagem padrão decorativa otimizada no build com larguras 168/252/336 px, `sizes="84px"`, `lazy`, `alt=""` e `aria-hidden="true"` (sem `object-position`), a placa 2×2 com a Classe colorida, as duas ações e a faixa da Oferta — em grade 1/2/4 colunas com teto de 20 rem centralizado, nenhum cartão sem Análise + Oferta e nenhuma chamada de rede nova. Esta experiência mora em `/assistente/`; desde o ticket 98 a home não tem uma versão resumida dela — só o simulador do hero e o link na nota dele.

### Análise editorial
Decisão do ticket 83, revista no ticket 150 na variante B aprovada: o `main` usa a largura de shell e o artigo tem teto de **74 rem**; o cabeçalho (trilha, H1, data e tempo de leitura) e o aviso de transparência ocupam a largura toda, e no desktop o conteúdo vira **duas colunas** — a coluna principal de leitura de **68 ch** e uma **lateral `sticky`** de **15 rem** (vão de 48 px, `top` abaixo do cabeçalho global). A lateral tem **"Neste artigo"** — links em interface de 0,82 rem para os H2 reais do corpo, na ordem do documento — e **"Dados do aparelho"** — marca, modelo, capacidade, Classe e tensão lidos da base publicada, em `<dl>` com rótulo em `--mudo`, valor em tinta tabular e travessão quando o dado falta; com o Aparelho fora da base, só "Neste artigo" aparece e a seção de dados some. A lateral é um `aside` rotulado ("Apoio à leitura") com `nav` e `section` nomeados pelos rótulos visíveis. Abaixo de 900 px (`56.25rem`) a lateral fica oculta e o artigo volta à coluna única de 68 ch. A trilha visual vem antes do H1 (`Início / Análises / título`, com `aria-current="page"` no último item) e o `BreadcrumbList` estruturado repete os mesmos três itens em URL absoluta, fechando na URL canônica da Análise (ticket 86). O H1 usa a grotesca em peso 500 (`--peso-medio`), `--texto-display`, `--entrelinha-display` e `--tracking-display`; a linha imediatamente abaixo traz a data ISO e `N min de leitura` em Azeret Mono tabular. O tempo vem do corpo MDX — 220 palavras por minuto, arredondado para cima, mínimo de um minuto —, nunca de número escrito à mão, e imports, tags e pontuação não entram na conta.

O aviso de transparência é **discreto** (ticket 150): 0,78 rem em `--mudo`, sem fundo, sem borda lateral, sem caixa e sem raio, com o mesmo texto de sempre, `role="note"` e `aria-label="Aviso de transparência"`; o rótulo "Aviso de transparência" usa peso 500 em `--grafite`. A explicação longa continua no rodapé e nos Termos. O corpo é Source Serif 4 em `--texto-corpo` (1,0625 rem) e `--entrelinha-corpo` (1,65), com `text-wrap: pretty` em parágrafos e itens de lista para não deixar palavra solitária no fim; o H1 usa `text-wrap: balance`. H2 e H3 usam Schibsted Grotesk, com pesos e entrelinha de interface; as listas não ordenadas marcam cada item com um quadrado de 1 px em tinta (as ordenadas mantêm numeral mono em `--texto-suave`); links são sublinhados por uma hairline em `--foco`; citações usam a serifa em itálico com hairline esquerda — o estilo é o da própria fonte variável, sem um quarto arquivo, para respeitar o orçamento de três fontes do ticket 88. Tabelas de dados herdadas do ticket 47 seguem na mesma coluna e continuam sendo `<table>` com `<caption>` e `scope`; quando os números não cabem no celular, a rolagem horizontal fica num contêiner `.analise-tabela` focável (`tabindex="0"`) e rotulado, que anuncia a direção da rolagem, sem transformar linhas em cartões.

Figuras vêm de `<Image>` com dimensões inferidas pelo `astro:assets` e `srcset` real: a abertura é `eager` por estar acima da dobra, as demais são `lazy`, e todas declaram `decoding="async"`. A legenda é texto real em Azeret Mono de `--texto-rotulo`, imediatamente abaixo da imagem; nenhuma foto é trocada ou inventada. No celular a coluna é única, as figuras ocupam a largura e as ações dos cartões genéricos empilham na ordem do HTML; a barra do cartão de Oferta mantém selo e botão lado a lado.

A ordem dos blocos é fixa: aviso de transparência, CTA de topo (Oferta no cartão da variante 2, ou ficha técnica quando não há Oferta), corpo com a **Oferta do meio** no ponto médio da leitura, CTA do Assistente, bloco de dados oficiais do INMETRO (ou o aviso de modelo fora da Versão), Oferta do fim quando existe e CTA final "Continue a pesquisa". Com Oferta, a Análise publica **três cartões de Oferta** — topo, meio e fim (ticket 151); o do meio é renderizado no MDX pelo componente `OfertaMeio`, que recebe o `aparelhoId`, resolve `ofertasDoAparelho` no build e não renderiza nada sem Aparelho na base ou sem Oferta. Os cartões genéricos (`CtaCartao` do Assistente, da ficha e de "Continue a pesquisa") continuam no cartão de hairline do sistema, com raio de 4 px, sem marca quando não são de produto; o bloco de dados oficiais só usa hairlines superior e inferior, sem caixa. Modelo fora da Versão, sem Oferta e sem imagem de abertura continuam publicando a Análise e degradando só as ações. `Article` JSON-LD, canonical e metadata são preservados; a imagem real de abertura é também o único `og:image` do site (absoluto, 1200 px, `og:type=article`), e uma Análise sem imagem não anuncia imagem nenhuma (ticket 86); o HTML segue publicando o conteúdo completo para leitura e rastreamento.

### Páginas institucionais e formulário de contato
Decisão dos tickets 57 e 84, com o envio revisto no ADR-0024. `/contato/`, `/politica-de-privacidade/` e `/termos-de-uso/` leem como o mesmo instrumento em modo de leitura: coluna de **68 ch** (`largura="leitura"` do shell), **H1 em grotesca display** (`--texto-display`, peso 500, `--tracking-display`), lead na **serifa de leitura**, seções com hairline de 1 px acima e **H2 em grotesca** (`--texto-secao`), a primeira seção sem hairline, parágrafos em tinta na serifa de `--texto-corpo` e links sublinhados com hairline que fica ciano no hover. Nenhuma caixa decorativa, nenhum cartão: o que separa é a hairline e o espaço em branco. O rodapé institucional marca a rota atual com `aria-current="page"`.

O contato é um formulário em três seções — **Seu contato** (nome, e-mail), **O que deseja tratar** (assunto) e **Sua mensagem** —, com campos do primitivo de **44 px**, rótulos mono maiúsculos visíveis (nunca placeholder como rótulo), validação inline em `--classe-f-forte` sob o campo, `aria-invalid` no controle e CTA **primário** de largura total. As opções de assunto saem da lista única do site (`ASSUNTOS_CONTATO`: Dúvida, Correção de dado do INMETRO, Parceria), com os mesmos rótulos em toda parte. O envio vai para `/api/contato`; o destinatário e a chave do provedor **nunca aparecem na página**. Enquanto envia, o botão fica desabilitado e diz **"Enviando…"** com `aria-busy`; o sucesso aparece em `--classe-a-forte`, recebe o foco e diz que a resposta vai para o e-mail informado; a falha aparece em `--classe-f-forte` com `role="alert"` e a mensagem do servidor. Abaixo do botão fica a nota em `--mudo`: os dados são usados só para responder e nada é guardado no site. A armadilha anti-spam é um campo invisível fora do foco (posicionado, nunca `display: none`), sem presença visual. Sem JavaScript, uma `<noscript>` explica e oferece o endereço de contato em texto. A Política de Privacidade publica o mesmo recorte: o formulário é o único ponto que pede dados, o provedor de e-mail atua como operador do envio e a mensagem vive na caixa de entrada, não no site.

### Oferta
O CTA leva ao endereço afiliado em nova aba (`rel="sponsored nofollow noopener"`, `target="_blank"`, sempre com `data-astro-prefetch="false"` explícito para o link não pré-carregar), com alvo mínimo de 44 px. Sem preço, sem selo de desconto, sem cor de urgência.

Na **Análise** (ticket 151), o cartão comercial é a **variante 2** aprovada: superfície `--mineral`, hairline de 1 px `--linha` e raio de 14 px (`--raio-lg`), em três linhas. A primeira traz o **modelo em mono** (`--fonte-mono`, peso 600, 0,95 rem) seguido da **marca** em interface (`--fonte-interface`, 0,8 rem, `--tinta`, caixa alta com rastreamento de 0,06 em); a segunda traz a **frase da posição** em interface de 0,82 rem em `--grafite` — topo e meio usam "Onde encontrar este modelo — a compra acontece na loja." e o fim mantém "Confira a tensão e a instalação antes de comprar na loja."; a terceira é a **barra de ação em `--giz`**, com `--raio-md`, sombra de 1 px na base e os dois lados alinhados: o **selo oficial da loja** à esquerda (logo de 16 px no badge de 2 px de raio e cor da marca, sobre `--giz`) e o **botão primário `Ver oferta →`** à direita, `flex: 1`, sem raio, nos mesmos estados do primário (repouso `--azul-frio` com texto e seta brancos; hover/foco com `--selecao-fundo`, borda visual de 2 px `--selecao-borda` e texto/seta em `--brisa-tinta`; ativo em `--selecao-ativa`). Selo e botão são **links próprios para a mesma URL**, nunca um link dentro do outro; cada Oferta do Aparelho ganha seu próprio par de links, na ordem do arquivo, dentro do mesmo cartão. O selo tem nome acessível próprio ("Ver oferta no Mercado Livre — link de afiliado" / "Ver oferta na Amazon — link de afiliado") e o botão mantém `Ver oferta — <loja> — link de afiliado`; o rótulo visível é o canônico `Ver oferta` (ADR-0023). O foco visível é um contorno ciano de 2 px com offset -2 px nos dois links; abaixo de 420 px o padding cai para 14 px, a barra para 46 px e o botão para 0,84 rem. O aviso de afiliado não é texto visível do cartão: ele vive no `title` do logo e no nome acessível dos links, com a divulgação por extenso no rodapé, nos Termos e no banner de cada Análise. **Na impressão** (ticket 78), o selo colorido dá lugar ao nome da loja em texto ao lado de "Ver oferta" (`.oferta-cta-loja-impressao` com `data-loja`), sem gastar tinta com o fundo da Amazon; a ficha mantém ainda a nota de divulgação abaixo da lista.

No **Cartão de Aparelho** (ticket 128) a faixa é a **V1**: hairline no topo e duas colunas — badge da loja à esquerda e botão "Ver oferta" com seta à direita —, cada um como **link próprio para o mesmo destino**, nunca um botão dentro de link. O badge tem nome acessível próprio ("Ver oferta no Mercado Livre — link de afiliado" / "Ver oferta na Amazon — link de afiliado"); o botão mantém "Ver oferta — <loja> — link de afiliado" e usa os mesmos estados do botão primário (Unificado 3, ticket 147): em repouso `--azul-frio` com texto e seta brancos (11,4:1); no hover e no foco, fundo `--selecao-fundo` (`#E0F2FE`), borda visual de 2 px `--selecao-borda` (`#0284C7`) e texto/seta em `--brisa-tinta` (`#082F49`); no pressed, `--selecao-ativa` (`#BAE6FD`) com `--brisa-tinta`. O cartão esmaecido do carrossel da home continua neutro nesses estados, seta inclusive. Fora do Cartão de Aparelho e do cartão da Análise, o restante do site mantém o padrão `[badge da loja] Ver oferta →` dentro de um único link, com o azul-frio da ação primária. Cada badge tem 2 px de raio e a cor oficial: Mercado Livre em `#f7d032` com o SVG path-based de `apps/site/src/assets/lojas/mercado-livre.svg` e Amazon em `#221f1f` com o SVG oficial de `apps/site/src/assets/lojas/amazon.svg` (wordmark branco, sorriso `#ff9900`); o badge da Amazon mantém o fundo escuro na faixa, ao lado do botão azul-petróleo em repouso. Os logotipos têm 16 px de altura e a proporção do viewBox — 20 px no cartão —; os traçados oficiais não são alterados e a versão do Mercado Livre com `<text>` foi recusada por depender de fonte. O nome da loja não aparece em texto visível: ele está no `alt` do logo, no nome acessível do link e no `data-loja` da impressão. **O aviso de afiliado não é texto do cartão** (ticket 108): ele vive no `title` do logo — o tooltip nativo ao parar o ponteiro — e no nome acessível `Ver oferta — <loja> — link de afiliado`. A divulgação por extenso fica no bloco "Transparência com o Leitor" do rodapé, nos Termos de Uso e no banner do topo de cada Análise. Só o rótulo "Ver oferta" sublinha no hover fora do cartão. A faixa da ficha mantém só o título e a lista e nunca se mistura à matriz técnica.

### Estado vazio
Título em grotesca 1,25 rem, uma frase em serifa, uma ação primária. Sem ilustração. Exemplos: catálogo sem resultado, comparação sem modelos, análise sem Oferta. A frase tem `max-width` de 46ch em geral; só em `/comparar/` (`.comparar-vazio`) ela ocupa a largura disponível sem teto, e as duas frases ficam em linhas separadas a partir de 900 px e inline abaixo disso (Fase 16). Na ficha, a calculadora sem consumo declarado não é um estado vazio de página: mantém o painel de instrumento, com a leitura em travessão e a explicação no lugar dos campos (ticket 77).

### 404
Página de leitura com o título "Fora da escala" (`--texto-display` em grotesca, peso 500), a frase "Esta página não está neste endereço. Escolha um destino para continuar." em serifa e links claros para Aparelhos, Assistente, Comparar e Home, nessa ordem. A moldura é a mesma das outras rotas (`.shell`, skip link, cabeçalho e rodapé), com `largura="leitura"`; o H1 usa `text-wrap: balance`. O caminho de volta é uma lista de destinos separada por hairlines de 1 px, cada link com rótulo em grotesca, nota curta em serifa e alvo mínimo de **44 px**; a grade é de uma coluna com `minmax(0, 1fr)` e `overflow-wrap: anywhere`, sem rolagem horizontal em 320 ou 390 px. Sem régua, sem gráfico de recuperação, sem ilustração e sem humor forçado: o caminho de volta é uma lista de destinos, não uma segunda escala. A rota sai como `404.html`, com `noindex` e fora do sitemap.

### Movimento
- Durações: 120 ms (hover/foco, chips e preenchimento do trilho), 180 ms (abertura de painel), 240 ms (dock, resultado e troca do número do console); o menu do celular (ticket 112) abre e fecha por opacidade em 120 ms, sem animar altura.
- **Atmosfera do hero (ticket 113):** a luz respira em **18 s** (`--mov-respiro`), `ease-in-out` e alternada. Só `opacity` entra na animação; `filter`, `mix-blend-mode`, `background-position` e `box-shadow` ficam de fora. Em `prefers-reduced-motion` e `forced-colors`, a atmosfera para no estado final. As curvas decorativas saíram no fix de 2026-12-05, porque desenhavam linhas sobre a imagem de fundo.
- **Cartão do hero (ticket 120):** a troca entre capacidades é um crossfade de **180 ms** só de `opacity`, com o quadro e a altura parados; a placa e os botões não se movem. `prefers-reduced-motion: reduce` remove a transição e troca instantaneamente.
- Curva: `cubic-bezier(0.2, 0, 0, 1)`.
- Uma entrada no hero, em sequência: cada linha do título sobe do próprio mask em 700 ms, 80 ms uma da outra; o lead, o console e as promessas entram com 12 px de subida em 520 ms quando a segunda linha está assentando (300–440 ms de atraso no desktop). Abaixo do desktop o título entra inteiro. No console, o preenchimento do trilho acompanha o controle em 120 ms e o número do resultado entra de novo em 240 ms a cada mudança.
- Nenhuma seção da home gira, desliza ou se revela com o scroll: desde o ticket 108 a grade do índice de Análises é estática, sem carrossel, controles ou rotação automática.
- Todo o resto é feedback imediato.
- O estado final já está no HTML: a animação só descreve a chegada sob `prefers-reduced-motion: no-preference`. Com `prefers-reduced-motion: reduce` ou `forced-colors: active`, nada se move e nada fica oculto.

## Do's and Don'ts

### Do
- Mantenha o chão quase branco e neutro: é ele que deixa o dado, a hairline e o azul-frio legíveis.
- Use a grade e a hairline para separar; deixe o espaço em branco fazer o trabalho.
- Escreva o número com unidade, origem e, se calculado, a fórmula.
- Use o mono para medir e a serifa para explicar.
- Mantenha as cores de Classe como dados, com legenda e letra; use o azul-céu só como sinal de interação.
- Prefira uma ação primária por tela; o resto é texto ou secundário.
- Verifique contraste real (4,5:1 texto, 3:1 não texto) e alvos de 44 px.
- Use o cabeçalho de seção com ícone na home: o mesmo primitivo, um ícone funcional por seção e as ações no slot.
- Teste 320 px, 390 px, 768 px, 1024 px, 1440 px e 1920 px.
- Use a brisa só como preenchimento, borda ou fundo de interação, sempre com `--brisa-tinta` por cima; nunca como texto sobre giz.
- Preserve a URL, o canonical, o JSON-LD e o conteúdo crawlável em toda mudança.

### Don't
- Não devolva o papel mineral esverdeado nem escureça o chão do conteúdo; as superfícies escuras são o **cabeçalho em todas as rotas**, o **rodapé**, o dock de seleção e o **campo da capa da home**. O conteúdo das demais rotas continua claro.
- Não use gradiente de página, glassmorphism, blur, sombra difusa ou card flutuante. A única luz é a atmosfera do campo da capa (radial frio e grão); a única sombra de conteúdo é a do console.
- Não use pill ou raio maior que 14 px em componente novo (as 999 px legadas em `global.css` estão inventariadas na spec da fase), ícone colorido ou ilustração decorativa — exceto os badges de marca do CTA de Oferta, documentados em Shapes e Oferta (tickets 106 e 108).
- Não use roxo, azul genérico de SaaS, verde "sustentável" de marca, laranja ou âmbar de urgência/alerta, nem petróleo esverdeado como cor de ação. O âmbar de sol não existe.
- Não use "melhor", "campeão", estrelas, nota, ranking ou selo de recomendação.
- Não prometa preço, desconto, economia ou prazo.
- Não esconda conteúdo atrás de animação ou scroll-jacking, e não reintroduza carrossel na home: os cartões de Aparelhos em destaque são estáticos, sem controles de anterior/próxima e sem script (ticket 114), e o cartão do hero troca só por crossfade, sem setas, arraste, autoplay ou flip (ticket 120).
- Não escreva "link de afiliado" como texto visível do cartão: o aviso vai no `title` do logo e no nome acessível dos links, e o texto completo fica no rodapé e nos Termos (tickets 108 e 151). Não repita o nome da loja em texto visível ao lado do logo (na impressão ele substitui o selo colorido), nem coloque "Ver oferta" dentro do badge da marca (ticket 106).
- Não repita a Versão da tabela: uma única ocorrência por página, no bloco "Informações da base de dados" do rodapé, em mono pequeno — nunca no hero nem na metodologia da home (tickets 95 e 156).
- Não reponha a faixa "Cobertura da base" nem qualquer painel com o total de aparelhos, marcas ou capacidades na home: o meio da página vai do simulador às fichas, e essas contagens só aparecem na `description` e no resultado do simulador (ticket 105).
- Não espalhe a transparência com o leitor em avisos separados: independência, vendas, preços acompanhados e comissão de afiliado vivem num bloco único no rodapé (ticket 100).
- Não use kicker/eyebrow acima do H1 da home: ele já diz "dados do INMETRO", então a antiga fita de calibração foi removida (ticket 95).
- Não recrie a chamada do Assistente na home: o simulador já entrega a estimativa e o caminho para a ferramenta completa são a ação "Continuar no Assistente" do resultado, a nota dele e a metodologia (tickets 98 e 104).
- Não exponha a metodologia da home como um paredão de parágrafos: cada tópico é um `<details>` nativo fechado, com o texto preservado (ticket 99), dentro da seção única "Antes de decidir" e da coluna de leitura (ticket 115).
- Não reponha a nota de fontes na home: a origem da base e a Portaria 269/2021 vivem na Proveniência do rodapé, o lugar único da proveniência (ticket 109), e desde o #156 a frase é PBE/INMETRO/Portaria nº 269/2021; o ciclo de 2.080 h/ano vive na ficha técnica e na calculadora.
- Não devolva o FAQ e a metodologia a duas listas de largura inteira em sequência: os dois são a mesma seção "Antes de decidir", com uma lista por vez no controle segmentado, uma coluna de leitura e os dois painéis no HTML para quem está sem JavaScript (ticket 115).
- Não devolva a faixa de navegação que rola na horizontal no celular: abaixo de 900 px o cabeçalho usa o botão de menu de 44 px, com o painel sólido de 56 px por item (ticket 112).
- Não troque densidade por cartões decorativos no catálogo e não devolva o carrossel de cartões de Análise: a vitrine é de **Aparelhos** e usa o Cartão de Aparelho `retangular`, sem foto, título ou selo de Análise (tickets 121 e 123).
- Não reintroduza a divisão horizontal do cartão `retangular` a partir de 768 px: na grade densa o cartão fica com ~292 px e o modelo quebra letra a letra, com a Oferta vazando do cartão (correção do ticket 123, mantida no #130).
- Não devolva o formato `retrato` nem a faixa de três dados + Tipo no pé do cartão `retangular`: os três formatos compartilham a placa 2×2 com a Classe colorida e a superfície mineral (ticket 130).
- Não use o azul-céu como texto: só `--foco-texto` é AA sobre giz e papel (ticket 102).
- Não use ícone de seção como ornamento: cada um identifica uma seção ou um controle, sempre em tile hairline e com `aria-hidden`.
- Não use o acento cheio como fundo de seleção com texto claro: a seleção de controles é `--selecao-fundo` (`#E0F2FE`) com `--brisa-tinta` (`#082F49`) e borda `--selecao-borda` (`#0284C7`).
- Não crie uma segunda linguagem visual para uma página "especial".
