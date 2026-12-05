# 114 — Aparelhos em destaque: cartões editoriais e saída das Análises em destaque

**What to build:** a home passa a ter **uma única vitrine de produto**: "Aparelhos em destaque". A seção "Análises em destaque" sai — ela repetiria os mesmos modelos num segundo cartão. "Aparelhos em destaque" permanece com o seletor de capacidade, os chips, o script inline e os helpers, mas passa a mostrar **Aparelho em destaque** — um Aparelho com Análise publicada (com imagem de abertura) **e** ao menos uma Oferta — em cartões editoriais: foto e título levam à Análise, o selo da loja + "Ver oferta" levam ao afiliado, "Ver ficha técnica" leva ao Aparelho, e a prancha, o IDRS e o consumo identificam o modelo.

**Blocked by:** 111 (marca, tipografia e tokens de campo).

**Skills:** `impeccable` — `reference/craft-floor.md`, `reference/component-review.md`, `reference/layout.md`. `design-taste-frontend` — `references/cards.md`, `references/photos.md` e `references/copy.md`. `ui-ux-pro-max` — a busca não tem verbete para "card" (`search.py "card" --domain ux` volta vazio); usar `"responsive grid"` e `"navigation"` como apoio e seguir o `DESIGN.md`. `ui-styling` — `references/shadcn-accessibility.md` (link/badge acessível).

**Status:** done

## Revisão (2026-12-05): o cartão compacto

O produto pediu um cartão menor, com a leitura e a compra separadas em botões:

- O lead perde "e oferta": fica **"Modelos com análise publicada, por capacidade."**
- O **resumo da Análise sai do cartão**; o título da Análise fica em `--texto-ui` e
  deixa de ser link.
- Abaixo do título, **dois botões iguais lado a lado**: "Ver análise" (Análise) e
  "Ver ficha técnica" (Aparelho), 44 px, hover com fundo `--mineral` e borda
  `--tinta` — não mais fundo papel.
- O centro do cartão é uma **placa de dados** com fundo `--mineral`: marca (logotipo
  SVG), modelo, capacidade, IDRS e Classe, cada rótulo antes do valor (`IDRS: 7`).
  O consumo anual e a prancha em hairline saem.
- A Oferta ocupa uma faixa de largura inteira: badge da loja (logo de 20 px) à
  esquerda e "Ver oferta" como botão primário azul-frio à direita, justificados.
- O cartão deixa de ter hover de borda, sublinhado de título e zoom na foto: ele não
  é mais um alvo único. `DESIGN.md`, `CONTEXT.md`, a arquitetura e o ADR-0026 foram
  alinhados no mesmo commit.

## Decisões do grill (2026-12-02)

- A vitrine única é **Aparelhos em destaque**; **Análises em destaque sai** da home.
- **Aparelho em destaque** = Análise publicada (com imagem de abertura) **e** ao menos uma Oferta. Aparelho só com Análise ou só com Oferta não entra.
- No cartão: **foto e título → Análise**; **selo da loja + "Ver oferta" no mesmo controle → afiliado**; **"Ver ficha técnica" → Aparelho**. Sem badge "Ver análise": o cartão já é a leitura. *(Superado pela revisão de 2026-12-05: foto e título são texto, "Ver análise" e "Ver ficha técnica" viram botões e a Oferta ocupa uma faixa de largura inteira.)*
- Teto de **3 cartões por capacidade**, os três mais recentes em Análise; link "Ver todos de N BTU/h →" para `/aparelhos/?btu=N`.
- Cartões **iguais** dentro da capacidade (até 3 colunas, sem esticar; fileira cheia com 2 ou 3 e alinhados à esquerda com 1); o "primeiro cartão em duas colunas" do #114 antigo não se aplica.
- O seletor de capacidade, os chips, o script inline e os helpers de destaque por capacidade **permanecem**.

## Revisão (2026-12-04): a marca em SVG nos cartões e CTAs

- [x] Nos cartões de Aparelho em destaque, a prancha troca o nome da marca em texto pelo **logotipo SVG oficial** de `apps/site/src/assets/marcas/<marca>-codigo.svg` (Daikin, Elgin, Gree, Hisense, LG, Midea, Samsung e TCL), com o nome da marca no `alt`; sem SVG para a marca do Aparelho, o nome em texto permanece.
- [x] Os **CTAs de produto dentro da Análise** (oferta e ficha técnica) exibem o mesmo logotipo no topo do cartão, ao lado do título, para identificar o modelo sem repetir o nome da marca em texto.
- [x] A **tabela de Aparelhos**, a ficha e o índice de Análises continuam com a marca em texto; a troca vale só para os cartões da home e os CTAs da Análise.
- [x] O logotipo entra como `<img>` com `width`/`height` intrínsecos, `loading="lazy"`, `decoding="async"`, altura óptica de 18–20 px e `alt` com o nome da marca — não é decorativo.
- [x] Build afirma o SVG da marca no cartão e no CTA de produto, e que o nome da marca não aparece como texto no cartão.

