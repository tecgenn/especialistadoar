# 143 — Ciano Profundo: botões, slider, Ver oferta, rodapé e abas

**What to build:** os botões primário e secundário, o slider do simulador, o botão "Ver oferta" dos cartões de Aparelho, os links do rodapé, a aba ativa de "Antes de decidir" e a seleção de texto passam a usar os estados aprovados da variante A. O primário fica `#0F3D5C` com texto branco e, no hover/foco, `#22D3EE` com `#083344`; ativo em `#06B6D4`. O secundário ganha borda ciano e lavado ciano a 8% no hover. O "Ver oferta" usa os mesmos estados do primário, com seta acompanhando o texto; o cartão esmaecido do carrossel da home continua neutro. O slider tem preenchimento ciano → azul-petróleo e pílula de valor em ciano com tinta escura.

**Blocked by:** 142.

**Skills:** `impeccable` — `reference/craft-floor.md`, `reference/polish.md` e `reference/audit.md`. `agent-browser` (CLI global) — estados de hover, foco e ativo em navegador real.

**Status:** done

- [x] Primário: repouso `#0F3D5C`/branco, hover e foco `#22D3EE`/`#083344`, ativo `#06B6D4`/`#083344`.
- [x] Secundário: borda ciano e fundo lavado ciano a 8% no hover, sem mudar forma ou tamanho.
- [x] "Ver oferta" dos cartões: repouso, hover/foco e ativo iguais ao primário; seta acompanha o estado; texto e alvo preservados.
- [x] Cartão esmaecido do carrossel da home: borda, fundo, texto e seta neutros em repouso e hover.
- [x] Slider: preenchimento em gradiente ciano → azul-petróleo, alça com borda azul-petróleo e interior ciano, pílula de valor em ciano com `#083344`.
- [x] Rodapé com link em ciano no hover; aba ativa com barra ciano; seleção de texto em ciano lavado a 28% com tinta.
- [x] Testes de build atualizados para as declarações e estados do cartão; `DESIGN.md` atualizado no mesmo commit.
- [x] `Ticket: 143` na última linha do commit.

## Comments

- **2026-12-19** — Estados aplicados em `primitivos.css`, `global.css` e `base.css`. QA em navegador real em 1440 px: “Ver oferta” em repouso `rgb(15, 61, 92)`/branco, hover `rgb(34, 211, 238)`/`rgb(8, 51, 68)` com seta acompanhando, active `rgb(6, 182, 212)`/`rgb(8, 51, 68)`; cartão esmaecido neutro (`rgb(234, 240, 245)`, texto `rgb(15, 23, 42)`, seta azul-petróleo) em repouso e hover; pílula do slider `rgb(34, 211, 238)`/`rgb(8, 51, 68)`; link do rodapé em hover `rgb(34, 211, 238)`; aba ativa com `box-shadow` ciano de 2 px; `::selection` ciano lavado a 28% com tinta; CSS publicado confirma o gradiente `rgb(34, 211, 238) → rgb(15, 61, 92)` e a alça com borda azul-petróleo e interior ciano. `pnpm test` (951) e `analises-build.test.ts` verdes. Commit `Update buttons, slider, offer CTA, footer links and active tab states`, com `Ticket: 143` na última linha.
