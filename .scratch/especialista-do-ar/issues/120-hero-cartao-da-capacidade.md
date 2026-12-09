# 120 — Hero: cartão da capacidade em destaque

**What to build:** no desktop, o espaço livre do hero (abaixo de "Informações técnicas baseadas em dados oficiais do INMETRO.") passa a mostrar o **Cartão de Aparelho** do Aparelho em destaque daquela capacidade. Quando o simulador muda de capacidade, o card troca por um crossfade curto; quando a capacidade não é uma das monitoradas **ou está sem card (chave `null`)**, o card não troca e fica esmaecido. No mobile o card não existe e nenhuma imagem dele é baixada. A lista vem da seleção de vitrines do ticket 118 e o desenho vem do primitivo do ticket 119.

**Blocked by:** 118, 119.

**Skills:** `impeccable` — `reference/animate.md` (crossfade e reduced motion), `reference/layout.md` (coluna do texto e espaço livre), `reference/adapt.md` (desktop-only), `reference/craft-floor.md`. `design-taste-frontend` — `references/motion.md`, `references/layout-v4.md` e `references/perf.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "product card crossfade" --domain ux`, `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "reduced motion transition" --domain ux`, `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "desktop only content layout shift" --domain ux` e `--stack astro`; declarar a ausência de verbete específico para "hero card" e seguir o `DESIGN.md`.

**Status:** done

## Posição e desenho

- [x] Só em ≥ 1024 px: o card senta na coluna do texto, dentro do espaço livre ao lado do console, e a frase de proveniência fica **abaixo dele**; no mobile (< 1024 px) ele não aparece, as imagens não são baixadas e a nota continua depois do console.
- [x] Largura máxima de ~22 rem; foto um pouco menor que o quadro da vitrine, placa e botões nas mesmas proporções; o card não empurra nem muda a largura do console.
- [x] **Correção de 2026-12-08:** a borda inferior do card fecha na **mesma linha da borda inferior do console** em 1024/1100/1280/1366/1440/1600/1920 px. O card estica na linha da sobra, os itens do crossfade são camadas absolutas (a altura é do console) e a foto é a única peça elástica, com teto no quadro da vitrine.
- [x] O card contém todas as informações do cartão da home: foto, placa (marca, modelo, capacidade, IDRS, Classe), "Ver análise", "Ver ficha técnica" e a faixa da Oferta com os atributos de afiliado.
- [x] Alvos de 44 px, contraste AA, foco visível; o card não é um segundo CTA do hero e não compete com o console.

## Comportamento

- [x] Todos os cards monitorados vão no HTML (até 6 hoje); o card da capacidade inicial (12.000) fica visível e os demais `hidden`, com imagem `lazy`.
- [x] O console emite um `CustomEvent` (`capacidade-hero`, com `capacidadeBtu`) no primeiro render e a cada mudança; um script inline escuta e mostra o card daquela capacidade.
- [x] A troca é um **crossfade do conteúdo interno** (foto, placa, botões e faixa), 180 ms, só `opacity`; o quadro fica parado. Sem carrossel, setas, arraste, autoplay ou flip.
- [x] `prefers-reduced-motion: reduce`: troca instantânea, sem fade.
- [x] Fora das capacidades monitoradas **ou com chave `null`**: o card **não troca** e recebe o estado esmaecido. O esmaecimento é do material (foto, quadro e faixa), nunca do texto; a placa e os botões mantêm contraste AA e continuam operáveis.
- [x] Sem JavaScript: o card de 12.000 (capacidade inicial) fica visível; se ele não existir, o primeiro card do arquivo. O console mantém o estado padrão e o card não depende de hidratação para aparecer.
- [x] Sem card para a capacidade: o último card permanece **e recebe o esmaecido**; não há estado vazio nem salto de altura.
- [x] A imagem do card inicial é `eager` + `fetchpriority="low"` + `decoding="async"`; as demais são `lazy`; o quadro não muda de altura entre as capacidades (sem CLS), mesmo sendo elástico para fechar na borda do console.

## Testes e documentos

- [x] `simulador-hero.test.tsx` afirma o evento no mount e na mudança de capacidade; o teste de build afirma os 6 cards, o de 12.000 visível, os outros `hidden`, o esmaecido fora das chaves e nas chaves sem card, e o script de troca.
- [x] Build com fixture de 6 Análises (9.000, 12.000, 18.000, 24.000, 30.000 e 36.000) e Ofertas, se necessário com dados fictícios de teste; a fixture não é publicada.
- [x] Navegador real em 1024, 1440 e 1920 px: posição, crossfade, esmaecido, foco e teclado; em 390 px o card não existe e nenhuma imagem nova é baixada.
- [x] Performance: medir Lighthouse desktop e mobile antes/depois, LCP, CLS, TBT/INP e bytes; a nota mobile 100/100 não pode cair e o desktop não pode piorar LCP/CLS.
- [x] `DESIGN.md`: hero com o card, posição, crossfade, esmaecido e desktop-only; `Don'ts` confirma que não é carrossel.
- [x] `CONTEXT.md`: "Destaque do hero" ou nota em "Aparelho em destaque" com as 6 capacidades e o estado esmaecido.
- [x] ADR-0026 com nota datada de 2026-12-06.
- [x] `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm build` e `pnpm build:site` verdes; `data/build` e `reports` intocados.
- [x] `Ticket: 120` na última linha do commit.

## Notas

- **Correção de 2026-12-08 (fora de ticket, a pedido do produto):** a posição do card e da nota mudou — o card passou a fechar na linha do console e a nota desceu para baixo dele; a foto deixou de ter `clamp(7rem, 14vw, 9rem)` e virou elástica com teto no quadro da vitrine. As três tentativas que ficaram entre o `49ffa1f` e esta correção foram descartadas.
- O card não espelha todas as capacidades: ele é uma prateleira editorial das capacidades monitoradas. Fora delas, ou quando a chave está `null`, o esmaecido é o sinal de que o card não corresponde à leitura.
- O número do console continua sendo a única região viva; o card não anuncia a troca para leitores de tela.
- Se a capacidade inicial (12.000) não tiver escolha no hero, o primeiro card do arquivo é o visível sem JS; com JS, o evento do console corrige assim que hidrata e o card esmaece se a capacidade não tiver card.