## Saída das Análises em destaque

- [x] "Análises em destaque" não é renderizada em nenhum estado, mesmo com Análise e Oferta publicadas
- [x] `AnalisesDestaque.astro` sai da home e do repositório (o índice `/analises/` usa `.indice-prancha`, não o componente)
- [x] `DestaqueAnalise`, `destaquesDaHome` e `ofertasDoDestaque` saem (ou viram o novo helper de Aparelho em destaque); nenhum import morto em página, teste ou componente
- [x] O CSS `.analises-destaque` sai; `.analises-cartao` sai se o índice não o usar (o índice usa `.indice-prancha`, então o bloco pode sair)
- [x] Testes que afirmavam a seção, a grade e o cartão de Análise são reescritos para a vitrine de Aparelhos
- [x] A leitura editorial continua em `/analises/`, no menu "Análises" e no título/foto de cada cartão de Aparelho em destaque

## Regra de Aparelho em destaque

- [x] O helper só devolve Aparelho com Análise publicada (com imagem de abertura) **e** ao menos uma Oferta
- [x] Aparelho com Análise e sem Oferta não aparece; Aparelho com Oferta e sem Análise não aparece
- [x] A capacidade sem nenhum Aparelho em destaque não aparece no seletor
- [x] O teto é 3 por capacidade, os três mais recentes em Análise; a ordem não é ranking (sem "melhor", sem nota)
- [x] O link "Ver todos de N BTU/h →" leva a `/aparelhos/?btu=N`; o painel não conta aparelhos nem repete a tabela
- [x] A seção nunca nasce vazia: sem nenhum Aparelho em destaque, o bloco não é renderizado

## Cartões

- [x] Título da seção "Aparelhos em destaque", lead "Modelos com análise publicada, por capacidade." e o seletor no slot de ações
- [x] Com uma capacidade só, ela é rótulo estático; com duas ou mais, os chips são `<button aria-pressed>` e o script inline troca o painel
- [x] Grade de cartões iguais: até 3 colunas em ≥ 1024 px, até 2 em ≥ 640 px, 1 abaixo; cada cartão ocupa uma coluna (máx. 26rem a partir de 640 px) e não estica; com 2 ou 3 cartões a fileira fica cheia, com 1 ele fica à esquerda; mesma altura
- [x] Padding 16/24 px (celular/desktop), raio 14, borda hairline, fundo giz, sem sombra em repouso
- [x] Foto real da Análise com `astro:assets`, `widths` 360/540/720, `sizes` coerente com a coluna, `loading="lazy"`, `decoding="async"`, `alt` real, `width`/`height` e `object-position` de `imagemFoco`
- [x] ~~A foto não é link e o título da Análise é texto~~ *(superado pela revisão de 2026-12-05, segunda: o título sai do cartão e a foto continua sem link)*
- [x] Placa de dados no centro: fundo `--mineral`, raio 4, em mono, com `Marca:`, `Modelo:`, `Capacidade:`, `IDRS:` e `Classe:` antes de cada valor (faixa quando as Variantes divergem); o consumo anual não aparece
- [x] O logotipo da marca usa o SVG oficial de `src/assets/marcas/`, com `alt` do nome; quando não há SVG, o nome da marca aparece em texto
- [x] ~~Título da Análise em `--texto-ui`~~ *(superado pela revisão de 2026-12-05, segunda: o título sai do cartão)*
- [x] Abaixo do título, dois botões iguais lado a lado: "Ver análise" → Análise e "Ver ficha técnica" → Aparelho, 44 px, hover `--mineral` (nunca papel)
- [x] Faixa da Oferta de largura inteira: badge oficial da loja (logo de 20 px) à esquerda e "Ver oferta →" como botão primário azul-frio à direita, `justify-content: space-between`, um único link por loja (`rel="sponsored nofollow noopener"`, `target="_blank"`, aviso no nome acessível)
- [x] Nenhum preço, nenhuma promessa de economia
- [x] Hover só nos botões e na faixa da Oferta; o cartão não levanta, não ganha sombra, não escurece a borda, não sublinha o título e não dá zoom na foto
- [x] Contraste AA; 0 px de overflow horizontal em 320/390/768/1024/1440/1920 px; imagem sem corte no aparelho (ponto focal)

