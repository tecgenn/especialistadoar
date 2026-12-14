# 131 — Hero: o slider da área como instrumento

**What to build:** o slider `#hero-area` do hero deixa de ter o desenho nativo do navegador e passa a ler como controle de instrumento: régua **pontilhada** de 3 px, preenchimento em gradiente `--brisa` → `--azul-frio` até a alça, **alça vertical** de 16 × 34 px com borda de 2 px em `--azul-frio` e raio de 6 px, e o valor numa **pílula** `--azul-frio` com texto branco em mono. Nenhum texto, rótulo, limite ou cálculo novos.

**Blocked by:** None — can start immediately.

**Skills:** `impeccable` — `reference/motion.md` (estado e transição) e `reference/polish.md`. `design-taste-frontend` — `references/inputs.md` ou `references/forms.md`. `ui-ux-pro-max` — `python3 .agents/skills/ui-ux-pro-max/scripts/search.py "range slider control" --domain ux`.

**Status:** ready-for-agent

- [ ] Trilho pontilhado, preenchimento e alça desenhados em CSS; nenhuma imagem.
- [ ] Alça vertical com borda `--azul-frio` nas duas famílias de navegador (WebKit e Firefox).
- [ ] Valor em pílula `--azul-frio` com texto branco, mono tabular; o mesmo texto de hoje.
- [ ] Teclado (setas, Home, End) e toque continuam funcionando; `aria-label` preservado.
- [ ] Foco visível na alça, no padrão do sistema.
- [ ] Em `prefers-reduced-motion: reduce` nenhuma transição roda.
- [ ] Nenhum rótulo, limite ou texto novo; o cálculo e o estado inicial não mudam.
- [ ] Navegador real em 320/390/768/1024/1440 px: alça dentro do trilho, sem corte e sem overflow.
- [ ] Teste de build afirma a presença da pílula do valor e do `input` acessível.
- [ ] `DESIGN.md`: "Simulador do hero" com o desenho do slider.
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint` verdes.
- [ ] `Ticket: 131` na última linha do commit.
