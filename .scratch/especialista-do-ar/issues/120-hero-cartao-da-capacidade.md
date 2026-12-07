# 120 — Hero: cartão da capacidade em destaque

**What to build:** no desktop, o espaço livre do hero (abaixo de "Informações técnicas baseadas em dados oficiais do INMETRO.") passa a mostrar o **Cartão de Aparelho** do Aparelho em destaque daquela capacidade. Quando o simulador muda de capacidade, o card troca por um crossfade curto; quando a capacidade não é uma das monitoradas **ou está sem card (chave `null`)**, o card não troca e fica esmaecido. No mobile o card não existe e nenhuma imagem dele é baixada. A lista vem da seleção de vitrines do ticket 118 e o desenho vem do primitivo do ticket 119.

**Blocked by:** 118, 119.

**Skills:** `impeccable` — `reference/animate.md` (crossfade e reduced motion), `reference/layout.md` (coluna do texto e espaço livre), `reference/adapt.md` (desktop-only), `reference/craft-floor.md`. `design-taste-frontend` — `references/motion.md`, `references/layout-v4.md` e `references/perf.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "product card crossfade" --domain ux`, `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "reduced motion transition" --domain ux`, `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "desktop only content layout shift" --domain ux` e `--stack astro`; declarar a ausência de verbete específico para "hero card" e seguir o `DESIGN.md`.

**Status:** ready-for-agent

## Posição e desenho

- [ ] Só em ≥ 1024 px: o card senta na coluna do texto, abaixo da frase de proveniência, dentro do espaço livre ao lado do console; no mobile (< 1024 px) ele não aparece e as imagens não são baixadas.
- [ ] Largura máxima de ~22 rem; foto um pouco menor que o quadro da vitrine (`clamp` próprio), placa e botões nas mesmas proporções; o card não estica nem empurra o console.
- [ ] O card contém todas as informações do cartão da home: foto, placa (marca, modelo, capacidade, IDRS, Classe), "Ver análise", "Ver ficha técnica" e a faixa da Oferta com os atributos de afiliado.
- [ ] Alvos de 44 px, contraste AA, foco visível; o card não é um segundo CTA do hero e não compete com o console.

## Comportamento

- [ ] Todos os cards monitorados vão no HTML (até 6 hoje); o card da capacidade inicial (12.000) fica visível e os demais `hidden`, com imagem `lazy`.
- [ ] O console emite um `CustomEvent` (`capacidade-hero`, com `capacidadeBtu`) no primeiro render e a cada mudança; um script inline escuta e mostra o card daquela capacidade.
- [ ] A troca é um **crossfade do conteúdo interno** (foto, placa, botões e faixa), 180 ms, só `opacity`; o quadro fica parado. Sem carrossel, setas, arraste, autoplay ou flip.
- [ ] `prefers-reduced-motion: reduce`: troca instantânea, sem fade.
- [ ] Fora das capacidades monitoradas **ou com chave `null`**: o card **não troca** e recebe o estado esmaecido. O esmaecimento é do material (foto, quadro e faixa), nunca do texto; a placa e os botões mantêm contraste AA e continuam operáveis.
- [ ] Sem JavaScript: o card de 12.000 (capacidade inicial) fica visível; se ele não existir, o primeiro card do arquivo. O console mantém o estado padrão e o card não depende de hidratação para aparecer.
- [ ] Sem card para a capacidade: o último card permanece **e recebe o esmaecido**; não há estado vazio nem salto de altura.
- [ ] A imagem do card inicial é `eager` + `fetchpriority="low"` + `decoding="async"`; as demais são `lazy`; o quadro tem altura fixa (sem CLS).

## Testes e documentos

- [ ] `simulador-hero.test.tsx` afirma o evento no mount e na mudança de capacidade; o teste de build afirma os 6 cards, o de 12.000 visível, os outros `hidden`, o esmaecido fora das chaves e nas chaves sem card, e o script de troca.
- [ ] Build com fixture de 6 Análises (9.000, 12.000, 18.000, 24.000, 30.000 e 36.000) e Ofertas, se necessário com dados fictícios de teste; a fixture não é publicada.
- [ ] Navegador real em 1024, 1440 e 1920 px: posição, crossfade, esmaecido, foco e teclado; em 390 px o card não existe e nenhuma imagem nova é baixada.
- [ ] Performance: medir Lighthouse desktop e mobile antes/depois, LCP, CLS, TBT/INP e bytes; a nota mobile 100/100 não pode cair e o desktop não pode piorar LCP/CLS.
- [ ] `DESIGN.md`: hero com o card, posição, crossfade, esmaecido e desktop-only; `Don'ts` confirma que não é carrossel.
- [ ] `CONTEXT.md`: "Destaque do hero" ou nota em "Aparelho em destaque" com as 6 capacidades e o estado esmaecido.
- [ ] ADR-0026 com nota datada de 2026-12-06.
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build` e `pnpm build:site` verdes; `data/build` e `reports` intocados.
- [ ] `Ticket: 120` na última linha do commit.

## Notas

- O card não espelha todas as capacidades: ele é uma prateleira editorial das capacidades monitoradas. Fora delas, ou quando a chave está `null`, o esmaecido é o sinal de que o card não corresponde à leitura.
- O número do console continua sendo a única região viva; o card não anuncia a troca para leitores de tela.
- Se a capacidade inicial (12.000) não tiver escolha no hero, o primeiro card do arquivo é o visível sem JS; com JS, o evento do console corrige assim que hidrata e o card esmaece se a capacidade não tiver card.
