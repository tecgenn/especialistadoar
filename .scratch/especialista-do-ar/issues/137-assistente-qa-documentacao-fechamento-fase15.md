# 137 — Assistente: QA visual, documentação e fechamento da Fase 15

**What to build:** a Fase 15 é fechada com `DESIGN.md`, `CONTEXT.md`, `architecture.md` e `project-state.md` sincronizados, QA em navegador real nas seis larguras e a suite completa verde. Nenhum protótipo fica servido: `apps/site/src/pages/prototipo-fase15.astro` saiu do site no grill fechado e o arquivo fica em `.scratch/prototipo-fase15/rodada1.astro`, fora do build. `project-state.md` ganha `Frontier` com a Fase 15 fechada e um registro em Completed (ou em "Passos de alinhamento") com a frase que resumir o que o Assistente virou.

**Blocked by:** 136.

**Skills:** `impeccable` — `reference/polish.md` e `reference/audit.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "sticky sidebar content column mobile" --domain ux` e `--stack react`. `agent-browser` (CLI global) — revisar em navegador real nas seis larguras.

**Status:** ready-for-agent

- [ ] QA em navegador real (`pnpm preview:site`, 1440×900 e 390×844 primeiro): trilho lateral e mobile, 3 etapas, sem overflow nas 6 larguras, foco visível, contadores operam, resultado mostra o marco `Resultado`.
- [ ] `DESIGN.md` atualizado ("Assistente", trilho lateral, cartões compactos, pessoas segmentado, ícones novos); `CONTEXT.md` (termos novos: etapa, trilho, segmentado); `architecture.md` (contrato de agrupamento/etapa inicial); `project-state.md` (Frontier + Completed).
- [ ] Nenhuma rota de protótipo no build; nenhum arquivo fora do escopo em `dist`.
- [ ] `pnpm build && pnpm build:site && pnpm lint && pnpm typecheck && pnpm test` verdes.
- [ ] `Ticket: 137` na última linha do commit.
