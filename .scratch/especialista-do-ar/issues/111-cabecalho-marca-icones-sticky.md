# 111 — Cabeçalho: marca, tipografia de display e barra sticky

**What to build:** o cabeçalho da home deixa de ser uma linha anônima. A marca ganha um símbolo desenhado (três linhas de ar, traço de 1,5 px) e o nome em serifa de display; cada item da navegação ganha ícone de 18 px e o item ativo fica evidente. Sobre o campo escuro do hero o cabeçalho é transparente com tinta marfim; depois de ~24 px de rolagem ele vira uma barra sólida em giz com hairline e tinta escura. Nas demais rotas continua sólido como hoje. No celular, por ora, a faixa horizontal permanece — o menu chega no #112.

Este ticket também instala a **base tipográfica da fase**: Fraunces Variable entra self-hosted para o display, com o token e o fallback calibrado, porque o cabeçalho é a primeira superfície a usá-la.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/craft-floor.md` (antes de editar), `reference/layout.md`, `reference/component-review.md`. `design-taste-frontend` — `references/icons.md` e `references/system.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "sticky header navigation icons" --domain ux`.

**Status:** done

## Tipografia de display

- [x] Fraunces Variable via Fontsource, subconjunto latin, self-hosted, com fallback de métrica calibrada
- [x] Tokens de display definidos (família, escala do H1, entrelinha, tracking, opsz) e o H1 de 320 px sem overflow
- [x] Orçamento de fontes revisado no `DESIGN.md` e medido no build (só um arquivo pré-carregado)
- [x] Schibsted Grotesk, Source Serif 4 e Azeret Mono mantidas nos papéis atuais

## Marca e ícones

- [x] Símbolo novo em SVG inline na grade de 24 px, `aria-hidden`, `currentColor`, ao lado do nome; o link mantém "Especialista do Ar" como nome acessível
- [x] Três ícones novos no conjunto de linha: menu, comparar e bússola (Assistente), todos com traço de 1,5 px e 24 × 24
- [x] Navegação com ícone de 18 px + rótulo: Aparelhos, Comparar, Assistente e Análises (condicional, como hoje)
- [x] Item ativo com barra ciano de 2 px **e** fundo lavado; hover sem pill
- [x] O símbolo e os ícones não alteram a ordem de tabulação nem o nome acessível de nenhum link

## Barra

- [x] Cabeçalho `position: sticky` em todas as rotas; altura de 64/72 px preservada
- [x] Só a home declara a página de capa; nas demais o cabeçalho nasce sólido
- [x] Na capa: transparente com marfim sobre o campo escuro; a partir de 24 px de rolagem vira giz + tinta + hairline
- [x] Sem `backdrop-filter`: a troca é de cor sólida, com transição de 120 ms
- [x] Sem JavaScript, o cabeçalho nasce sólido (o estado transparente é progressivo)
- [x] `prefers-reduced-motion`: a transição de cor some; os estados finais continuam corretos
- [x] Contraste AA nos dois estados; foco de 2 px visível sobre o campo e sobre giz
- [x] 0 px de overflow horizontal em 320/390/768/1024/1440/1920 px

## Tokens e documentos

- [x] Tokens de campo e marfim entram em `tokens.css` (a atmosfera completa fica para o #113)
- [x] O nome da marca no cabeçalho usa a serifa de display; o símbolo continua legível a 20 px
- [x] `tokens.test.ts` passa e compara os valores com o `DESIGN.md`
- [x] `DESIGN.md`: seção "Cabeçalho", "Regras de cor" e "Shapes" com o símbolo, os ícones, o sticky e a exceção da capa; `grep` por "rola horizontalmente sem esconder itens" resolvido (o menu do #112 substitui)
- [x] `docs/agents/project-state.md` atualizado no fechamento; commit com `Ticket: 111` na última linha

## Notas

- O cabeçalho é global: a mudança aparece em todas as rotas, mas o desenho do campo escuro só na home.
- Não adicionar busca no cabeçalho neste ticket; o link de busca entra no painel móvel do #112.

## Comments

**Fechamento (2026-12-02).** O cabeçalho e a base tipográfica da fase estão no ar no build real (2.434 páginas). A revisão em dois eixos (standards + spec) apontou cinco ajustes, todos aplicados neste mesmo commit: o H1 da home passou a usar o Fraunces de verdade (`opsz` 144), então `--fonte-display` deixou de ser token sem consumidor; `--altura-cabecalho-total` (conteúdo + hairline = 65/73 px) passou a ser o valor que todo sticky desconta, eliminando o 1 px que escorregava sob a barra; a regra `.simbolo-marca` foi para `primitivos.css`, a camada dos primitivos; o `DESIGN.md` deixou de chamar de "transparente" uma barra que hoje pinta a própria banda `--profundo` (o campo vem no #113) e passou a comparar a tipografia da marca com o CSS no `tokens.test.ts`; e o script da capa seguiu o estilo do resto do site (`(() => {…})()`).

**Navegador.** `position: sticky; top: 0` em todas as rotas, com 65 px de altura no celular e 73 px no desktop (64/72 de conteúdo + hairline). Na home em 0 px: `<html data-capa="sim">`, `::before` `rgb(5, 38, 46)` opaco, fundo próprio transparente e tinta `rgb(244, 241, 233)`; em 30 px: giz `rgb(253, 253, 251)`, tinta `rgb(10, 31, 34)`, hairline `rgb(213, 216, 213)` e `::before` em 0. Sem o atributo de estado (sem JS) a barra nasce sólida; em `/aparelhos/` e `/comparar/` o `::before` é `content: none`. Depois de 600 px a barra segue em `top: 0`, a barra do catálogo para em 73 px e o `<thead>` em 214 px (73 + 121 da barra), sem linha escondida. O H1 em Fraunces fica em 32 px (320), 44 px (390), 49,152 px (768), 65,536 px (1024) e 84 px (1440/1920), com 0 px de overflow horizontal em 320/390/768/1024/1440/1920; a navegação só rola dentro de si no celular (395 px de conteúdo em 320). No item ativo de `/aparelhos/`: fundo lavado, `inset 0 -2px 0 rgb(15, 143, 168)` e tinta; o foco é `2px solid` ciano sobre giz e marfim sobre a banda, com offset de 2 px. Sob `reduced-motion` as transições caem para `1e-05s` e os estados finais continuam corretos. A árvore acessível mantém a ordem marca → navegação, com o símbolo e os ícones fora dela; o nome acessível do link da marca continua "Especialista do Ar".

**Checks.** Vitest 855/855 (55 arquivos), `pnpm typecheck` OK, `pnpm lint` 0 erros (83 warnings pré-existentes), `pnpm build` reproduz `data/build`/`reports` sem diff, `pnpm build:site` 2.434 páginas, `impeccable detect --changed` em `apps/site`: 33 achados, todos warnings/advisories pré-existentes, nenhum erro. 0 px de overflow de 320 a 1920.

**Revisão (2026-12-02, mesma ticket).** Depois da entrega, a direção rejeitou a voz do H1 em Fraunces, pediu um azul de ar no campo em vez do petróleo esverdeado e retirou o símbolo do cabeçalho até o logo definitivo. O H1 e os títulos passam à Schibsted Grotesk; o Fraunces fica só na assinatura do nome (`opsz` 16), com `--fonte-display`/`--opsz-display` e a face `Display Fallback` removidos. O pré-carregamento vai para a Schibsted. `--profundo`/`--profundo-2` passam a `#0A2E4D`/`#12405F` (marfim 12,3:1, mudo escuro 7,3:1, barra ciano 3,7:1). O `SimboloMarca.astro` e a regra `.simbolo-marca` saem; o link da marca fica só com o nome. `DESIGN.md`, arquitetura, ADR-0026, spec e tickets 113–117 foram sincronizados.

**Revisão da fase (2026-12-02, após o grill).** A paleta da fase fecha em "brisa fria, sem âmbar": o campo passa a `#082A45`/`#0F3D5C` e o acento `--brisa #9FE3D8` entra no #113; o `--sol` não existe. O que o #111 entregou (`#0A2E4D`/`#12405F`, sem símbolo, H1 na grotesca) continua correto para o estado da entrega; o ajuste de cor e o novo acento são aplicados no #113, no mesmo commit do `tokens.css`/`DESIGN.md`/`tokens.test.ts`. A vitrine única passa a ser "Aparelhos em destaque" (Análise + Oferta) e "Análises em destaque" sai no #114; o cabeçalho e a barra do #111 não mudam. A PageSpeed mobile 100/100 da home é piso da fase (#117).
