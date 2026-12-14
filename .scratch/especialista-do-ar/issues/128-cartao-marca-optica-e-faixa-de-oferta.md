# 128 — Cartão de Aparelho: logo por área óptica, Tipo "Split" e faixa de oferta V1

**What to build:** no Cartão de Aparelho compartilhado, o logo da marca deixa de ter altura fixa e passa a ter **área óptica constante**: o wordmark largo (Samsung 880×150) fica mais baixo e o estreito (Midea 920×340) mais alto, com o mesmo peso do logo da Elgin. Sem SVG, a marca vai em texto mais forte que o modelo. O item Tipo mostra "Split", não "Split Hi-Wall". A faixa de oferta muda para a **V1**: a loja sai do botão e fica no canto esquerdo, o "Ver oferta" no canto oposto, o badge da loja é um link para o mesmo destino e o botão fica azul-frio no hover.

**Blocked by:** 125.

**Skills:** `impeccable` — `reference/craft-floor.md` e `reference/polish.md`. `design-taste-frontend` — `references/cards.md` (hierarquia marca/modelo, CTA). `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "card cta row brand logo" --domain ux`.

**Status:** ready-for-agent

- [ ] Normalização por área como função pura junto do mapa de marcas: `largura = √(A·r)`, `altura = √(A/r)`, arredondadas, com `r` do `viewBox`.
- [ ] Área-alvo 1320 px² no cartão com foto e 900 px² no cartão sem foto (protótipo, rodada 3).
- [ ] Nenhum logo com altura fixa; nenhuma marca escolhe tamanho à mão.
- [ ] Sem SVG: marca em caixa alta, peso 700, `--tinta`, acima do modelo em peso 500 e `--grafite`.
- [ ] Tipo renderiza "Split" quando o dado começa com "Split"; o dado bruto não muda.
- [ ] Faixa de oferta: badge da loja à esquerda, botão "Ver oferta" com seta à direita, hairline no topo.
- [ ] Badge da loja é link com o mesmo `href`, os mesmos atributos `rel` e nome acessível próprio ("Ver oferta no Mercado Livre — link de afiliado" / "Ver oferta na Amazon — link de afiliado").
- [ ] Badge da Amazon mantém fundo escuro; nenhum dos dois badges perde legibilidade.
- [ ] Hover e foco do botão em `--azul-frio` com texto branco (6:1); "Ver análise" e "Ver ficha" continuam cinzas.
- [ ] Mesmo HTML nas duas implementações (Astro e React) e nenhum link aninhado.
- [ ] Testes de build: dois logos de proporções opostas com áreas iguais; "Split"; dois links com o mesmo destino e nomes distintos.
- [ ] 320/390/640/1024/1440 px: faixa de oferta em duas colunas sem quebra e badge sem corte.
- [ ] `DESIGN.md`: "Cartão de Aparelho (compartilhado)" e "Oferta" revisadas; `CONTEXT.md`: "Área óptica do logo".
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint` verdes.
- [ ] `Ticket: 128` na última linha do commit.
