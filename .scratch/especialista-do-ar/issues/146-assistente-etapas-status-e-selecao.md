# 146 — Assistente: etapas separadas, status de preenchimento e seleção ciano

**What to build:** na página única de `/assistente/`, as três etapas passam a ter um cabeçalho próprio — número `01`/`02`/`03` em tile de 32 px, nome do grupo em mono e status à direita —, com mais respiro entre elas (32 px acima e abaixo, régua de 1 px mantida) para que o visitante distinga as três etapas. O status fica sempre visível desde o início: `Faltam N respostas` (ou `Falta 1 resposta`) em `--foco-texto` nas etapas obrigatórias pendentes, `Completo` com ícone de check em `--classe-a-forte` quando a etapa termina e `Opcional` na etapa 03 (Equipamentos). O nome do grupo e o número também mudam de cor com o estado, sem depender só da cor. Os cartões de opção, os segmentos de pessoas e os botões de forma passam a usar, no selecionado, preenchimento `--brisa` com texto e ícone em `--brisa-tinta` e borda/contorno em `--foco`; no hover de item não selecionado, borda `--azul-frio` e lavado ciano a 8%; no hover do selecionado, o preenchimento ciano permanece. Textos existentes, ícones, dados, contrato de URL, motor puro, layout de duas colunas e cartões de Aparelhos não mudam.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/operate.md` e `reference/craft-floor.md`. `agent-browser` (CLI global) — QA em navegador real nas seis larguras. `prototype` — variantes A e B aprovadas na variante A.

**Status:** done

- [x] Cada etapa tem cabeçalho com número em tile de 32 px, nome do grupo em mono e status à direita.
- [x] Status sempre visível: `Faltam N respostas`/`Falta 1 resposta`, `Completo` com check e `Opcional` no 03; cor do nome do grupo e do tile acompanha o estado.
- [x] Etapas separadas por `padding-block` de `--esp-7`, `gap` de `--esp-5` e régua de 1 px; a primeira continua sem régua e sem padding no topo.
- [x] Selecionados (cartões, segmentos e formas) com `--brisa` de fundo e `--brisa-tinta` de texto/ícone; hover em não selecionado com borda `--azul-frio` e lavado ciano a 8%; hover do selecionado mantém o ciano.
- [x] Nenhum texto existente, ícone, dado, URL, motor ou estrutura de página muda; `spec-fase15.md` não é tocada.
- [x] Testes da ilha e de build cobrem os status, o CSS novo e os selecionados; `DESIGN.md`, `CONTEXT.md`, `spec-fase16.md` e `project-state.md` sincronizados no mesmo commit.
- [x] Protótipo fora do build (arquivos preservados em `.scratch/prototipo-fase16/`).
- [x] `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes.
- [x] `Ticket: 146` na última linha do commit.

## Comments

- **2026-12-20** — Protótipo descartável das variantes A e B em `/prototipo-fase16/assistente/` (removido do build; fonte e capturas em `.scratch/prototipo-fase16/`). A variante A (status sempre visível) e a seleção ciano (opção A) foram aprovadas. `Assistente.tsx` calcula as faltas com `areaDe` e o motor (`ambiente` + `sol`; área válida + `pessoas`; 03 opcional) e renderiza `.assistente-secao-cabecalho` com `.assistente-grupo-numero[data-grupo-estado]` e `.assistente-grupo-status[data-estado]`. `global.css` ganhou a separação de `--esp-7`/`--esp-5`, o tile de 32 px, os estados de cor e o selecionado em `--brisa`/`--brisa-tinta` com hover `--azul-frio` + lavado ciano a 8%. Testes da ilha (status e check) e de build (HTML, CSS e selecionados) atualizados. QA em navegador real (`agent-browser`) no build publicado em 320/390/768/1024/1440/1920 px, inicial e completo: zero overflow, status corretos, `18.000 BTU/h` e seleção `rgb(34, 211, 238)`. `impeccable detect --json --changed` sem achados nas linhas novas. `pnpm build`, `pnpm build:site`, `pnpm lint` (0 erros), `pnpm typecheck` e a suíte focada verdes; suíte completa rerodada após a correção do seletor sem aspas.
