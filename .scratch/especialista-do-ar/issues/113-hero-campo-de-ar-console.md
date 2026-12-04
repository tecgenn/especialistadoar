# 113 — Hero: campo de ar e console do ambiente

**What to build:** a primeira tela da home vira um **campo atmosférico**: fundo full-bleed escuro com curvas de contorno de ar, luz fria e grão, manchete na grotesca da interface e, ao lado, o console do ambiente como única superfície clara. O botão "Encontrar meu ar ideal" sai — o console é a ação. A pessoa informa área e sol, vê a capacidade recomendada em leitura grande, a conta aberta, a contagem real da base e as duas saídas já existentes ("Continuar no Assistente" e "Ver aparelhos de N BTU/h"). O hero precisa ser a página mais memorável do site sem virar landing page de marketing.

**Blocked by:** 111 (marca, tipografia de display e tokens de campo).

**Skills:** `impeccable` — `reference/craft-floor.md`, `reference/bolder.md`, `reference/layout.md`, `reference/animate.md`. `design-taste-frontend` — `references/backgrounds.md`, `references/effects-creative.md`, `references/motion.md`, `references/copy.md` e `references/photos.md` (nenhuma foto inventada). `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "hero with interactive calculator dark atmospheric" --domain ux`.

**Status:** done

## Decisão do grill (2026-12-02)

A paleta da fase fecha em **"brisa fria, sem âmbar"**: o campo passa a `--profundo #082A45` e `--profundo-2 #0F3D5C`; o acento `--brisa #9FE3D8` (verde-água de mar) entra no chip de sol selecionado, no marcador do console e nos detalhes do campo. O `--sol #E7A33E` **não existe**; o âmbar lia como calor/alerta. A brisa só é preenchimento/borda no campo (10,1:1 sobre `#082A45`) ou fundo de chip com tinta (11,7:1); nunca texto sobre giz. O H1 e os títulos seguem na Schibsted Grotesk; o Fraunces só assina o nome da marca.

## Campo de ar

- [x] Faixa full-bleed na home com três camadas decorativas (`aria-hidden`): lavagem radial fria, ~6 curvas de contorno em hairline translúcida e grão SVG sutil
- [x] Grão estático (tile/data-URI pré-renderizado, sem animação); a deriva de 24 s e a respiração de 18 s animam só `transform`/`opacity` — nada de `filter`, `mix-blend-mode`, `background-position` ou `box-shadow` animados
- [x] Full-bleed sem criar rolagem horizontal: `overflow-x: clip` no documento e travessia calculada, verificada de 320 a 1920 px
- [x] Deriva lenta das curvas (24 s) e respiração da luz (18 s), alternadas; nada se move em `prefers-reduced-motion` nem em `forced-colors`
- [x] O campo só existe na home; nenhuma outra rota herda o fundo
- [x] Tokens da atmosfera, da paleta e do painel (`--profundo #082A45`, `--profundo-2 #0F3D5C`, `--brisa #9FE3D8`, `--brisa-lavado`, `--ar-linha`, `--ar-linha-forte`, `--veu-frio`, `--mov-atmosfera`, `--raio-lg` 14 px) no `tokens.css` e no `DESIGN.md`; nenhum `--sol`

## Manchete e conteúdo

- [x] H1 restaurado em Schibsted Grotesk (a voz da interface): "Seu conforto começa pela escolha certa." — duas linhas no desktop ("Seu conforto começa" / "pela escolha certa."), fluxo natural no celular, sem overflow em 320 px; escala `clamp(2.5rem, 3.9vw, 3.5rem)` mantida
- [x] Lead restaurado, até 52ch, em Source Serif 4: "Descubra quantos BTUs seu ambiente precisa e compare modelos de ar-condicionado por capacidade, consumo e eficiência energética."
- [x] As três promessas saem; no lugar fica a prova de confiança com ícone discreto de escudo com check (`escudo-check`, 16 px) ao lado de "Informações técnicas baseadas em dados oficiais do INMETRO." — o ícone indica a origem dos dados e não se apresenta como selo ou certificação do INMETRO; o texto é o elemento principal
- [x] CTA "Encontrar meu ar ideal" removido do HTML e do CSS; teste que o afirma reescrito
- [x] `<title>`, description, canonical, `WebSite` e `FAQPage` preservados
- [x] Nenhuma contagem da base no corpo do hero além da linha de resultado do console

