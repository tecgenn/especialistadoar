# 135 — Assistente: ícones de linha próprios e cartões compactos

**What to build:** a página `/assistente/` ganha os cartões compactos do `Assistente`: ambientes em grade de 3 colunas acima de 60 rem (2 entre 40 e 60 rem, 1 abaixo de 40 rem) com ícone 28 px centralizado + título (sem as descrições que incham hoje os selos), sol em 5 opções com ícones distintos (sem sol, manhã, tarde, dia todo, interrogação), nota "Não sei" movida para baixo do grupo ("Assumimos sol à tarde"), pessoas em controle segmentado (1 · 2 · 3–4 · 5–6 · 7+) de 44 px e contadores com ícones novos (monitor/TV para Eletrônicos, janela com moldura, lâmpada mantida). Os ícones de ambiente e sol são novos, adicionados a `lib/icones.ts` (fonte única), e seguem o mesmo padrão de `quarto`/`sala`/... do protótipo. O wizard continua com 5 etapas nesta etapa de ticket; só a aparência muda.

**Blocked by:** —

**Skills:** `impeccable` — `reference/craft-floor.md` e `reference/layout.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "icon label compact choice card" --domain ux`, `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "segmented control steps" --domain ux` e `--stack react`.

**Status:** ready-for-agent

- [ ] `ICONES` novos: `quarto`, `sala`, `escritorio`, `cozinha`, `comercio`, `integrado`, `sem-sol`, `manha`, `tarde`, `eletronicos`; `janela` substitui o quadriculado atual (`nao-sei` usa `ajuda`; `dia-todo` usa `sol`). Testes de ícone cobrem a presença e o uso pela ilha.
- [ ] Cartões de ambiente: 3 colunas acima de 60 rem, 2 colunas entre 40 e 60 rem, 1 coluna abaixo de 40 rem; 92 px de altura mínima no desktop, ícone 28 px centralizado, raio 8 px, `aria-pressed`, foco visível; sem descrição; abaixo de 40 rem cartão em linha horizontal (60 px de altura mínima).
- [ ] Cartões de sol: 5 colunas acima de 60 rem, 2 colunas abaixo; 84 px de altura mínima no desktop (56 px em linha horizontal abaixo de 40 rem); ícones distintos; nota "Não sei" abaixo do grupo.
- [ ] Pessoas em controle segmentado (1 · 2 · 3–4 · 5–6 · 7+), 44 px de altura, alvo de 44 px, `aria-pressed`, sem cartão.
- [ ] Eletrônicos com `eletronicos` (monitor/TV — não `info`) e Janelas com `janela` (moldura com caixilhos + peitoril, substituindo o quadriculado).
- [ ] Testes da ilha cobrem `aria-pressed` dos novos cartões, o segmentado e os contadores; testes de build conferem ícones e classes.
- [ ] Nenhum teste fica sem sujeito; `pnpm test`, `pnpm typecheck`, `pnpm lint` e `pnpm build:site` verdes.
- [ ] `Ticket: 135` na última linha do commit.
