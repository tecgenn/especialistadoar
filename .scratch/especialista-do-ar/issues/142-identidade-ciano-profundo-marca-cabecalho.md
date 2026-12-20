# 142 — Identidade Ciano Profundo: paleta, marca e cabeçalho sempre escuro

**What to build:** todo o site passa a usar a paleta Ciano Profundo (azul profundo `#082F49`, azul-petróleo `#0F3D5C` como ação, ciano `#22D3EE` como acento e tinta `#083344` sobre ciano), o título "Especialista do Ar" em Manrope 700 com logotipo à esquerda e "do Ar" em ciano, e o cabeçalho sempre escuro em todas as rotas, sem mudar ao rolar. O menu desktop ganha hover preenchido de ciano e item ativo com lavado ciano, barra inferior e ícone ciano; o menu mobile fica escuro. O cabeçalho de `/aparelhos/` volta a respeitar o teto do shell. A fonte Manrope entra como subset próprio dentro do orçamento de 130 KB. O protótipo sai do build e `DESIGN.md`, `CONTEXT.md`, `architecture.md` e `project-state.md` são atualizados.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/craft-floor.md`, `reference/polish.md` e `reference/audit.md`. `agent-browser` (CLI global) — conferência em navegador real. `design-taste-frontend` — revisão de tipografia e consistência. `ui-ux-pro-max` — consulta de contraste e hierarquia quando necessário.

**Status:** done

- [x] Tokens de cor e tipografia da variante A aplicados; contraste AA confirmado nos pares textuais.
- [x] Manrope 700 self-hosted (subset "Especialista do Ar"), com fallback para a grotesca; orçamento de 130 KB cumprido.
- [x] Marca com logotipo SVG inline e título "Especialista do Ar", com "do Ar" em `#22D3EE`; nome acessível preservado.
- [x] Cabeçalho sempre escuro (`#082F49`), sem estado transparente nem troca por rolagem; Menu mobile escuro.
- [x] Hover do menu desktop preenchido de ciano com tinta escura; item ativo com lavado ciano, barra inferior e ícone ciano; ativo em hover em `#164E63`.
- [x] `/aparelhos/` com o cabeçalho alinhado ao shell das outras rotas, mantendo o `main` amplo.
- [x] Protótipo fora do build (`Base.astro` sem tags e `public/prototipo-fase16/` removido); arquivos de trabalho em `.scratch/prototipo-fase16/`.
- [x] `tokens.test.ts` e `analises-build.test.ts` atualizados e verdes; `DESIGN.md`, `CONTEXT.md`, `architecture.md` e `project-state.md` sincronizados.
- [x] `Ticket: 142` na última linha do commit.

## Comments

- **2026-12-19** — Paleta Ciano Profundo aplicada em `tokens.css`, Manrope 700 em subset próprio (`fonts/manrope-latin-700.woff2`, ~3 KB, total ~125 KB), marca com logotipo SVG inline em `Base.astro` e cabeçalho sempre escuro em todas as rotas, sem `data-capa`/script de rolagem; menu desktop/mobile e alinhamento de `/aparelhos/` conferidos. QA em navegador real nas seis larguras (320/390/768/1024/1440/1920 px) sem overflow; cabeçalho `rgb(8, 47, 73)` antes e depois de rolar, marca `Manrope 700`; hover do menu `rgb(34, 211, 238)`/`rgb(8, 51, 68)`, ativo com lavado 14%, barra inferior e ícone ciano; ativo em hover `rgb(22, 78, 99)`; menu mobile `rgb(8, 47, 73)`. `DESIGN.md`, `CONTEXT.md`, `architecture.md` e `project-state.md` sincronizados. `pnpm build`, `pnpm build:site`, `pnpm lint` (0 erros; avisos preexistentes), `pnpm typecheck` e `pnpm test` (951 testes) verdes. Commit `Apply Ciano Profundo identity, Manrope brand and always-dark header`, com `Ticket: 142` na última linha.
