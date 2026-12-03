# 113 — Hero: campo de ar e console do ambiente

**What to build:** a primeira tela da home vira um **campo atmosférico**: fundo full-bleed escuro com curvas de contorno de ar, luz fria e grão, manchete em serifa de display e, ao lado, o console do ambiente como única superfície clara. O botão "Encontrar meu ar ideal" sai — o console é a ação. A pessoa informa área e sol, vê a capacidade recomendada em leitura grande, a conta aberta, a contagem real da base e as duas saídas já existentes ("Continuar no Assistente" e "Ver aparelhos de N BTU/h"). O hero precisa ser a página mais memorável do site sem virar landing page de marketing.

**Blocked by:** 111 (marca, tipografia de display e tokens de campo).

**Skills:** `impeccable` — `reference/craft-floor.md`, `reference/bolder.md`, `reference/layout.md`, `reference/animate.md`. `design-taste-frontend` — `references/backgrounds.md`, `references/effects-creative.md`, `references/motion.md`, `references/copy.md` e `references/photos.md` (nenhuma foto inventada). `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "hero with interactive calculator dark atmospheric" --domain ux`.

**Status:** ready-for-agent

## Campo de ar

- [ ] Faixa full-bleed na home com três camadas decorativas (`aria-hidden`): lavagem radial fria, ~6 curvas de contorno em hairline translúcida e grão SVG sutil
- [ ] Grão estático (tile/data-URI pré-renderizado, sem animação); a deriva de 24 s e a respiração de 18 s animam só `transform`/`opacity` — nada de `filter`, `mix-blend-mode`, `background-position` ou `box-shadow` animados
- [ ] Full-bleed sem criar rolagem horizontal: `overflow-x: clip` no documento e travessia calculada, verificada de 320 a 1920 px
- [ ] Deriva lenta das curvas (24 s) e respiração da luz (18 s), alternadas; nada se move em `prefers-reduced-motion` nem em `forced-colors`
- [ ] O campo só existe na home; nenhuma outra rota herda o fundo
- [ ] Tokens da atmosfera (`--ar-linha`, `--ar-linha-forte`, `--veu-frio`, `--mov-atmosfera`) no `tokens.css` e no `DESIGN.md`

## Manchete e conteúdo

- [ ] H1 novo em Schibsted Grotesk (a voz da interface): "O ar-condicionado certo, escolhido com dados." — duas linhas no desktop, fluxo natural no celular, sem overflow em 320 px
- [ ] Lead novo, até 52ch, em Source Serif 4, dizendo o que a pessoa recebe (área + sol → BTUs + modelos da faixa) e citando o INMETRO
- [ ] Três promessas com check de 16 px: dados oficiais do INMETRO; conta aberta, sem chute; oferta só onde há análise
- [ ] CTA "Encontrar meu ar ideal" removido do HTML e do CSS; teste que o afirma reescrito
- [ ] `<title>`, description, canonical, `WebSite` e `FAQPage` preservados
- [ ] Nenhuma contagem da base no corpo do hero além da linha de resultado do console

## Console

- [ ] Painel claro (giz) sobre o campo, com hairline, raio de 14 px e a única sombra do site; cabeçalho mono "SEU AMBIENTE" e título de interface
- [ ] Controle de área de 8–60 m² com régua de ticks (marcas a cada 4 m², rótulos nos extremos), `aria-valuetext` e preenchimento azul-frio
- [ ] Chips de sol com ícone `sol`, `aria-pressed` e o âmbar de sol no selecionado (nunca como texto)
- [ ] Leitura de capacidade em mono grande (`clamp(3rem, 6vw, 4.25rem)`), unidade menor, `aria-live` só na capacidade
- [ ] Linha de contagem da base, `<dl>` da conta aberta (Área × sol, Capacidade calculada, Faixa comercial) e as duas ações contextuais preservadas
- [ ] Estado padrão no HTML (20 m², tarde, 18.000 BTU/h) e funcionamento sem JavaScript; a ilha só acrescenta interação
- [ ] Composição: texto 6/12 e console 6/12 em ≥ 1024 px; no mobile o console vem antes das promessas
- [ ] Entrada: linhas da manchete sobem do mask, console e promessas chegam em 12 px de subida; estado final no HTML e tudo parado em `prefers-reduced-motion`
- [ ] Foco de 2 px marfim/ciano conforme a superfície; alvos de 44 px; hover/press só com ponteiro fino

## Testes e documentos

- [ ] Build afirma: H1 novo, ausência do CTA, console com duas ações e estado padrão, promessas, atmosfera presente e `aria-hidden`
- [ ] `simulador-hero.test.tsx` cobre o estado padrão, o `aria-pressed` do sol e os dois links; o caso do âncora removido sai
- [ ] Nenhum `client:load` novo; nenhum pacote de animação
- [ ] `DESIGN.md`: "Hero" reescrita (campo, H1, lead, promessas, console, CTA removido), "Tipografia" com o papel da grotesca no H1/títulos e do Fraunces só na assinatura, "Movimento" com as durações da atmosfera, "Elevation" com a sombra do console
- [ ] Screenshots em 1440 e 390 anexados ao ticket; `impeccable detect` sem categoria nova
- [ ] `docs/agents/project-state.md` atualizado no fechamento; commit com `Ticket: 113` na última linha

## Notas

- O hero continua sem segundo CTA: o caminho para o Assistente e para o catálogo nasce do resultado.
- A atmosfera é assinatura, não tema: nenhuma outra rota ganha fundo escuro nesta fase.
