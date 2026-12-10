# 122 — Comparação e Assistente: cartão compartilhado nas ilhas

**What to build:** os slots de `/comparar/` e os cartões do resultado do Assistente passam a usar o **Cartão de Aparelho compartilhado**. Na comparação, o slot (formato `slot`) mantém custo, "Trocar" e "Remover" e ganha a placa e as ações do cartão, **sem foto**. No Assistente, o resultado mostra até **3 cartões no formato `retrato`, com foto**, da capacidade recomendada, usando a mesma lista de Aparelhos em destaque por capacidade da home, **com todas as informações — placa, ações e faixa da Oferta** —, com a imagem otimizada no build e sem chamada de rede nova. Nas vitrines curadas (home, hero, catálogo e Assistente), nenhum cartão aparece sem Análise + Oferta; o slot da comparação é a seleção livre do visitante e degrada o que não existe.

**Blocked by:** 118, 119.

**Skills:** `impeccable` — `reference/layout.md`, `reference/adapt.md` (cards em ilhas e no mobile), `reference/craft-floor.md`. `design-taste-frontend` — `references/cards.md` e `references/perf.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "comparison card actions" --domain ux`, `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "image lazy below fold" --domain ux` e `--stack react`.

**Status:** done

## Comparação

- [x] Cada slot preenchido usa o cartão compartilhado **sem foto**: placa (marca, modelo, capacidade, IDRS, Classe), "Ver análise" (quando há Análise), "Ver ficha técnica" e faixa da Oferta com os atributos de afiliado (quando há Oferta).
- [x] Aparelho sem Análise e/ou sem Oferta continua comparável: o slot mostra a placa, "Ver ficha técnica", custo, "Trocar" e "Remover"; omite o botão de Análise e a faixa da Oferta sem reservar vão.
- [x] O slot mantém o bloco de **custo** (com o cenário atual), o botão **"Trocar"** e o botão **"Remover"**; nenhuma função da página é perdida.
- [x] A Oferta fica só na faixa do cartão; a matriz continua sem elemento comercial.
- [x] O slot vazio continua sendo o campo de busca/combobox atual; os estados de um modelo, ids descartados e capacidades diferentes não mudam.
- [x] Nenhuma imagem é baixada para os slots.

## Assistente

- [x] O resultado mostra até **3 cartões com foto** da capacidade recomendada, no cartão compartilhado, com a placa, "Ver análise", "Ver ficha técnica" e a faixa da Oferta — o mesmo cartão da home.
- [x] A lista é a **mesma** de Aparelhos em destaque por capacidade da home (`destaques` da seleção); a capacidade sem seleção usa a regra automática.
- [x] A imagem é otimizada no build (largura ~360 px, `sizes` coerente, `width`/`height`, `lazy`, `decoding="async"`, `imagemFoco`), com `alt` real; o cliente não baixa JSON novo nem faz chamada de rede.
- [x] A alternativa de duas unidades também usa a lista de 3 da capacidade alternativa.
- [x] Sem Análise/Oferta na capacidade, o bloco continua só com o CTA da tabela, nunca vazio e nunca com um cartão sem Oferta.
- [x] O CTA "Ver todos os aparelhos de N BTU/h" permanece.

## Testes e documentos

- [x] `comparar-ilha.test.tsx` afirma a placa, os dois links de leitura, a Oferta, o custo, "Trocar" e "Remover", e a ausência de `<img>`; cobre também um Aparelho sem Análise/Oferta (placa + ficha + custo, sem os blocos ausentes).
- [x] `assistente-ilha.test.tsx` afirma os 3 cartões com foto, a placa, a Oferta, os links, o `alt`, o `lazy` e a ausência de chamada de rede nova.
- [x] Build com fixture de 6 Análises e Ofertas confirma os cartões do Assistente com a lista da home; o build real continua com 2 cartões (9.000 e 12.000).
- [x] Navegador real em 320/390/768/1024/1440 px: slots e cartões sem overflow, ações de 44 px, foco e teclado; no Assistente, a leitura do resultado antecede os cartões.
- [x] `DESIGN.md`: "Cartão de Aparelho na comparação" e "Assistente" atualizados; "Oferta" confirma que a matriz não tem CTA.
- [x] `CONTEXT.md`: "Comparação" e "Assistente" apontam o Cartão de Aparelho.
- [x] `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build` e `pnpm build:site` verdes.
- [x] `Ticket: 122` na última linha do commit.

## Notas

- A comparação não é uma vitrine curada: os slots são a seleção do visitante. O cartão é o formato, não a seleção.
- No Assistente, a foto é a única imagem nova e fica abaixo da dobra, depois do resultado; o `lazy` é obrigatório.
- Se a lista da home tiver menos de 3 Aparelhos na capacidade, o Assistente mostra os que existirem, sem inventar cartão.