## Testes e documentos

- [x] Build afirma: "Aparelhos em destaque" presente e "Análises em destaque" ausente; título, lead e seletor; regra Análise **e** Oferta (fixture com os dois, só Análise e só Oferta); teto de 3; link "Ver todos de N BTU/h"
- [x] Build afirma: placa com os cinco dados rotulados; "Ver análise" → Análise; "Ver ficha técnica" → Aparelho; selo + "Ver oferta" → afiliado na faixa de largura inteira; `object-position` de `imagemFoco`; sem resumo, sem consumo e sem hover de cartão
- [x] `apps/site/test/home.test.ts` cobre o helper novo (Análise **e** Oferta, recência, teto, capacidade sem destaque) e `apps/site/test/analises.test.ts` perde os casos de `destaquesDaHome`
- [x] O índice `/analises/` continua com a prancha do ticket 82 e herda o ponto focal sem mudar de desenho
- [x] `DESIGN.md`: "Análises em destaque (home)" **removida**; "Aparelhos em destaque (home)" reescrita (nome, regra, foto, prancha, links, badges, grade, teto, hover, `imagemFoco`); "Don'ts" sem "não reponha a vitrine", com a regra de uma única vitrine e o carrossel apontando para "Aparelhos em destaque"
- [x] `CONTEXT.md`: verbete "Aparelho em destaque" criado e "Análise em destaque" removido; "Oferta" confirma a vitrine única
- [x] `docs/agents/architecture.md` e `docs/adr/0026-...md` sincronizados no mesmo commit
- [ ] `docs/agents/project-state.md` atualizado no fechamento; commit com `Ticket: 114` na última linha

## Notas

- Nada muda no contrato de Oferta, nos links de afiliado nem no `analises.json`.
- A comparação de dois Aparelhos numa Análise: o cartão é do Aparelho principal (`aparelhoId`), as Ofertas são as do principal e "Ver ficha" leva ao principal; o comparado continua na Análise.
- A seção continua sem contagem no corpo; o único link novo é o "Ver todos de N BTU/h" no fim do painel.
- Nenhum asset novo: as fotos dos cartões são as fotos reais das Análises (hoje, duas); nenhuma foto inventada.
- Com 10 Aparelhos numa capacidade, a home mostra 3 (os três mais recentes em Análise); os outros 7 ficam no catálogo, atrás do "Ver todos de N BTU/h".

## Revisão (2026-12-05, segunda): o cartão padronizado

O produto revisou o cartão compacto: ele fica pronto para as fotos num padrão único
de dimensão e os dois cartões passam a ter a mesma geometria.

- O **título da Análise sai do cartão**: restam três blocos — foto, placa e
ações + Oferta —, e a leitura continua em "Ver análise".
- A **foto** entra num quadro de altura fixa (`clamp(9rem, 34vw, 11rem)`) com
  hairline, raio de 4 px e fundo giz, e a imagem fica inteira
  (`object-fit: contain`): o quadro não muda de altura com o recorte do arquivo.
  As fotos ainda serão reexportadas num mesmo padrão de tamanho.
- A **placa** é uma grade de duas colunas com linhas fixas: marca, modelo e
  capacidade na largura inteira, **IDRS e Classe fechando a placa na mesma linha**
  (IDRS à esquerda, Classe à direita), e o modelo com o **rótulo acima do
  valor** na linha inteira, para o serial não quebrar no meio do número.
- O **logotipo da marca** entra numa caixa fixa de 60 × 20 px com
  `object-fit: contain` alinhado à esquerda: os `viewBox` oficiais vão de 2,4:1
  (LG) a 5,9:1 (Samsung), e era a proporção do arquivo que fazia uma marca
  parecer maior que a outra.
- O **badge da loja** cresce para a **mesma altura do botão (44 px)**, com o logo
  de 20 px; "Ver oferta" sobe para `--texto-ui` e peso 600, troca o azul-frio pelo
  **botão de brisa** (`--brisa` com texto `--tinta` — 11,7:1, o par do chip ativo
  do console) e a seta pequena dá lugar a um **ícone de etiqueta desenhado** de
  18 px, no mesmo traço de 1,8 px.
- Dois cartões lado a lado — 9.000 e 12.000 BTU/h, modelos de 23 e 31 caracteres,
  marcas de 2,4:1 e 5,9:1 — medem a mesma altura e o mesmo ritmo em 320, 640,
  768, 1024 e 1440 px, sem overflow.
- `DESIGN.md`, `CONTEXT.md`, `docs/agents/architecture.md`, ADR-0026 e
  `docs/agents/project-state.md` foram sincronizados no mesmo commit.
