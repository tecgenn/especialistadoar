# 114 — Aparelhos em destaque: cartões editoriais e saída das Análises em destaque

**What to build:** a home passa a ter **uma única vitrine de produto**: "Aparelhos em destaque". A seção "Análises em destaque" sai — ela repetiria os mesmos modelos num segundo cartão. "Aparelhos em destaque" permanece com o seletor de capacidade, os chips, o script inline e os helpers, mas passa a mostrar **Aparelho em destaque** — um Aparelho com Análise publicada (com imagem de abertura) **e** ao menos uma Oferta — em cartões editoriais: foto e título levam à Análise, o selo da loja + "Ver oferta" levam ao afiliado, "Ver ficha técnica" leva ao Aparelho, e a prancha, o IDRS e o consumo identificam o modelo.

**Blocked by:** 111 (marca, tipografia e tokens de campo).

**Skills:** `impeccable` — `reference/craft-floor.md`, `reference/component-review.md`, `reference/layout.md`. `design-taste-frontend` — `references/cards.md`, `references/photos.md` e `references/copy.md`. `ui-ux-pro-max` — a busca não tem verbete para "card" (`search.py "card" --domain ux` volta vazio); usar `"responsive grid"` e `"navigation"` como apoio e seguir o `DESIGN.md`. `ui-styling` — `references/shadcn-accessibility.md` (link/badge acessível).

**Status:** ready-for-agent

## Decisões do grill (2026-12-02)

- A vitrine única é **Aparelhos em destaque**; **Análises em destaque sai** da home.
- **Aparelho em destaque** = Análise publicada (com imagem de abertura) **e** ao menos uma Oferta. Aparelho só com Análise ou só com Oferta não entra.
- No cartão: **foto e título → Análise**; **selo da loja + "Ver oferta" no mesmo controle → afiliado**; **"Ver ficha técnica" → Aparelho**. Sem badge "Ver análise": o cartão já é a leitura.
- Teto de **3 cartões por capacidade**, os três mais recentes em Análise; link "Ver todos de N BTU/h →" para `/aparelhos/?btu=N`.
- Cartões **iguais** dentro da capacidade (até 3 colunas, sem esticar; fileira cheia com 2 ou 3 e alinhados à esquerda com 1); o "primeiro cartão em duas colunas" do #114 antigo não se aplica.
- O seletor de capacidade, os chips, o script inline e os helpers de destaque por capacidade **permanecem**.

## Revisão (2026-12-04): a marca em SVG nos cartões e CTAs

- [ ] Nos cartões de Aparelho em destaque, a prancha troca o nome da marca em texto pelo **logotipo SVG oficial** de `apps/site/src/assets/marcas/<marca>-codigo.svg` (Daikin, Elgin, Gree, Hisense, LG, Midea, Samsung e TCL), com o nome da marca no `alt`; sem SVG para a marca do Aparelho, o nome em texto permanece.
- [ ] Os **CTAs de produto dentro da Análise** (oferta e ficha técnica) exibem o mesmo logotipo no topo do cartão, ao lado do título, para identificar o modelo sem repetir o nome da marca em texto.
- [ ] A **tabela de Aparelhos**, a ficha e o índice de Análises continuam com a marca em texto; a troca vale só para os cartões da home e os CTAs da Análise.
- [ ] O logotipo entra como `<img>` com `width`/`height` intrínsecos, `loading="lazy"`, `decoding="async"`, altura óptica de 18–20 px e `alt` com o nome da marca — não é decorativo.
- [ ] Build afirma o SVG da marca no cartão e no CTA de produto, e que o nome da marca não aparece como texto no cartão.

## Saída das Análises em destaque

- [ ] "Análises em destaque" não é renderizada em nenhum estado, mesmo com Análise e Oferta publicadas
- [ ] `AnalisesDestaque.astro` sai da home e do repositório (o índice `/analises/` usa `.indice-prancha`, não o componente)
- [ ] `DestaqueAnalise`, `destaquesDaHome` e `ofertasDoDestaque` saem (ou viram o novo helper de Aparelho em destaque); nenhum import morto em página, teste ou componente
- [ ] O CSS `.analises-destaque` sai; `.analises-cartao` sai se o índice não o usar (o índice usa `.indice-prancha`, então o bloco pode sair)
- [ ] Testes que afirmavam a seção, a grade e o cartão de Análise são reescritos para a vitrine de Aparelhos
- [ ] A leitura editorial continua em `/analises/`, no menu "Análises" e no título/foto de cada cartão de Aparelho em destaque

## Regra de Aparelho em destaque

- [ ] O helper só devolve Aparelho com Análise publicada (com imagem de abertura) **e** ao menos uma Oferta
- [ ] Aparelho com Análise e sem Oferta não aparece; Aparelho com Oferta e sem Análise não aparece
- [ ] A capacidade sem nenhum Aparelho em destaque não aparece no seletor
- [ ] O teto é 3 por capacidade, os três mais recentes em Análise; a ordem não é ranking (sem "melhor", sem nota)
- [ ] O link "Ver todos de N BTU/h →" leva a `/aparelhos/?btu=N`; o painel não conta aparelhos nem repete a tabela
- [ ] A seção nunca nasce vazia: sem nenhum Aparelho em destaque, o bloco não é renderizado

