# 111 — Cabeçalho: marca, tipografia de display e barra sticky

**What to build:** o cabeçalho da home deixa de ser uma linha anônima. A marca ganha um símbolo desenhado (três linhas de ar, traço de 1,5 px) e o nome em serifa de display; cada item da navegação ganha ícone de 18 px e o item ativo fica evidente. Sobre o campo escuro do hero o cabeçalho é transparente com tinta marfim; depois de ~24 px de rolagem ele vira uma barra sólida em giz com hairline e tinta escura. Nas demais rotas continua sólido como hoje. No celular, por ora, a faixa horizontal permanece — o menu chega no #112.

Este ticket também instala a **base tipográfica da fase**: Fraunces Variable entra self-hosted para o display, com o token e o fallback calibrado, porque o cabeçalho é a primeira superfície a usá-la.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/craft-floor.md` (antes de editar), `reference/layout.md`, `reference/component-review.md`. `design-taste-frontend` — `references/icons.md` e `references/system.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "sticky header navigation icons" --domain ux`.

**Status:** ready-for-agent

## Tipografia de display

- [ ] Fraunces Variable via Fontsource, subconjunto latin, self-hosted, com fallback de métrica calibrada
- [ ] Tokens de display definidos (família, escala do H1, entrelinha, tracking, opsz) e o H1 de 320 px sem overflow
- [ ] Orçamento de fontes revisado no `DESIGN.md` e medido no build (só um arquivo pré-carregado)
- [ ] Schibsted Grotesk, Source Serif 4 e Azeret Mono mantidas nos papéis atuais

## Marca e ícones

- [ ] Símbolo novo em SVG inline na grade de 24 px, `aria-hidden`, `currentColor`, ao lado do nome; o link mantém "Especialista do Ar" como nome acessível
- [ ] Três ícones novos no conjunto de linha: menu, comparar e bússola (Assistente), todos com traço de 1,5 px e 24 × 24
- [ ] Navegação com ícone de 18 px + rótulo: Aparelhos, Comparar, Assistente e Análises (condicional, como hoje)
- [ ] Item ativo com barra ciano de 2 px **e** fundo lavado; hover sem pill
- [ ] O símbolo e os ícones não alteram a ordem de tabulação nem o nome acessível de nenhum link

## Barra

- [ ] Cabeçalho `position: sticky` em todas as rotas; altura de 64/72 px preservada
- [ ] Só a home declara a página de capa; nas demais o cabeçalho nasce sólido
- [ ] Na capa: transparente com marfim sobre o campo escuro; a partir de 24 px de rolagem vira giz + tinta + hairline
- [ ] Sem `backdrop-filter`: a troca é de cor sólida, com transição de 120 ms
- [ ] Sem JavaScript, o cabeçalho nasce sólido (o estado transparente é progressivo)
- [ ] `prefers-reduced-motion`: a transição de cor some; os estados finais continuam corretos
- [ ] Contraste AA nos dois estados; foco de 2 px visível sobre o campo e sobre giz
- [ ] 0 px de overflow horizontal em 320/390/768/1024/1440/1920 px

## Tokens e documentos

- [ ] Tokens de campo e marfim entram em `tokens.css` (a atmosfera completa fica para o #113)
- [ ] O nome da marca no cabeçalho usa a serifa de display; o símbolo continua legível a 20 px
- [ ] `tokens.test.ts` passa e compara os valores com o `DESIGN.md`
- [ ] `DESIGN.md`: seção "Cabeçalho", "Regras de cor" e "Shapes" com o símbolo, os ícones, o sticky e a exceção da capa; `grep` por "rola horizontalmente sem esconder itens" resolvido (o menu do #112 substitui)
- [ ] `docs/agents/project-state.md` atualizado no fechamento; commit com `Ticket: 111` na última linha

## Notas

- O cabeçalho é global: a mudança aparece em todas as rotas, mas o desenho do campo escuro só na home.
- Não adicionar busca no cabeçalho neste ticket; o link de busca entra no painel móvel do #112.