## Console

- [x] Painel claro (giz) sobre o campo, com hairline, raio de 14 px e a única sombra do site; **sobretítulo mono "SEU AMBIENTE" removido** e título de interface "Descubra quantos BTUs o seu ambiente precisa"
- [x] Controle de área de 8–60 m² com régua de ticks (marcas a cada 4 m², rótulos nos extremos), `aria-valuetext` e preenchimento azul-frio
- [x] Chips de sol com ícone `sol`, `aria-pressed` e a **brisa** no selecionado (nunca como texto)
- [x] Leitura de capacidade em mono grande (`clamp(3rem, 6vw, 4.25rem)`), unidade menor, `aria-live` só na capacidade
- [x] Linha de contagem da base, `<dl>` da conta aberta (Área × sol, Capacidade calculada, Faixa comercial) e as duas ações contextuais preservadas
- [x] As duas ações ficam lado a lado, com igual tamanho, em grid de duas colunas; a nota abaixo ocupa a largura combinada dos dois botões
- [x] Estado padrão no HTML (16 m², sol à tarde, 12.000 BTU/h) e funcionamento sem JavaScript; a ilha só acrescenta interação
- [x] Composição: texto 6/12 e console 6/12 em ≥ 1024 px; no mobile o console vem antes da prova de confiança
- [x] Entrada: linhas da manchete sobem do mask, console e prova de confiança chegam em 12 px de subida; estado final no HTML e tudo parado em `prefers-reduced-motion`
- [x] Foco de 2 px marfim/ciano conforme a superfície; alvos de 44 px; hover/press só com ponteiro fino

## Testes e documentos

- [x] Build afirma: H1 restaurado ("Seu conforto começa" / "pela escolha certa."), lead restaurado, ausência do CTA e de "SEU AMBIENTE", console com duas ações lado a lado e estado padrão (16 m² / 12.000 BTU/h), prova de confiança com `escudo-check`, atmosfera presente e `aria-hidden`
- [x] `simulador-hero.test.tsx` cobre o estado padrão (16 m², `area=16`, `btu=12000`), o `aria-pressed` do sol e os dois links; fixture `12000` adicionada
- [x] `analises-build.test.ts` afirma H1, lead, prova de confiança, ausência de sobtítulo e promessas, 16 m² / 12.000 BTU/h, counts e links
- [x] Nenhum `client:load` novo; nenhum pacote de animação
- [x] `DESIGN.md`: "Hero" (H1 restaurado, lead, prova de confiança com `escudo-check`) e "Simulador do hero" (sobtítulo removido, default 16 m² / 12.000 BTU/h, ações lado a lado, nota com largura combinada)
- [x] `docs/agents/architecture.md` e `docs/agents/project-state.md` atualizados para a revisão
- [x] `tokens.test.ts` confere `--profundo`, `--profundo-2`, `--brisa` e `--raio-lg` contra o `DESIGN.md`; nenhum `--sol` no CSS nem na doc
- [x] Screenshots em 1440/1024/390/320 anexados ao ticket (mantidos untracked); `impeccable detect` sem categoria nova
- [x] `docs/agents/project-state.md` atualizado no fechamento; commit com `Ticket: 113` na última linha

## Notas

- O hero continua sem segundo CTA: o caminho para o Assistente e para o catálogo nasce do resultado.
- A atmosfera é assinatura, não tema: nenhuma outra rota ganha fundo escuro nesta fase.

## Comments