## Cartões

- [ ] Título da seção "Aparelhos em destaque", lead "Modelos com análise publicada e oferta, por capacidade." e o seletor no slot de ações
- [ ] Com uma capacidade só, ela é rótulo estático; com duas ou mais, os chips são `<button aria-pressed>` e o script inline troca o painel
- [ ] Grade de cartões iguais: até 3 colunas em ≥ 1024 px, até 2 em ≥ 640 px, 1 abaixo; cada cartão ocupa uma coluna (máx. 26rem a partir de 640 px) e não estica; com 2 ou 3 cartões a fileira fica cheia, com 1 ele fica à esquerda; mesma altura
- [ ] Padding 24/28/32 px (celular/tablet/desktop), raio 14, borda hairline, fundo giz, sem sombra em repouso
- [ ] Foto real da Análise com `astro:assets`, `widths` 360/540/720, `sizes` coerente com a coluna, `loading="lazy"`, `decoding="async"`, `alt` real, `width`/`height` e `object-position` de `imagemFoco`
- [ ] Foto e título no mesmo link para a Análise; o link do título cobre o cartão (alvo ≥ 44 px), sem segundo link para a mesma Análise
- [ ] Prancha em mono sobre hairline: marca (logotipo SVG) · modelo · capacidade; título em Schibsted Grotesk; resumo da Análise em 2–3 linhas com `line-clamp` (≤ 46ch)
- [ ] O logotipo da marca usa o SVG oficial de `src/assets/marcas/`, com `alt` do nome; quando não há SVG, o nome da marca aparece em texto
- [ ] IDRS e consumo anual em faixa, como na ficha; nenhum preço, nenhuma promessa de economia
- [ ] Rodapé: selo oficial da loja + "Ver oferta →" no mesmo controle (uma linha por loja, `rel="sponsored nofollow noopener"`, `target="_blank"`, aviso no nome acessível) e badge "Ver ficha técnica" para `/aparelhos/<id>/`
- [ ] Não existe badge "Ver análise"; o cartão já leva à Análise
- [ ] Hover: borda mais escura, título sublinhado e imagem com `scale(1.03)` em 240 ms, desligado em `prefers-reduced-motion`; **sem levantar o cartão**, sem sombra e sem overlay sobre a foto
- [ ] Contraste AA; 0 px de overflow horizontal em 320/390/768/1024/1440/1920 px; imagem sem corte no aparelho (ponto focal)

## Testes e documentos

- [ ] Build afirma: "Aparelhos em destaque" presente e "Análises em destaque" ausente; título, lead e seletor; regra Análise **e** Oferta (fixture com os dois, só Análise e só Oferta); teto de 3; link "Ver todos de N BTU/h"
- [ ] Build afirma: foto e título → Análise; selo + "Ver oferta" → afiliado; "Ver ficha técnica" → Aparelho; `object-position` de `imagemFoco`; nenhum badge "Ver análise"
- [ ] `apps/site/test/home.test.ts` cobre o helper novo (Análise **e** Oferta, recência, teto, capacidade sem destaque) e `apps/site/test/analises.test.ts` perde os casos de `destaquesDaHome`
- [ ] O índice `/analises/` continua com a prancha do ticket 82 e herda o ponto focal sem mudar de desenho
- [ ] `DESIGN.md`: "Análises em destaque (home)" **removida**; "Aparelhos em destaque (home)" reescrita (nome, regra, foto, prancha, links, badges, grade, teto, hover, `imagemFoco`); "Don'ts" sem "não reponha a vitrine", com a regra de uma única vitrine e o carrossel apontando para "Aparelhos em destaque"
- [ ] `CONTEXT.md`: verbete "Aparelho em destaque" criado e "Análise em destaque" removido; "Oferta" confirma a vitrine única
- [ ] `docs/agents/architecture.md` e `docs/adr/0026-...md` sincronizados no mesmo commit
- [ ] `docs/agents/project-state.md` atualizado no fechamento; commit com `Ticket: 114` na última linha

## Notas

- Nada muda no contrato de Oferta, nos links de afiliado nem no `analises.json`.
- A comparação de dois Aparelhos numa Análise: o cartão é do Aparelho principal (`aparelhoId`), as Ofertas são as do principal e "Ver ficha" leva ao principal; o comparado continua na Análise.
- A seção continua sem contagem no corpo; o único link novo é o "Ver todos de N BTU/h" no fim do painel.
- Nenhum asset novo: as fotos dos cartões são as fotos reais das Análises (hoje, duas); nenhuma foto inventada.
- Com 10 Aparelhos numa capacidade, a home mostra 3 (os três mais recentes em Análise); os outros 7 ficam no catálogo, atrás do "Ver todos de N BTU/h".
