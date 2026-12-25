# Protótipo descartável — Fase 17

Pergunta: qual direção visual seguir para a página de análises, para a
análise individual e para o cartão de oferta? Nada aqui entra no build do site.

## Como ver

```bash
cd .scratch/prototipo-fase17 && python3 -m http.server 4400
```

Abra no navegador:

- `http://127.0.0.1:4400/` — hub com os links
- `http://127.0.0.1:4400/analises.html` — página de análises
- `http://127.0.0.1:4400/analise.html` — análise individual
- `http://127.0.0.1:4400/oferta.html` — as 3 variações do cartão de oferta, lado a lado
- `http://127.0.0.1:4400/ficha.html` — **extensão da Fase 17**: 4 versões da Ficha Técnica (`?variant=atual|1|2|3`), com a seção Aparelhos em destaque, o campo de 46 px e o rodapé novo
- `http://127.0.0.1:4400/rodape.html` — **extensão da Fase 17**: rodapé atual e proposta, em sequência

Para regerar as páginas da extensão: `python3 .scratch/prototipo-fase17/build_ficha.py`.

Cada página tem a barra flutuante inferior para trocar as variantes (setas do
teclado `←`/`→` também trocam; a URL fica com `?variant=A|B|C`, e a análise
individual aceita ainda `&oferta=1|2|3`).

## O que cada superfície mostra

### Página de análises (`analises.html`)

Cada variante tem **layout e cartão próprios**. Os cartões usam a imagem padrão
nova (`assets/ar-condicionado-padrao.webp`, split branco genérico, vista
frontal, decorativa, `alt=""`). Os cartões 03 e 04 são exemplos inventados só
para testar a grade (hoje existem 2 análises publicadas). A legenda
`indice-prancha-legenda` saiu de todas as variantes; marca e capacidade viram
uma linha de metadados nova.

- **A — Pranchas em duas colunas:** cartão vertical com imagem grande 16:9 no
  topo; corpo com metadados, título, resumo e dois botões do sistema
  (`Ler análise` primário com seta e `Ficha técnica` secundário). 2 colunas no
  desktop, 1 no celular.
- **B — Compactos em três colunas:** cartão mineral com miniatura quadrada de
  64 px ao lado de marca/capacidade e modelo; título e resumo; dois botões
  dividindo a largura. 3 colunas no desktop, 2 em tablet, 1 no celular.
- **C — Horizontais em duas colunas:** cartão horizontal com imagem à esquerda
  (contida, fundo papel) e texto à direita; botões alinhados no pé. 2 colunas no
  desktop, empilha no celular.

### Análise individual (`analise.html`)

Usa o conteúdo real da análise publicada da Samsung. O aviso de transparência
ficou menor, sem fundo e em `--mudo`; os três cartões de oferta (topo, meio e
fim) aparecem com o cartão escolhido em `Oferta 1/2/3`.

- **A — Coluna única compacta:** a moldura atual de leitura (68ch), com o aviso
  discreto, os três cartões de oferta e os blocos genéricos no fluxo.
- **B — Duas colunas com índice lateral:** cabeçalho em largura total e, no
  desktop, uma coluna fixa à direita com "Neste artigo" (H2 da análise) e os
  dados do aparelho (marca, modelo, capacidade, Classe, tensão). No celular a
  lateral some.
- **C — Dossiê largo com faixa de dados:** moldura larga (78 rem), título maior,
  faixa de dados do aparelho sob o cabeçalho, corpo em 68ch centralizado e
  cartões de oferta em faixa larga (em ≥1200 px o cartão vira duas colunas:
  modelo/frase à esquerda e ação à direita).

### Cartão de oferta (`oferta.html` e dentro de `analise.html`)

Mesmo conteúdo nas três: linha 1 com modelo + marca (`F-AR60H12D1AW SAMSUNG`),
linha 2 com a frase e linha 3 com o selo da loja à esquerda e o botão
`Ver oferta` à direita. Dois links para o mesmo destino (selo e botão), como no
Cartão de Aparelho (ticket 128). O rótulo `Ver oferta` é o canônico (ADR-0023).

- **1 — Faixa dividida:** cartão branco com hairline; ação numa barra
  compartilhada, selo à esquerda e botão primário preenchendo a direita.
- **2 — Mineral com modelo em mono:** fundo mineral; número do modelo em mono,
  marca ao lado; barra de ação branca destacada.
- **3 — Cartão técnico com marca em pílula:** marca em pílula; barra de ação
  com selo em fundo mineral.