**Fechamento (2026-12-03).** Hero entregue e verificado no build servido (preview local em `127.0.0.1:4321`) com screenshots em `.scratch/especialista-do-ar/issues/screenshots/113/` — `hero-1440.png` e `hero-390.png`, mais `hero-1024.png` e `hero-320.png` como conferência de breakpoint. As capturas usam `prefers-reduced-motion` só para congelar a entrada; o layout e o estado final são os servidos.

**Navegador.** Zero overflow horizontal em 320/340/351/352/360/375/390/430/639/767/768/900/1023/1024/1100/1200/1279/1440/1920 px (`scrollWidth === innerWidth`, `overflow-x: clip` no `html`). O H1 mantém duas linhas fixas de 1024 a 1920 px e fluxo natural abaixo disso; a escala `clamp(2.5rem, 3.9vw, 3.5rem)` foi calibrada para cada metade caber na coluna 6/12 (a 1024 px, 40 px por linha), e a 320 px o display desce para `--texto-manchete` sem overflow. O console abre em 20 m²/tarde, 18.000 BTU/h, conta aberta e 344 aparelhos (280 Classe A); "Manhã" troca `aria-pressed`, recalcula para 13.000 BTU/h e reescreve os dois links (`sol=manha` e `btu=18000`). O estado padrão está no HTML e funciona sem JavaScript.

**Movimento e foco.** Em `no-preference`, a luz respira em 18 s (`hero-respira`, opacidade), as curvas derivam em 24 s (`hero-deriva`, transform), cada linha do título sobe do mask em 700 ms (80 ms de intervalo) e console/promessas entram em 520 ms com 12 px de subida. Em `reduce` e `forced-colors`, todas as animações ficam `none` e opacidade/transform finais são 1/0. Tab real: links do cabeçalho com foco marfim de 2 px, slider e chips do console com foco ciano de 2 px; slider, chips e ações medem 44 px. Hover de chip só existe em `(hover: hover) and (pointer: fine)`.

**Revisão final.** A régua e o preenchimento do slider passaram a usar o centro do polegar (18 px), então os traços não descolam do marcador nas pontas; o marcador ganhou preenchimento de brisa com contorno azul-frio. O anúncio de capacidade virou um `span` — sem o `role=status` implícito de `<output>` — e a grade do desktop fixou `auto 1fr`, deixando as promessas logo abaixo do lead. `DESIGN.md` e `docs/agents/architecture.md` acompanham o console, a `largura="capa"` e o menu do #112.

**Testes.** `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes — 2.434 páginas, 55 arquivos / **857 testes**, 0 erros de lint (78 warnings e 1 info legados), `data/build` e `reports` intocados. `impeccable detect --changed`: 7 anti-patterns, todos de categorias pré-existentes (1 `side-tab` antigo em `global.css` e 6 falsos positivos de regex de `font-family` nos testes), mais advisories; nenhuma categoria nova. O `DESIGN.md` acompanha a escala real do display (`clamp(2.5rem, 3.9vw, 3.5rem)`) e a base documentada do véu frio.

**Atualização de fundo do hero (2026-12-04).** O campo de ar do hero passa a ter imagem de fundo real, substituindo o plano sólido `--profundo` (mantido como fallback). As 4 imagens já otimizadas vivem em `apps/site/src/assets/hero/`: `hero-desktop.avif`/`hero-desktop.webp` (acima de 1023 px) e `hero-mobile.avif`/`hero-mobile.webp` (até 1023 px), servidas via `<picture>` dentro de `.home-hero-campo` (`aria-hidden`) com `.avif` como fonte primária e `.webp` como fallback, `decoding="async"` e sem lazy loading (acima da dobra). As três camadas decorativas (luz, curvas e grão) e todos os testes do hero (`home-hero-campo`, `home-hero-luz`, `home-hero-curvas`, `home-hero-curvas-grupo`, `home-hero-grao`, `--mov-atmosfera: 24s`) são mantidos. `DESIGN.md` (seção Hero) e `docs/agents/project-state.md` atualizados no mesmo commit.
