# 145 — Fase 16: QA visual, documentação e fechamento

**What to build:** a identidade Ciano Profundo é conferida em navegador real nas seis larguras (320, 390, 768, 1024, 1440 e 1920 px) em home, `/aparelhos/`, `/comparar/`, `/assistente/`, ficha e uma página institucional, sem overflow horizontal. Cabeçalho escuro estável após rolagem, alinhamento em `/aparelhos/`, marca e fontes carregadas, estados de menu/botão/“Ver oferta”/slider e estado vazio da Comparação são confirmados. O protótipo não existe no build; `DESIGN.md`, `CONTEXT.md`, `architecture.md` e `project-state.md` refletem a Fase 16. A suíte completa e os artefatos regenerados ficam verdes.

**Blocked by:** 142, 143, 144.

**Skills:** `impeccable` — `reference/audit.md` e `reference/craft-floor.md`. `agent-browser` (CLI global) — QA em navegador real nas seis larguras.

**Status:** done

- [x] QA em navegador real nas seis larguras, sem overflow horizontal, nas rotas principais.
- [x] Cabeçalho escuro em todas as rotas e após rolagem; `/aparelhos/` alinhado ao shell; menu mobile escuro.
- [x] Marca, Manrope, hover/ativo de menu, botões, "Ver oferta", slider, rodapé, abas e estado vazio da Comparação conferidos.
- [x] Nenhum arquivo, tag ou rota de protótipo no build.
- [x] `DESIGN.md`, `CONTEXT.md`, `architecture.md` e `project-state.md` sincronizados.
- [x] `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes, com artefatos regenerados.
- [x] `Ticket: 145` na última linha do commit.

## Comments

- **2026-12-19** — QA em navegador real (`agent-browser`, preview local em `:4321`) nas seis larguras (320/390/768/1024/1440/1920 px) em `/`, `/aparelhos/`, `/comparar/`, `/assistente/`, ficha `/aparelhos/ap-00001f6d9186/` e `/contato/`: 36 combinações com zero overflow horizontal. Cabeçalho `rgb(8, 47, 73)`/sticky em todas as rotas e após rolagem de 700 px; `/aparelhos/` com `body[data-largura="ampla"]` e cabeçalho em `max-width: 1440px`; menu mobile aberto em `rgb(8, 47, 73)`; estados de menu, “Ver oferta”, cartão esmaecido, pílula do slider, rodapé, aba ativa e estado vazio da Comparação conferidos. Nenhum arquivo, tag ou rota de protótipo no build; `.scratch/prototipo-fase16/` permanece fora do build. `DESIGN.md`, `CONTEXT.md`, `architecture.md` e `project-state.md` sincronizados. `pnpm build`, `pnpm build:site`, `pnpm lint` (0 erros; avisos preexistentes), `pnpm typecheck` e `pnpm test` (951 testes em 63 arquivos) verdes. Commit `Document Fase 16 QA, project state and close tickets`, com `Ticket: 145` na última linha.
- **2026-12-20 (correção pós-review)** — Code review em dois eixos (`365738a...HEAD`) corrigido: quatro trechos stale do `DESIGN.md`/`architecture.md` (superfícies do cabeçalho, `::selection`, símbolo da marca, "Ver oferta" neutro), hover duplicado do primário removido de `global.css`, `font-weight` da Manrope corrigido para o eixo real do arquivo variável (200–800), geometria do cabeçalho/menu restaurada à pré-Fase 16 (`1,25rem`, `--tracking-apertado`, `gap: --esp-5`, `padding-inline: --esp-2`), seta do cartão esmaecido neutra em `--tinta`, sombra do painel mobile via `--sombra-sobreposicao`, estado vazio da Comparação escopado em `.comparar-vazio` com teste do CSS publicado em `primitivos-build.test.ts` e destaque do chip de capacidade selecionado da home (`.home-destaques-chip[aria-pressed="true"]` preenchido em `--brisa` com `--brisa-tinta`, como o chip de sol; `DESIGN.md` atualizado). QA em navegador real a 320/390/1440 px sem overflow e cabeçalho estável após rolagem; `pnpm build`, `pnpm build:site`, `pnpm lint` (0 erros), `pnpm typecheck` e `pnpm test` verdes.