Na página `oferta.html`, cada variante aparece com a frase do topo e também com
a frase atual do fim da análise ("Confira a tensão e a instalação antes de
comprar na loja."), para comparar as duas opções de texto.

## Decisões já tomadas no grill (registro)

- Pasta `local/` na raiz, fora do git (`.gitkeep` versionado); caminho explícito
  continua opcional.
- Fluxo linear: um `pnpm selecao` → pergunta links → grava `local/briefing.md` e
  espera o Enter depois que o agente gerar `local/dossie.json` e
  `local/corpo.md` → checklist de imagens com prompt por imagem (`p` pula e
  remove a figura) → resumo → gravação → pergunta se apaga `local/`.
- Cada imagem declara `secao`, `alt`, `legenda` e `prompt`; o script valida o
  marcador sob o H2 da seção.
- Título repetido: bloqueado quando repete a terminação de 2+ palavras de outra
  análise; guia e templates sem a fórmula "vale a pena?".
- Estrutura: núcleo fixo (lead, dados oficiais, veredito, fontes) + 3–6 seções
  variáveis conforme o aparelho.
- Cartões de todas as páginas usam a imagem padrão; abertura da análise continua
  dentro dela e como `og:image`; `foco`/`imagemFoco` saem do fluxo novo (a
  validação continua aceitando análises antigas).
- Cartão do meio: marcador `{{oferta}}` no `corpo.md` (uma vez, entre seções;
  fallback no ponto médio com aviso).

## Escolhas feitas (aguardando o "ok" final)

- **Página de análises — variante D (mistura B + C, refinada):** grade de 2
  colunas com o cartão mineral de B e imagem média (bloco 4:3 de 128 px à
  esquerda, entre os 64 px de B e a coluna grande de C). O título fica ao lado
  da imagem, sobre a linha de marca/capacidade e o modelo em mono; o resumo
  ocupa a largura toda (até 3 linhas no desktop, sem corte no celular) e os dois
  botões ficam alinhados ao pé, separados por hairline. É o padrão de
  `analises.html`.
- **Análise individual — variante B (duas colunas com índice lateral):**
  cabeçalho em largura total e coluna lateral fixa com "Neste artigo" e os
  dados do aparelho; cartões de oferta no fluxo da coluna de leitura.
- **Cartão de oferta — variante 2 (mineral com modelo em mono):** fundo
  mineral, modelo `F-AR60H12D1AW` em mono com a marca ao lado, barra de ação
  branca com selo do Mercado Livre à esquerda e botão `Ver oferta` à direita.
- **Frases dos cartões:** topo e meio com "Onde encontrar este modelo — a
  compra acontece na loja."; o cartão do fim mantém a frase atual "Confira a
  tensão e a instalação antes de comprar na loja.".
- **Aviso de transparência:** menor, sem fundo e em `--mudo` nos três casos.

Abra `analises.html` e `analise.html` sem parâmetros para ver exatamente essas
escolhas (ou use `?variant=D` e `?variant=B&oferta=2`). As alternativas A/B/C e
Oferta 1/3 continuam na barra inferior para comparar.

## Extensão da Fase 17 — Ficha Técnica e rodapé

### Ficha Técnica — 4 versões (`ficha.html`)

Todas as versões usam a ficha real da SAMSUNG (12.000 BTU/h, com análise e Oferta)
e já trazem as mudanças pedidas na extensão: a seção `id="ofertas"` passa a se
chamar **Aparelhos em destaque** e mostra os **4 cartões** da capacidade do
aparelho (o mesmo Cartão de Aparelho `compacto` da home; 1 cartão real + 3 de
exemplo para testar a grade); o campo da calculadora com sufixo e o select usam
**46 px** de `padding-inline-end`; o rodapé é o proposto. A calculadora aparece
com os valores do build, mas não recalcula neste protótipo (sem hidratação).

- **Atual:** o datasheet linear de hoje, com a faixa de índice sticky, as três
  leituras no topo e as seções empilhadas na largura do shell. Serve de
  referência; a única diferença são as mudanças pedidas.
- **Variante 1 — Dossiê com índice lateral sticky:** o índice "Nesta ficha" sai
  da faixa horizontal e vira uma coluna fixa à esquerda (15 rem) com a nota de
  linhas da tabela; as leituras e as seções ficam na coluna principal, com a
  vitrine em 2×2. No celular a lateral vira uma lista em duas colunas acima do
  conteúdo.
- **Variante 2 — Painel de instrumento em grade de dados:** as três leituras
  moram num painel giz com hairline e raio de 14 px; o índice vira uma grade
  numerada `01`–`08` em 3 colunas; Resumo/Especificações/Registros e
  Entenda/Proveniência/Análise ficam lado a lado em duas colunas, enquanto
  Consumo e custo, Condições de ensaio e Aparelhos em destaque continuam em
  largura total.
- **Variante 3 — Ficha em abas com resumo fixo:** H1 maior, leituras numa fita
  de largura total e abas `Resumo · Consumo e custo · Condições e registros ·
  Leia a análise` (setas/Home/End no teclado); Aparelhos em destaque ficam
  sempre abaixo das abas.

### Rodapé (`rodape.html`)

A proposta mantém as três colunas (Proveniência mais larga, Institucional e
Transparência) e reescreve a coluna de Proveniência:

- símbolo da marca do cabeçalho + "Especialista do Ar" (Manrope 700, "do Ar" em
  azul-céu);
- frase PBE/INMETRO/Portaria 269/2021;
- ícone de cadeado (traço de 1,5 px, não emoji) + a linha de fontes públicas
  oficiais com o link `gov.br/inmetro`;
- bloco **INFORMAÇÕES DA BASE DE DADOS** com `opacity: 0.6` no texto branco
  (5,94:1 sobre o azul profundo, AA) e a linha
  `Versão: f54badb067ee · Atualizada em 25/11/2026 · 6.169 registros` (data
  convertida de `2026-11-25` e contagem no formato pt-BR).

O próximo `favicon.ico` sai do mesmo símbolo da marca (o site hoje não publica
favicon); o protótipo já usa `favicon.svg` na aba.

### Decisões fechadas no grill (2026-12-23)

- **Variante escolhida da Ficha Técnica: 3 — Ficha em abas com resumo fixo.**
  O `ficha.html` já abre nela; Atual, 1 e 2 continuam na barra para comparação.
- A seção `#ofertas` da ficha mostra os Aparelhos em destaque da mesma
  capacidade exata em **toda ficha** que tenha ao menos um destaque naquela
  capacidade; sem destaque, a seção não renderiza. Um aparelho com capacidades
  divergentes nas Variantes não escolhe uma capacidade arbitrária: a seção fica
  fora.
- A lista é **idêntica à da home** (mesma seleção, mesma ordem, mesmos cartões),
  sem destacar o cartão do aparelho da ficha.
- A Oferta própria do aparelho deixa de ter uma faixa separada; quando o
  aparelho é um destaque, a Oferta dele aparece no próprio cartão.
- A seção de Aparelhos em destaque **não é impressa**; o papel fica só com o
  datasheet oficial.
- O padding de **46 px** fica num override **só da calculadora da ficha**; a
  Comparação continua com o override dela e o Assistente mantém 40 px (sufixos
  curtos `m²` e `m`).
- O rodapé substitui a linha antiga "Versão da tabela: …" pelo bloco novo; a
  frase de proveniência antiga e a menção a 2.080 h/ano saem da coluna (ficam
  nos textos das seções e da metodologia). Coluna de Proveniência mais larga
  no desktop, como no protótipo.
- O bloco "Informações da base de dados" usa `opacity: 0.6` com texto branco
  (5,94:1 sobre o azul profundo, AA).
- O símbolo do rodapé e o favicon reutilizam o logotipo SVG do cabeçalho; no
  HTML real os ids do SVG precisam ser únicos (o protótipo já os renomeia).
- Numeração dos tickets: **#154** (ficha: destaques + 46 px), **#155** (ficha:
  variante 3 em abas), **#156** (rodapé + favicon) e **#157** (fechamento).

## Arquivos

- `index.html`, `analises.html`, `analise.html`, `oferta.html` — gerados por
  `build.py` a partir do HTML/CSS do build atual e dos assets copiados.
- `proto-base.css` — CSS real do site com as fontes apontadas para `fonts/`.
- `proto.css` — estilos das variantes e da barra flutuante.
- `proto.js` — troca de variantes por URL, barra e teclado.
- `assets/ar-condicionado-padrao.webp` — imagem padrão nova gerada para os
  cartões (1184×880, 4:3).
- `assets/analise/` — imagens reais da análise da Samsung para o protótipo.
- `shots/` — capturas em 1440 px e 390 px usadas na conferência.
- `build.py` — regera as páginas do protótipo.

Tudo aqui é descartável e fica fora do build. Depois da escolha, a direção
vencedora vai para `.scratch/especialista-do-ar/spec-fase17.md` e para os
tickets da fase.
