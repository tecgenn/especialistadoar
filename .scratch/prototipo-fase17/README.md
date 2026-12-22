# Protótipo descartável — Fase 17

Pergunta: qual direção visual seguir para a página de análises, para a
análise individual e para o cartão de oferta? Nada aqui entra no build do site.

## Como ver

```bash
cd .scratch/prototipo-fase17 && python3 -m http.server 4400
```

Abra no navegador:

- `http://127.0.0.1:4400/` — hub com os três links
- `http://127.0.0.1:4400/analises.html` — página de análises
- `http://127.0.0.1:4400/analise.html` — análise individual
- `http://127.0.0.1:4400/oferta.html` — as 3 variações do cartão de oferta, lado a lado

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
